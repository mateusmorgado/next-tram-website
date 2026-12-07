/**
 * Stand-in for the app's i18n module. The site comes in English (index.html) and German
 * (de.html), so the demos speak whichever language the page's <html lang> names.
 */
import en from '@app/i18n/en.ts';
import de from '@app/i18n/de.ts';
type Params = Record<string, string | number>;
const dict = (document.documentElement.lang || 'en').toLowerCase().startsWith('de') ? de : en;
export function t(key: string, params: Params = {}): string {
  const raw = (dict as Record<string, unknown>)[key] ?? (en as Record<string, unknown>)[key];
  const s = typeof raw === 'string' ? raw : key;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m));
}
