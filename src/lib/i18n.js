// src/lib/i18n.js
// Norwegian (default) and English. The choice is a cookie; before that, the browser's language.

import nb from "./dict/nb.js";
import en from "./dict/en.js";
import officeNb from "./dict/office.nb.js";
import officeEn from "./dict/office.en.js";

export const LANGS = ["nb", "en"];
export const DICTS = { nb: { ...nb, office: officeNb }, en: { ...en, office: officeEn } };
export const LANG_COOKIE = "qw_lang";

/** "nb", "nn", "no" and Norwegian regions → "nb"; any other first choice → "en"; nothing → "nb". */
export function langFromHeader(acceptLanguage) {
  const first = String(acceptLanguage || "").split(",")[0].trim().toLowerCase().split(/[-_;]/)[0];
  if (!first) return "nb";
  return ["nb", "nn", "no"].includes(first) ? "nb" : "en";
}

export const pickLang = (cookieValue, acceptLanguage) => (LANGS.includes(cookieValue) ? cookieValue : langFromHeader(acceptLanguage));
export const dictFor = (lang) => DICTS[lang] ?? DICTS.nb;
