import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageContext";
import { useSiteData } from "@/components/site/SiteData";
import { PageHeader } from "@/components/site/PageHeader";
import { FadeIn } from "@/components/site/FadeIn";
import { Lightbox } from "@/components/site/Lightbox";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Al Qasra Luxe Home Curtains" },
      { name: "description", content: "Curtains, living rooms, bedrooms and outdoor spaces from Al Qasra." },
      { property: "og:title", content: "Gallery — Al Qasra Luxe Home Curtains" },
      { property: "og:description", content: "Photo albums of curtains and furniture." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Gallery,
});

function Gallery() {
  const { t, pick } = useLang();
  const { albums } = useSiteData();
  const [album, setAlbum] = useState<string | null>(null);
  const [idx, setIdx] = useState<number | null>(null);
  const current = albums.find((a) => a.id === album);

  return (
    <>
      <PageHeader eyebrow={t.gallery.eyebrow} title={current ? pick(current.name) : t.gallery.title} />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {!current ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((a, i) => (
              <FadeIn key={a.id} delay={i * 80}>
                <button onClick={() => setAlbum(a.id)} className="group block w-full text-start">
                  <div className="aspect-[4/3] overflow-hidden bg-secondary">
                    <img src={a.images[0]} alt="" loading="lazy" className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                  </div>
                  <h2 className="mt-4 text-2xl">{pick(a.name)}</h2>
                  <p className="text-sm text-muted-foreground">{t.gallery.photos(a.images.length)}</p>
                </button>
              </FadeIn>
            ))}
          </div>
        ) : (
          <>
            <button onClick={() => setAlbum(null)} className="mb-6 text-sm text-muted-foreground hover:text-accent">← {t.gallery.back}</button>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {current.images.map((src, i) => (
                <button key={src} onClick={() => setIdx(i)} className="overflow-hidden" aria-label={`${pick(current.name)} ${i + 1}`}>
                  <img src={src} alt="" loading="lazy" className="aspect-square w-full object-cover transition-transform duration-700 hover:scale-105" />
                </button>
              ))}
            </div>
            {idx !== null && <Lightbox images={current.images} index={idx} onChange={setIdx} onClose={() => setIdx(null)} alt={pick(current.name)} />}
          </>
        )}
      </div>
    </>
  );
}
