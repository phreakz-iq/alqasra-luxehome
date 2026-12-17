import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { useSiteData } from "@/components/site/SiteData";
import { useLang } from "@/i18n/LanguageContext";
import { PageHeader } from "@/components/site/PageHeader";
import { FadeIn } from "@/components/site/FadeIn";
import { ProductCard } from "@/components/site/ProductCard";

const searchSchema = z.object({
  category: z.string().optional(),
  sub: z.string().optional(),
  new: z.boolean().optional(),
});

export const Route = createFileRoute("/products/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Products — Al Qasra Luxe Home Curtains" },
      { name: "description", content: "Curtains, sofa sets, beds, outdoor cushions and sofa covers at Al Qasra, Dubai China Mart." },
      { property: "og:title", content: "Products — Al Qasra Luxe Home Curtains" },
      { property: "og:description", content: "Curtains, sofa sets, beds, outdoor cushions and sofa covers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductsPage,
});

const chip = "shrink-0 border px-4 py-2 text-sm transition-colors";
const on = "border-primary bg-primary text-primary-foreground";
const off = "border-border text-foreground hover:border-accent hover:text-accent";

function ProductsPage() {
  const { t, pick } = useLang();
  const { categories, products } = useSiteData();
  const search = Route.useSearch();
  const cat = categories.find((c) => c.id === search.category);
  const list = products.filter(
    (p) =>
      (!cat || p.category === cat.id) &&
      (!search.sub || p.subtype?.en === search.sub) &&
      (!search.new || p.isNew),
  );
  const allActive = !cat && !search.new;

  return (
    <>
      <PageHeader eyebrow={t.products.eyebrow} title={cat ? pick(cat.name) : search.new ? t.products.newOnly : t.products.title} />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link to="/products" className={`${chip} ${allActive ? on : off}`}>{t.products.all}</Link>
          <Link to="/products" search={{ new: true }} className={`${chip} ${search.new ? on : off}`}>{t.products.newOnly}</Link>
          {categories.map((c) => (
            <Link key={c.id} to="/products" search={{ category: c.id }} className={`${chip} ${cat?.id === c.id ? on : off}`}>{pick(c.name)}</Link>
          ))}
        </div>
        {cat?.subtypes && (
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link to="/products" search={{ category: cat.id }} className={!search.sub ? "text-accent underline underline-offset-4" : "text-muted-foreground hover:text-accent"}>{t.products.all}</Link>
            {cat.subtypes.map((s) => (
              <Link key={s.en} to="/products" search={{ category: cat.id, sub: s.en }} className={search.sub === s.en ? "text-accent underline underline-offset-4" : "text-muted-foreground hover:text-accent"}>{pick(s)}</Link>
            ))}
          </div>
        )}
        <p className="mt-8 text-sm text-muted-foreground">{t.products.count(list.length)}</p>
        {list.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">{t.products.empty}</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((p, i) => (
              <FadeIn key={p.id} delay={(i % 4) * 80}><ProductCard product={p} /></FadeIn>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
