/** Toggle the "Sample review" section on the Home page. */
export const SHOW_REVIEWS = true;

export const CONTACT = {
  whatsapp: "971556099314",
  whatsappDisplay: "+971 55 609 9314",
  email: "example@gmail.com",
  instagram: "alqasraluxe",
  mapEmbed: "https://www.google.com/maps?q=Dubai+China+Mart&output=embed",
  mapLink: "https://maps.google.com/?q=Dubai+China+Mart",
};

export const waLink = (text?: string) =>
  `https://wa.me/${CONTACT.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
