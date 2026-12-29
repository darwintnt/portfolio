import { createHead } from '@unhead/vue/client';
// Self-hosted fonts via Fontsource — loaded before style.css so @font-face rules are registered first
import '@fontsource-variable/quicksand';
import '@fontsource/share-tech-mono';
import './style.css';
import { createPortfolioApp } from './createPortfolioApp';
import { localeFromPath, saveLocale } from './i18n';

const root = document.getElementById('app');

// The URL decides the language: "/" is Spanish, "/en/" is English.
const { app, i18n } = createPortfolioApp({
  locale: localeFromPath(window.location.pathname),
  head: createHead(),
  // Production HTML is prerendered; the dev server serves an empty root.
  hydrate: root.hasChildNodes(),
});

// Keep the language in sync with the browser's back/forward buttons.
window.addEventListener('popstate', () => {
  const locale = localeFromPath(window.location.pathname);
  if (locale === i18n.global.locale.value) return;
  i18n.global.locale.value = locale;
  saveLocale(locale);
});

app.mount(root);
