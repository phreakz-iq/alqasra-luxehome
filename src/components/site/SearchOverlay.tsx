import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { searchProducts, type CategoryId } from "@/data/products";
import { useSiteData } from "./SiteData";
import { useLang } from "@/i18n/LanguageContext";

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const { t, pick } = useLang();
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { products } = useSiteData();
  const results = useMemo(() => searchProducts(q, products), [q, products]);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const quick: { label: string; category?: CategoryId; isNew?: boolean }[] = [
    { label: t.quick.newArrivals, isNew: true },
    { label: t.quick.sofas, category: "sofa-sets" },
    { label: t.quick.beds, category: "beds" },
    { label: t.quick.curtains, category: "curtains" },
    { label: t.quick.cushions, category: "outdoor-cushions" },
    { label: t.quick.covers, category: "sofa-covers" },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background" role="dialog" aria-modal="true" aria-label={t.search.open}>
      <div className="mx-auto max-w-3xl px-5 pb-16 pt-6 sm:px-8">
        <div className="flex items-center gap-3 border-b border-foreground/30 pb-3">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.search.placeholder}
            aria-label={t.search.placeholder}
            className="min-w-0 flex-1 bg-transparent py-2 font-display text-2xl text-foreground outline-hidden placeholder:text-muted-foreground/70 sm:text-3xl"
          />
          <button onClick={onClose} aria-label={t.search.close} className="shrink-0 p-2 text-foreground hover:text-accent">
            <X className="size-6" />
          </button>
        </div>

        <p className="eyebrow mt-8">{t.search.quick}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {quick.map((b) => (
            <Link
              key={b.label}
              to="/products"
              search={b.isNew ? { new: true } : { category: b.category }}
              onClick={onClose}
              className="border border-border px-4 py-2 text-sm text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              {b.label}
            </Link>
          ))}
        </div>

        {q.trim() && (
          <div className="mt-10">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {results.length ? t.search.results(results.length) : t.search.none}
            </p>
            <ul className="mt-4 divide-y divide-border">
              {results.map((p) => (
                <li key={p.id}>
                  <Link to="/products/$id" params={{ id: p.id }} onClick={onClose} className="flex items-center gap-4 py-3 hover:text-accent">
                    <img src={p.images[0]} alt="" className="size-16 shrink-0 object-cover" loading="lazy" />
                    <div className="min-w-0">
                      <p className="truncate font-display text-xl">{pick(p.name)}</p>
                      <p className="truncate text-sm text-muted-foreground">{pick(p.material)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
