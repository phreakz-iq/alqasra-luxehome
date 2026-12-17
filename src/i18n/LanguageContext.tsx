import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Bi, Lang } from "@/data/products";
import { useSiteData } from "@/components/site/SiteData";
import { applyTextOverrides } from "@/lib/site-data";
import { translations, type Dict } from "./translations";

const STORAGE_KEY = "alqasra-lang";

interface Ctx {
  lang: Lang;
  t: Dict;
  setLang: (l: Lang) => void;
  pick: (b: Bi) => string;
}

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "ar" || saved === "en") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    window.localStorage.setItem(STORAGE_KEY, l);
  };

  const { content } = useSiteData();
  const t = useMemo(() => applyTextOverrides(translations[lang], content[lang]) as Dict, [lang, content]);

  return (
    <LanguageContext.Provider value={{ lang, t, setLang, pick: (b) => b[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
