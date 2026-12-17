import { createContext, useContext, useMemo, type ReactNode } from "react";
import { staticSiteData, type SiteData } from "@/lib/site-data";

const SiteDataContext = createContext<SiteData | null>(null);

export function SiteDataProvider({
  data,
  children,
}: {
  data: SiteData | undefined;
  children: ReactNode;
}) {
  const value = useMemo(() => data ?? staticSiteData(), [data]);
  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteData {
  return useContext(SiteDataContext) ?? fallback();
}

let fb: SiteData | null = null;
function fallback() {
  return (fb ??= staticSiteData());
}

/** Contact details and a WhatsApp link builder that follow the admin settings. */
export function useContact() {
  const { contact } = useSiteData();
  return useMemo(
    () => ({
      CONTACT: contact,
      waLink: (text?: string) =>
        `https://wa.me/${contact.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`,
    }),
    [contact],
  );
}
