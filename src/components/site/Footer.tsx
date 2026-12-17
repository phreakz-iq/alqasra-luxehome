import { Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageContext";
import { useContact } from "./SiteData";
import { Logo } from "./Logo";

export function Footer() {
  const { t } = useLang();
  const { CONTACT, waLink } = useContact();
  return (
    <footer className="mt-24 bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm text-muted-foreground">{t.product.freeVisit}</p>
          <p className="mt-2 text-sm font-medium text-foreground">{t.product.noDelivery}</p>
        </div>
        <nav className="flex flex-col gap-2 text-sm" aria-label="Footer">
          <Link to="/products" className="hover:text-accent">{t.nav.products}</Link>
          <Link to="/about" className="hover:text-accent">{t.nav.about}</Link>
          <Link to="/gallery" className="hover:text-accent">{t.nav.gallery}</Link>
          <Link to="/contact" className="hover:text-accent">{t.nav.contact}</Link>
        </nav>
        <div className="space-y-2 text-sm">
          <p>{t.contact.addressValue}</p>
          <p>{t.contact.hoursValue}</p>
          <p><a href={waLink()} target="_blank" rel="noopener noreferrer" className="hover:text-accent" dir="ltr">{CONTACT.whatsappDisplay}</a></p>
          <p><a href={`mailto:${CONTACT.email}`} className="break-all hover:text-accent">{CONTACT.email}</a></p>
          <p><a href={`https://instagram.com/${CONTACT.instagram}`} target="_blank" rel="noopener noreferrer" className="hover:text-accent" dir="ltr">@{CONTACT.instagram}</a></p>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-muted-foreground sm:px-8">© {new Date().getFullYear()} {t.brandFull}. {t.footer.rights}</p>
      </div>
    </footer>
  );
}
