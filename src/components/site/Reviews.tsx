import { SHOW_REVIEWS } from "@/config";
import { useLang } from "@/i18n/LanguageContext";
import { FadeIn } from "./FadeIn";

export function Reviews() {
  const { t } = useLang();
  if (!SHOW_REVIEWS) return null;
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
      <FadeIn>
        <p className="eyebrow">{t.reviews.eyebrow}</p>
        <h2 className="mt-3 text-4xl sm:text-5xl">{t.reviews.title}</h2>
      </FadeIn>
      <div className="mt-12 grid gap-8 md:grid-cols-3">
        {t.reviews.items.map((r, i) => (
          <FadeIn key={r.name} delay={i * 120}>
            <figure className="h-full border border-border p-8">
              <span className="inline-block border border-accent px-2 py-0.5 text-[0.65rem] uppercase tracking-[0.18em] text-accent">{t.reviews.label}</span>
              <blockquote className="mt-5 font-display text-2xl leading-snug">“{r.text}”</blockquote>
              <figcaption className="mt-5 text-sm text-muted-foreground">— {r.name}</figcaption>
            </figure>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
