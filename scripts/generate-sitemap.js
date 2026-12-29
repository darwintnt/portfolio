/**
 * Generates public/sitemap.xml with one entry per language and its hreflang
 * alternates. Both URLs are real prerendered pages (see scripts/prerender.js).
 *
 * `lastModified` lives in src/config/site.json. Update it manually ONLY when the
 * page content meaningfully changes: Google trusts lastmod only while it is
 * accurate, so auto-dating it on every build would make it useless.
 *
 * Run with: node scripts/generate-sitemap.js (wired as a prebuild hook)
 */

import fs from 'fs';

const site = JSON.parse(
  fs.readFileSync(new URL('../src/config/site.json', import.meta.url), 'utf8')
);
const output = new URL('../public/sitemap.xml', import.meta.url);

const pages = { es: `${site.url}/`, en: `${site.url}/en/` };

const alternates = [...Object.entries(pages), ['x-default', pages.es]]
  .map(
    ([lang, url]) =>
      `    <xhtml:link rel="alternate" hreflang="${lang}" href="${url}"/>`
  )
  .join('\n');

const urls = Object.values(pages)
  .map(
    (url) => `  <url>
    <loc>${url}</loc>
${alternates}
    <lastmod>${site.lastModified}</lastmod>
  </url>`
  )
  .join('\n');

fs.writeFileSync(
  output,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
);

console.log('✅ Sitemap generated at public/sitemap.xml');
