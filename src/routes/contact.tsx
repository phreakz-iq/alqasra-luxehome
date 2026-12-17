import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Clock, Instagram, Mail, MapPin } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { useContact, useSiteData } from "@/components/site/SiteData";
import { PageHeader } from "@/components/site/PageHeader";
import { WhatsAppIcon } from "@/components/site/Icons";
import { btnPrimary } from "@/components/site/ui";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Al Qasra Luxe Home Curtains" },
      { name: "description", content: "WhatsApp, email, hours and map for Al Qasra in Dubai China Mart." },
      { property: "og:title", content: "Contact — Al Qasra Luxe Home Curtains" },
      { property: "og:description", content: "Visit us in Dubai China Mart, open 10am–10pm." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

const field = "w-full border border-input bg-background px-4 py-3 outline-hidden focus:border-accent";

function Contact() {
  const { t, pick } = useLang();
  const { categories } = useSiteData();
  const { CONTACT, waLink } = useContact();
  const [error, setError] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? "").trim();
    if (!g("name") || !g("message")) return setError(t.contact.required);
    setError("");
    window.open(waLink(t.contact.waForm(g("name"), g("phone"), g("interest"), g("message"))), "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <PageHeader eyebrow={t.contact.eyebrow} title={t.contact.title} />
      <section className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="bg-primary p-6 text-primary-foreground lg:col-span-1">
            <WhatsAppIcon className="size-6" />
            <p className="mt-3 font-display text-2xl">{t.contact.whatsappCta}</p>
            <p className="mt-1 text-sm" dir="ltr">{CONTACT.whatsappDisplay}</p>
          </a>
          <div className="space-y-4 bg-secondary p-6 lg:col-span-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
            <p className="flex gap-3"><Mail className="size-5 shrink-0 text-accent" /><a href={`mailto:${CONTACT.email}`} className="break-all hover:text-accent">{CONTACT.email}</a></p>
            <p className="flex gap-3"><Clock className="size-5 shrink-0 text-accent" />{t.contact.hoursValue}</p>
            <p className="flex gap-3"><MapPin className="size-5 shrink-0 text-accent" />{t.contact.addressValue}</p>
            <p className="flex gap-3"><Instagram className="size-5 shrink-0 text-accent" /><a href={`https://instagram.com/${CONTACT.instagram}`} target="_blank" rel="noopener noreferrer" dir="ltr" className="hover:text-accent">@{CONTACT.instagram}</a></p>
            <p className="font-medium lg:col-span-2">{t.product.noDelivery}</p>
          </div>
        </div>
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <iframe title={t.contact.mapTitle} src={CONTACT.mapEmbed} loading="lazy" className="min-h-[360px] w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
          <form onSubmit={submit} className="space-y-4" noValidate>
            <h2 className="text-3xl">{t.contact.formTitle}</h2>
            <p className="text-sm text-muted-foreground">{t.contact.formText}</p>
            <label className="block text-sm">{t.contact.name}<input name="name" className={`${field} mt-1`} /></label>
            <label className="block text-sm">{t.contact.phone}<input name="phone" type="tel" className={`${field} mt-1`} /></label>
            <label className="block text-sm">{t.contact.interest}
              <select name="interest" className={`${field} mt-1`}>
                <option value="">—</option>
                {categories.map((c) => <option key={c.id} value={pick(c.name)}>{pick(c.name)}</option>)}
              </select>
            </label>
            <label className="block text-sm">{t.contact.message}<textarea name="message" rows={5} className={`${field} mt-1`} /></label>
            {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
            <button type="submit" className={btnPrimary}><WhatsAppIcon className="size-4" />{t.contact.send}</button>
          </form>
        </div>
      </section>
    </>
  );
}
