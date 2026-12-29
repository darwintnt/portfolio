import { createApp, createSSRApp } from 'vue';
import App from './App.vue';
import { createPortfolioI18n } from './i18n';

/**
 * Builds the app for one locale. Shared by the browser entry (main.js) and the
 * build-time prerender entry (entry-server.js) so both render the same markup.
 */
export function createPortfolioApp({ locale, head, hydrate }) {
  const app = (hydrate ? createSSRApp : createApp)(App);
  const i18n = createPortfolioI18n(locale);
  app.use(head);
  app.use(i18n);
  return { app, i18n };
}
