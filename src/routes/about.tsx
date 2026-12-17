import { createFileRoute, Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageContext";
import { PageHeader } from "@/components/site/PageHeader";
import { FadeIn } from "@/components/site/FadeIn";
import { btnPrimary } from "@/components/site/ui";
import { useSiteData } from "@/components/site/SiteData";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Al Qasra Luxe Home Curtains" },
      { name: "description", content: "A curtain specialist in Dubai China Mart, also offering ready-made sofas and beds." },
      { property: "og:title", content: "About — Al Qasra Luxe Home Curtains" },
      { property: "og:description", content: "A curtain specialist in Dubai China Mart." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  const { t } = useLang();
  const { images } = useSiteData();
  return (
    <>
      <PageHeader eyebrow={t.about.eyebrow} title={t.about.title} />
      <section className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
        <FadeIn><img src={images["about.main"]} alt="" className="aspect-[4/5] w-full object-cover" /></FadeIn>
        <FadeIn delay={120} className="space-y-6 text-lg leading-relaxed">
          <p>{t.about.p1}</p>
          <p>{t.about.p2}</p>
          <p>{t.about.p3}</p>
          <p className="font-medium">{t.product.noDelivery}</p>
          <ul className="grid gap-3 border-t border-border pt-6">
            {t.about.points.map((p) => <li key={p} className="font-display text-2xl text-accent">{p}</li>)}
          </ul>
          <Link to="/contact" className={btnPrimary}>{t.nav.contact}</Link>
        </FadeIn>
      </section>
    </>
  );
}
