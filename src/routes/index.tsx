import { Fragment, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Clock } from "lucide-react";
import { useContact, useSiteData } from "@/components/site/SiteData";
import type { HomeSectionId } from "@/lib/site-data";
import { useLang } from "@/i18n/LanguageContext";
import { FadeIn } from "@/components/site/FadeIn";
import { ProductCard } from "@/components/site/ProductCard";
import { Reviews } from "@/components/site/Reviews";
import { WhatsAppIcon } from "@/components/site/Icons";
import { btnOutline, btnPrimary } from "@/components/site/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Al Qasra Luxe Home Curtains — Curtains, Sofas & Beds in Dubai China Mart" },
      { name: "description", content: "Made-to-measure curtains, sofas and beds. Free visit, measurements and fabric samples anywhere in the UAE." },
      { property: "og:title", content: "Al Qasra Luxe Home Curtains" },
      { property: "og:description", content: "Curtains, sofas and beds in Dubai China Mart. Free visits across the UAE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { t, pick } = useLang();
  const { categories, products, images, homeSections } = useSiteData();
  const { CONTACT, waLink } = useContact();
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const galleryPreview = [images["home.gallery1"], images["home.gallery2"], images["home.gallery3"], images["home.gallery4"]];

  const sections: Record<HomeSectionId, ReactNode> = {
    hero: (
      <section className="relative">
        <div className="relative h-[82vh] min-h-[520px] w-full overflow-hidden">
          <img src={images["home.hero"]} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
          <div className="hero-scrim absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto flex h-full max-w-7xl items-end px-5 pb-16 sm:px-8 sm:pb-24">
            <FadeIn className="max-w-2xl text-primary-foreground">
              <p className="eyebrow hero-text-shadow font-medium !text-hero-eyebrow">{t.hero.eyebrow}</p>
              <h1 className="hero-text-shadow mt-4 text-5xl leading-[1.05] sm:text-7xl">{t.hero.title}</h1>
              <p className="hero-text-shadow mt-5 max-w-lg text-base text-primary-foreground sm:text-lg">{t.hero.text}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/products" className={btnPrimary}>
                  {t.hero.cta} <ArrowRight className="size-4 rtl:rotate-180" />
                </Link>
                <a href={waLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center border border-primary-foreground/80 px-7 py-3.5 text-sm text-primary-foreground transition-colors hover:border-primary-foreground">
                  {t.hero.cta2}
                </a>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
    ),
    categories: (
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <FadeIn>
          <p className="eyebrow">{t.home.categoriesEyebrow}</p>
          <h2 className="mt-3 text-4xl sm:text-5xl">{t.home.categoriesTitle}</h2>
        </FadeIn>
        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5">
          {categories.map((c, i) => (
            <FadeIn key={c.id} delay={i * 90} className={i === 0 ? "col-span-2 lg:col-span-1" : ""}>
              <Link to="/products" search={{ category: c.id }} className="group block">
                <div className={`overflow-hidden bg-secondary ${i === 0 ? "aspect-[16/10] lg:aspect-[3/4]" : "aspect-[3/4]"}`}>
                  <img src={c.image} alt={pick(c.name)} loading="lazy" className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                </div>
                <h3 className="mt-4 text-xl sm:text-2xl">{pick(c.name)}</h3>
                {c.subtypes && <p className="mt-1 text-sm text-muted-foreground">{c.subtypes.map(pick).join(" · ")}</p>}
              </Link>
            </FadeIn>
          ))}
        </div>
      </section>
    ),
    newArrivals: (
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28">
        <FadeIn className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t.home.newEyebrow}</p>
            <h2 className="mt-3 text-4xl sm:text-5xl">{t.home.newTitle}</h2>
          </div>
          <Link to="/products" search={{ new: true }} className="shrink-0 border-b border-foreground/40 pb-1 text-sm hover:border-accent hover:text-accent">
            {t.home.viewAll}
          </Link>
        </FadeIn>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {newArrivals.map((p, i) => (
            <FadeIn key={p.id} delay={i * 90}><ProductCard product={p} /></FadeIn>
          ))}
        </div>
      </section>
    ),
    freeVisit: (
      <section className="bg-secondary">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2">
          <FadeIn>
            <p className="eyebrow">{t.home.visitEyebrow}</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-6xl">{t.home.visitTitle}</h2>
            <p className="mt-6 max-w-lg text-base text-muted-foreground sm:text-lg">{t.home.visitText}</p>
            <ol className="mt-8 grid gap-4 sm:grid-cols-3">
              {t.home.visitSteps.map((s, i) => (
                <li key={s} className="border-t border-accent pt-3">
                  <span className="font-display text-3xl text-accent">0{i + 1}</span>
                  <p className="mt-1 text-sm">{s}</p>
                </li>
              ))}
            </ol>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} mt-10`}>
              <WhatsAppIcon className="size-4" /> {t.home.visitCta}
            </a>
          </FadeIn>
          <FadeIn delay={150}>
            <img src={images["home.freeVisit"]} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover lg:aspect-[4/5]" />
          </FadeIn>
        </div>
      </section>
    ),
    gallery: (
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <FadeIn className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t.home.galleryEyebrow}</p>
            <h2 className="mt-3 text-4xl sm:text-5xl">{t.home.galleryTitle}</h2>
          </div>
          <Link to="/gallery" className="shrink-0 border-b border-foreground/40 pb-1 text-sm hover:border-accent hover:text-accent">{t.home.galleryCta}</Link>
        </FadeIn>
        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {galleryPreview.map((src, i) => (
            <FadeIn key={`${i}-${src}`} delay={i * 90} className={i === 0 ? "col-span-2 row-span-2" : ""}>
              <Link to="/gallery" className="block overflow-hidden">
                <img src={src} alt="" loading="lazy" className="aspect-square size-full object-cover transition-transform duration-[1.2s] hover:scale-105" />
              </Link>
            </FadeIn>
          ))}
        </div>
      </section>
    ),
    reviews: <Reviews />,
    visitUs: (
      <section className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 bg-secondary p-8 sm:p-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <FadeIn>
            <p className="eyebrow">{t.home.findEyebrow}</p>
            <h2 className="mt-3 text-4xl sm:text-5xl">{t.home.findTitle}</h2>
            <p className="mt-5 max-w-lg text-muted-foreground">{t.home.findText}</p>
          </FadeIn>
          <FadeIn delay={120} className="space-y-4">
            <p className="flex items-start gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-accent" /> {t.contact.addressValue}</p>
            <p className="flex items-start gap-3"><Clock className="mt-0.5 size-5 shrink-0 text-accent" /> {t.contact.hoursValue}</p>
            <p className="font-medium">{t.product.noDelivery}</p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <a href={CONTACT.mapLink} target="_blank" rel="noopener noreferrer" className={btnPrimary}>{t.home.directions}</a>
              <Link to="/contact" className={btnOutline}>{t.nav.contact}</Link>
            </div>
          </FadeIn>
        </div>
      </section>
    ),
  };

  return (
    <>
      {homeSections.filter((s) => s.visible).map((s) => (
        <Fragment key={s.id}>{sections[s.id]}</Fragment>
      ))}
    </>
  );
}
