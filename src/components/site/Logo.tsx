import { Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageContext";

export function Logo({ onClick }: { onClick?: () => void }) {
  const { t, lang } = useLang();
  return (
    <Link to="/" onClick={onClick} className="flex flex-col items-start leading-none" aria-label={t.brandFull}>
      <span className={`font-display text-2xl text-foreground sm:text-[1.7rem] ${lang === "en" ? "tracking-[0.32em]" : ""}`}>
        {t.brand}
      </span>
      <span className={`mt-1 text-[0.62rem] text-accent ${lang === "en" ? "uppercase tracking-[0.22em]" : "text-xs"}`}>
        {t.brandSub}
      </span>
    </Link>
  );
}
