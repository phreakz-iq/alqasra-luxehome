import { useLang } from "@/i18n/LanguageContext";
import { useContact } from "./SiteData";
import { WhatsAppIcon } from "./Icons";

export function WhatsAppFloat() {
  const { t } = useLang();
  const { waLink } = useContact();
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsappFloat}
      title={t.whatsappFloat}
      className="fixed bottom-5 end-5 z-40 flex size-14 items-center justify-center rounded-full bg-whatsapp text-primary-foreground shadow-lg transition-transform hover:scale-105"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
