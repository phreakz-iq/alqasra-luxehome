/**
 * Admin panel language (Arabic / English), separate from the visitor's
 * site language. Strings are written in Arabic in the code and translated
 * through the EN dictionary below; switching language reloads the panel.
 */
import { EN } from "./i18n-en";

export type AdminLang = "ar" | "en";
const KEY = "alqasra-admin-lang";
let current: AdminLang | null = null;

export function getAdminLang(): AdminLang {
  if (current) return current;
  if (typeof window === "undefined") return "ar";
  const saved = window.localStorage.getItem(KEY);
  current = saved === "en" ? "en" : "ar";
  return current;
}

export function setAdminLang(lang: AdminLang) {
  window.localStorage.setItem(KEY, lang);
  current = lang;
  window.location.reload();
}

/** Translate an Arabic UI string; {name} placeholders are filled from vars. */
export function L(ar: string, vars?: Record<string, string | number>): string {
  let s = getAdminLang() === "en" ? (EN[ar] ?? ar) : ar;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

/** Pick the Arabic or English version of a data value (product names etc.). */
export function P(ar: string | null | undefined, en: string | null | undefined): string {
  return (getAdminLang() === "en" ? en || ar : ar || en) ?? "";
}
