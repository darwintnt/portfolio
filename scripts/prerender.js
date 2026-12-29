/**
 * Vite plugin: after the client build, renders one static HTML file per
 * language ("/" and "/en/") so crawlers and link previews that do not run
 * JavaScript receive the real title, metadata, structured data and content.
 *
 * It is a plugin rather than an npm script so that it also runs when the host
 * calls `vite build` directly. Any broken SEO output fails the build.
 */

import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { build } from 'vite';

const SITE = JSON.parse(
  fs.readFileSync(new URL('../src/config/site.json', import.meta.url), 'utf8')
);

function assertPage(html, route, outDir) {
  const problems = [];
  const only = (label, regex) => {
    const found = [...html.matchAll(regex)];
    if (found.length !== 1)
      problems.push(`expected 1 ${label}, found ${found.length}`);
    return found[0]?.[1] ?? '';
  };

  only('<title>', /<title>([^<]+)<\/title>/g);
  only('<h1>', /<h1[\s>]([\s\S]*?)<\/h1>/g);
  only('description', /<meta name="description" content="([^"]+)"/g);

  const canonical = only('canonical', /<link rel="canonical" href="([^"]+)"/g);
  if (canonical !== `${SITE.url}${route.path}`)
    problems.push(`wrong canonical: ${canonical}`);

  if (!html.includes(`<html lang="${route.locale}"`))
    problems.push(`<html lang> is not "${route.locale}"`);

  const jsonLd = only(
    'JSON-LD block',
    /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g
  );
  try {
    JSON.parse(jsonLd);
  } catch {
    problems.push('JSON-LD is empty or invalid');
  }

  // Every same-site file the page points to must exist in the build output.
  const urls = [...html.matchAll(/(?:src|href|content)="([^"#?]+\.\w+)"/g)]
    .map((match) => match[1].replace(SITE.url, ''))
    .filter((url) => /^\/(?!\/)/.test(url));
  for (const url of new Set(urls)) {
    if (!fs.existsSync(path.join(outDir, url)))
      problems.push(`missing file: ${url}`);
  }

  if (problems.length)
    throw new Error(
      `Prerender of ${route.path} failed:\n- ${problems.join('\n- ')}`
    );
}

/** Preloads the main text font so the first paint uses it. */
function preloadFont(html, outDir) {
  const font = fs
    .readdirSync(path.join(outDir, 'assets/fonts'))
    .find((file) => /^quicksand-latin-wght-normal-.*\.woff2$/.test(file));
  if (!font) return html;
  return html.replace(
    '</head>',
    `  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/${font}" crossorigin />\n  </head>`
  );
}

export function prerender() {
  let config;

  return {
    name: 'portfolio-prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    async writeBundle() {
      if (config.build.ssr) return;

      const outDir = path.resolve(config.root, config.build.outDir);
      const ssrDir = path.resolve(config.root, 'dist-ssr');

      try {
        await build({
          root: config.root,
          mode: config.mode,
          logLevel: 'warn',
          // Bundle dependencies so Vite can inline their build-time flags
          ssr: { noExternal: true },
          build: {
            ssr: 'src/entry-server.js',
            outDir: ssrDir,
            emptyOutDir: true,
            copyPublicDir: false,
            rollupOptions: { output: { entryFileNames: 'entry-server.mjs' } },
          },
        });

        const entry = pathToFileURL(path.join(ssrDir, 'entry-server.mjs'));
        const { render, routes } = await import(`${entry}?t=${Date.now()}`);
        const template = preloadFont(
          fs.readFileSync(path.join(outDir, 'index.html'), 'utf8'),
          outDir
        );

        for (const route of routes) {
          const html = await render(route.locale, template);
          assertPage(html, route, outDir);
          const file = path.join(outDir, route.path, 'index.html');
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, html);
          config.logger.info(
            `prerendered ${route.path} (${Math.round(html.length / 1024)} kB)`
          );
        }
      } finally {
        fs.rmSync(ssrDir, { recursive: true, force: true });
      }
    },
  };
}
