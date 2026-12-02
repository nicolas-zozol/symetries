// Translation of the interface. French is the source language: a French sentence is its own key, and
// src/i18n/<locale>.json maps it to the sentence of another locale. tools/build.mjs builds one page per
// locale: it defines __LOCALE__ and serves the dictionary of that locale as the module i18n:dict (empty in French).
import DICT from 'i18n:dict';

export const LOCALE = __LOCALE__;

/** The sentence `s` in the locale of the page, its `{name}` placeholders filled from `vars`. */
export function tr(s, vars) {
  const r = DICT[s] ?? s;
  return vars ? r.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : r;
}

/** `one` or `other` for the count `n`: French puts 0 and 1 in the singular, English and Spanish only 1. */
export const plural = (n, one, other) => ((LOCALE === 'fr' ? Math.abs(n) >= 2 : n !== 1) ? other : one);

/** A decimal number as the locale writes it: 0,5 in French and Spanish, 0.5 in English. */
export const num = (x) => (LOCALE === 'en' ? String(x) : String(x).replace('.', ','));
