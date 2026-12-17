import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search, X } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { Logo } from "./Logo";
import { SearchOverlay } from "./SearchOverlay";

export function Header() {
  const { t, lang, setLang } = useLang();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const links = [
    { to: "/", label: t.nav.home },
    { to: "/products", label: t.nav.products },
    { to: "/about", label: t.nav.about },
    { to: "/gallery", label: t.nav.gallery },
    { to: "/contact", label: t.nav.contact },
  ] as const;
  const close = () => setMenu(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo onClick={close} />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="text-sm tracking-wide text-foreground/80 transition-colors hover:text-accent"
              activeProps={{ className: "text-accent" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <button onClick={() => setSearch(true)} aria-label={t.search.open} className="p-2.5 text-foreground hover:text-accent">
            <Search className="size-5" />
          </button>
          <button
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            aria-label={t.langSwitchLabel}
            className="px-2.5 py-2 text-sm text-foreground hover:text-accent"
            lang={lang === "en" ? "ar" : "en"}
          >
            {t.langSwitch}
          </button>
          <button onClick={() => setMenu((m) => !m)} aria-label={menu ? t.menu.close : t.menu.open} aria-expanded={menu} className="p-2.5 text-foreground lg:hidden">
            {menu ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>
      {menu && (
        <nav className="border-t border-border bg-background lg:hidden" aria-label="Mobile">
          <ul className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
            {links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  onClick={close}
                  activeOptions={{ exact: l.to === "/" }}
                  className="block py-3 font-display text-2xl text-foreground"
                  activeProps={{ className: "text-accent" }}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </header>
  );
}
