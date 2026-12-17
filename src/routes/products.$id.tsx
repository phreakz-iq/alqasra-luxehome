import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Truck } from "lucide-react";
import { useContact, useSiteData } from "@/components/site/SiteData";
import { loadSiteData } from "@/lib/site-data";
import { useLang } from "@/i18n/LanguageContext";
import { FadeIn } from "@/components/site/FadeIn";
import { ProductCard } from "@/components/site/ProductCard";
import { Lightbox } from "@/components/site/Lightbox";
import { WhatsAppIcon } from "@/components/site/Icons";
import { btnPrimary } from "@/components/site/ui";

export const Route = createFileRoute("/products/$id")({
  loader: async ({ params }) => {
    const { products } = await loadSiteData();
    const product = products.find((p) => p.id === params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.product;
    if (!p) return { meta: [{ title: "Product — Al Qasra" }, { name: "robots", content: "noindex" }] };
    const title = `${p.name.en} — Al Qasra Luxe Home Curtains`;
    const desc = `${p.name.en}: ${p.material.en}, ${p.size.en}. Visit us in Dubai China Mart.`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPage,
  notFoundComponent: ProductNotFound,
  errorComponent: ProductNotFound,
});

function ProductNotFound() {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-xl px-5 py-32 text-center">
      <p className="font-display text-3xl">{t.product.notFound}</p>
      <Link to="/products" className={`${btnPrimary} mt-8`}>{t.product.back}</Link>
    </div>
  );
}

function ProductPage() {
  const { product } = Route.useLoaderData();
  const { t, pick } = useLang();
  const { categories, products } = useSiteData();
  const { waLink } = useContact();
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const cat = categories.find((c) => c.id === product.category);
  const name = pick(product.name);
  const size = pick(product.size);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);

  const openWhatsApp = () => {
    const msg = t.product.waMessage(name, size, window.location.href);
    window.open(waLink(msg), "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8">
        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent">
          <ArrowLeft className="size-4 rtl:rotate-180" /> {t.product.back}
        </Link>
      </div>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <FadeIn>
          <button onClick={() => setLightbox(active)} className="block w-full overflow-hidden bg-secondary" aria-label={t.product.photo(active + 1)}>
            <img src={product.images[active]} alt={name} fetchPriority="high" className="aspect-[4/5] w-full object-cover" />
          </button>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((src, i) => (
                <button key={src} onClick={() => setActive(i)} aria-label={t.product.photo(i + 1)} aria-pressed={i === active} className={`size-20 overflow-hidden border-2 sm:size-24 ${i === active ? "border-accent" : "border-transparent opacity-70 hover:opacity-100"}`}>
                  <img src={src} alt="" className="size-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </FadeIn>
        <FadeIn delay={120} className="lg:pt-8">
          {cat && <p className="eyebrow">{pick(cat.name)}{product.subtype ? ` · ${pick(product.subtype)}` : ""}</p>}
          <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">{name}</h1>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-4">
              <dt className="text-sm text-muted-foreground">{t.product.material}</dt>
              <dd>{pick(product.material)}</dd>
            </div>
            <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-4">
              <dt className="text-sm text-muted-foreground">{t.product.size}</dt>
              <dd>{size}</dd>
            </div>
          </dl>
          <div className="mt-6 flex items-start gap-3 bg-secondary p-4">
            <Truck className="mt-0.5 size-5 shrink-0 text-accent" />
            <div>
              <p className="font-medium">{t.product.noDelivery}</p>
              <p className="text-sm text-muted-foreground">{t.product.noDeliveryText}</p>
            </div>
          </div>
          <button onClick={openWhatsApp} className={`${btnPrimary} mt-8 w-full sm:w-auto`}>
            <WhatsAppIcon className="size-5" /> {t.product.whatsapp}
          </button>
          <p className="mt-6 text-sm text-muted-foreground">{t.product.freeVisit}</p>
        </FadeIn>
      </section>
      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <h2 className="text-3xl sm:text-4xl">{t.product.related}</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
      {lightbox !== null && (
        <Lightbox images={product.images} index={lightbox} onChange={setLightbox} onClose={() => setLightbox(null)} alt={name} />
      )}
    </>
  );
}
