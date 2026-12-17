import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";

export function Lightbox({ images, index, onClose, onChange, alt }: {
  images: string[];
  index: number;
  onClose: () => void;
  onChange: (i: number) => void;
  alt: string;
}) {
  const { t, lang } = useLang();
  const n = images.length;
  const prev = () => onChange((index - 1 + n) % n);
  const next = () => onChange((index + 1) % n);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      const fwd = lang === "ar" ? "ArrowLeft" : "ArrowRight";
      const back = lang === "ar" ? "ArrowRight" : "ArrowLeft";
      if (e.key === fwd) onChange((index + 1) % n);
      if (e.key === back) onChange((index - 1 + n) % n);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, n, lang, onChange, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4" onClick={onClose}>
      <button aria-label={t.gallery.close} onClick={onClose} className="absolute end-4 top-4 p-2 text-primary-foreground/90 hover:text-primary-foreground">
        <X className="size-7" />
      </button>
      {n > 1 && (
        <button aria-label={t.gallery.prev} onClick={(e) => { e.stopPropagation(); prev(); }} className="absolute start-2 p-3 text-primary-foreground/80 hover:text-primary-foreground sm:start-6">
          <ChevronLeft className="size-8 rtl:rotate-180" />
        </button>
      )}
      <img src={images[index]} alt={`${alt} ${index + 1}`} onClick={(e) => e.stopPropagation()} className="max-h-[85vh] max-w-full object-contain" />
      {n > 1 && (
        <button aria-label={t.gallery.next} onClick={(e) => { e.stopPropagation(); next(); }} className="absolute end-2 p-3 text-primary-foreground/80 hover:text-primary-foreground sm:end-6">
          <ChevronRight className="size-8 rtl:rotate-180" />
        </button>
      )}
      <p className="absolute bottom-5 text-sm text-primary-foreground/80">{index + 1} / {n}</p>
    </div>
  );
}
