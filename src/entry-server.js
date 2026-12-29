import { createHead } from '@unhead/vue/server';
import { transformHtmlTemplateRaw } from 'unhead/server';
import { renderToString } from 'vue/server-renderer';
import { createPortfolioApp } from './createPortfolioApp';
import { SUPPORTED_LOCALES, localePath } from './i18n';

export const routes = SUPPORTED_LOCALES.map((locale) => ({
  locale,
  path: localePath(locale),
}));

/** Renders one locale into the built index.html template. */
export async function render(locale, template) {
  // index.html already declares charset and viewport
  const head = createHead({ disableDefaults: true });
  const { app } = createPortfolioApp({ locale, head, hydrate: true });
  const appHtml = await renderToString(app);
  const page = template
    .replace(/<html[^>]*>/, '<html>') // lang comes from useSEO
    .replace('<div id="app"></div>', () => `<div id="app">${appHtml}</div>`);
  // "Raw" keeps the order of index.html's own tags: the theme script must run
  // after the theme-color meta it updates.
  return transformHtmlTemplateRaw(head, page);
}
