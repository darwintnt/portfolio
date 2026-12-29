import { createI18n } from 'vue-i18n';
import es from './locales/es.json';
import en from './locales/en.json';

// Tipos para las locales soportadas
export type Locale = 'es' | 'en';

// Constantes de configuración
export const SUPPORTED_LOCALES: Locale[] = ['es', 'en'];
export const DEFAULT_LOCALE: Locale = 'es';
export const FALLBACK_LOCALE: Locale = 'es';
export const LOCALE_STORAGE_KEY = 'portfolio-locale';

/**
 * Ruta pública de cada idioma. El idioma predeterminado vive en la raíz.
 * @param locale - Idioma soportado
 */
export function localePath(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? '/' : `/${locale}/`;
}

/**
 * Obtiene el idioma a partir de la URL ("/" es español, "/en/" es inglés).
 * No se detecta el idioma del navegador: cada URL debe mostrar siempre el mismo
 * contenido para que los buscadores puedan indexar ambos idiomas.
 * @param pathname - Ruta actual
 */
export function localeFromPath(pathname: string): Locale {
  const segment = pathname.split('/')[1];
  return SUPPORTED_LOCALES.includes(segment as Locale)
    ? (segment as Locale)
    : DEFAULT_LOCALE;
}

/**
 * Guarda el idioma seleccionado en localStorage
 * @param locale - Idioma a guardar
 */
export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* localStorage no disponible */
  }
}

// Mensajes de traducción
const messages = {
  es,
  en,
};

/**
 * Crea una instancia de i18n para un idioma (una por página al prerenderizar)
 * @param locale - Idioma inicial
 */
export function createPortfolioI18n(locale: Locale) {
  return createI18n({
    legacy: false, // Usar Composition API
    locale,
    fallbackLocale: FALLBACK_LOCALE,
    messages,
    globalInjection: true, // Permitir uso de $t en templates
  });
}
