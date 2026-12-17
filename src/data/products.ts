export type Lang = "en" | "ar";
export type Bi = { en: string; ar: string };

export type CategoryId = "sofa-sets" | "beds" | "curtains" | "outdoor-cushions" | "sofa-covers";

export interface Product {
  id: string;
  name: Bi;
  category: CategoryId;
  /** Sub-type, e.g. Indoor/Outdoor for sofas or King/Queen/Single for beds. */
  subtype?: Bi;
  material: Bi;
  size: Bi;
  images: string[];
  tags: Bi[];
  isNew: boolean;
}

export const categories: { id: CategoryId; name: Bi; image: string; subtypes?: Bi[] }[] = [
  {
    id: "sofa-sets",
    name: { en: "Sofa Sets", ar: "أطقم الكنب" },
    image: "/images/sofa-in-1.jpg",
    subtypes: [
      { en: "Indoor", ar: "داخلي" },
      { en: "Outdoor", ar: "خارجي" },
    ],
  },
  {
    id: "beds",
    name: { en: "Beds", ar: "الأسرّة" },
    image: "/images/bed-1.jpg",
    subtypes: [
      { en: "King", ar: "كينج" },
      { en: "Queen", ar: "كوين" },
      { en: "Single", ar: "مفرد" },
    ],
  },
  { id: "curtains", name: { en: "Curtains", ar: "الستائر" }, image: "/images/cur-1.jpg" },
  { id: "outdoor-cushions", name: { en: "Outdoor Cushions", ar: "وسائد خارجية" }, image: "/images/cush-1.jpg" },
  { id: "sofa-covers", name: { en: "Sofa Covers", ar: "أغطية الكنب" }, image: "/images/cov-1.jpg" },
];

const indoor = { en: "Indoor", ar: "داخلي" };
const outdoor = { en: "Outdoor", ar: "خارجي" };
const t = (en: string, ar: string): Bi => ({ en, ar });

export const products: Product[] = [
  // Sofa Sets
  {
    id: "aurelia-boucle-sofa",
    name: t("Aurelia Bouclé Sofa", "كنبة أوريليا بوكليه"),
    category: "sofa-sets",
    subtype: indoor,
    material: t("Cream bouclé fabric, solid wood frame", "قماش بوكليه كريمي، هيكل خشب صلب"),
    size: t("3-seater, 220 × 95 cm", "3 مقاعد، 220 × 95 سم"),
    images: ["/images/sofa-in-1.jpg", "/images/sofa-in-3.jpg"],
    tags: [t("sofa", "كنبة"), t("bouclé", "بوكليه"), t("living room", "غرفة معيشة"), t("cream", "كريمي")],
    isNew: true,
  },
  {
    id: "safa-velvet-curved-set",
    name: t("Safa Velvet Curved Set", "طقم صفا المخملي المنحني"),
    category: "sofa-sets",
    subtype: indoor,
    material: t("Camel velvet, high-density foam", "مخمل جملي، إسفنج عالي الكثافة"),
    size: t("Sofa 240 cm + armchair 90 cm", "كنبة 240 سم + كرسي 90 سم"),
    images: ["/images/sofa-in-2.jpg", "/images/sofa-in-1.jpg"],
    tags: [t("sofa", "كنبة"), t("velvet", "مخمل"), t("set", "طقم")],
    isNew: false,
  },
  {
    id: "noor-terrace-teak-set",
    name: t("Noor Terrace Teak Set", "طقم نور الخشبي للتراس"),
    category: "sofa-sets",
    subtype: outdoor,
    material: t("Teak wood, water-resistant cushions", "خشب الساج، وسائد مقاومة للماء"),
    size: t("Corner set, 260 × 200 cm", "طقم زاوية، 260 × 200 سم"),
    images: ["/images/sofa-out-1.jpg", "/images/sofa-out-3.jpg"],
    tags: [t("sofa", "كنبة"), t("outdoor", "خارجي"), t("garden", "حديقة"), t("teak", "ساج")],
    isNew: true,
  },
  // Beds
  {
    id: "majlis-king-bed",
    name: t("Majlis King Bed", "سرير مجلس كينج"),
    category: "beds",
    subtype: t("King", "كينج"),
    material: t("Tufted linen headboard, pine frame", "لوح رأس كتان منجّد، هيكل خشب الصنوبر"),
    size: t("200 × 200 cm", "200 × 200 سم"),
    images: ["/images/bed-1.jpg", "/images/bed-2.jpg"],
    tags: [t("bed", "سرير"), t("king", "كينج"), t("bedroom", "غرفة نوم")],
    isNew: true,
  },
  {
    id: "lina-queen-bed",
    name: t("Lina Queen Bed", "سرير لينا كوين"),
    category: "beds",
    subtype: t("Queen", "كوين"),
    material: t("Walnut-finish wood, fabric headboard", "خشب بلمسة الجوز، لوح رأس قماشي"),
    size: t("160 × 200 cm", "160 × 200 سم"),
    images: ["/images/bed-2.jpg", "/images/bed-1.jpg"],
    tags: [t("bed", "سرير"), t("queen", "كوين"), t("walnut", "جوز")],
    isNew: false,
  },
  {
    id: "rayan-single-bed",
    name: t("Rayan Single Bed", "سرير ريان مفرد"),
    category: "beds",
    subtype: t("Single", "مفرد"),
    material: t("Upholstered velvet, MDF base", "مخمل منجّد، قاعدة خشب MDF"),
    size: t("120 × 200 cm", "120 × 200 سم"),
    images: ["/images/bed-3.jpg", "/images/bed-2.jpg"],
    tags: [t("bed", "سرير"), t("single", "مفرد"), t("kids", "أطفال")],
    isNew: false,
  },
  // Curtains
  {
    id: "dune-sheer-curtain",
    name: t("Dune Sheer Curtain", "ستارة ديون الشفافة"),
    category: "curtains",
    material: t("Ivory voile, lead-weighted hem", "فوال عاجي، حافة مثقّلة"),
    size: t("Made to measure", "حسب المقاس"),
    images: ["/images/cur-1.jpg", "/images/cur-3.jpg"],
    tags: [t("curtain", "ستارة"), t("sheer", "شفاف"), t("voile", "فوال"), t("light", "إضاءة")],
    isNew: true,
  },
  {
    id: "royal-velvet-blackout",
    name: t("Royal Velvet Blackout", "ستارة رويال المخملية المعتمة"),
    category: "curtains",
    material: t("Champagne velvet with blackout lining", "مخمل شامبين مع بطانة معتمة"),
    size: t("Made to measure", "حسب المقاس"),
    images: ["/images/cur-2.jpg", "/images/cur-1.jpg"],
    tags: [t("curtain", "ستارة"), t("blackout", "معتم"), t("velvet", "مخمل"), t("bedroom", "غرفة نوم")],
    isNew: true,
  },
  {
    id: "oasis-linen-pinch-pleat",
    name: t("Oasis Linen Pinch Pleat", "ستارة واحة الكتان بطيّات"),
    category: "curtains",
    material: t("Natural linen blend", "مزيج كتان طبيعي"),
    size: t("Made to measure", "حسب المقاس"),
    images: ["/images/cur-3.jpg", "/images/cur-2.jpg"],
    tags: [t("curtain", "ستارة"), t("linen", "كتان"), t("pleat", "طيّات")],
    isNew: false,
  },
  // Outdoor Cushions
  {
    id: "sahara-outdoor-cushion-set",
    name: t("Sahara Outdoor Cushion Set", "طقم وسائد صحارى الخارجية"),
    category: "outdoor-cushions",
    material: t("UV-resistant acrylic canvas", "قماش أكريليك مقاوم للأشعة"),
    size: t("Set of 4, 45 × 45 cm", "4 قطع، 45 × 45 سم"),
    images: ["/images/cush-1.jpg", "/images/cush-3.jpg"],
    tags: [t("cushion", "وسادة"), t("outdoor", "خارجي"), t("terracotta", "تيراكوتا")],
    isNew: true,
  },
  {
    id: "marina-striped-seat-pad",
    name: t("Marina Striped Seat Pad", "وسادة مقعد مارينا المقلّمة"),
    category: "outdoor-cushions",
    material: t("Quick-dry foam, striped olefin cover", "إسفنج سريع الجفاف، غطاء أوليفين مقلّم"),
    size: t("50 × 50 × 6 cm", "50 × 50 × 6 سم"),
    images: ["/images/cush-2.jpg", "/images/cush-1.jpg"],
    tags: [t("cushion", "وسادة"), t("seat", "مقعد"), t("garden", "حديقة")],
    isNew: false,
  },
  {
    id: "palm-lounger-cushion",
    name: t("Palm Lounger Cushion", "وسادة بالم للاستلقاء"),
    category: "outdoor-cushions",
    material: t("Water-repellent polyester", "بوليستر طارد للماء"),
    size: t("190 × 60 × 8 cm", "190 × 60 × 8 سم"),
    images: ["/images/cush-3.jpg", "/images/cush-2.jpg"],
    tags: [t("cushion", "وسادة"), t("lounger", "كرسي استلقاء"), t("pool", "مسبح")],
    isNew: false,
  },
  // Sofa Covers
  {
    id: "silk-touch-stretch-cover",
    name: t("Silk Touch Stretch Cover", "غطاء سيلك تاتش المطاطي"),
    category: "sofa-covers",
    material: t("Stretch jersey, elastic base", "جيرسي مطاطي، قاعدة مرنة"),
    size: t("Fits 3-seater, 190–230 cm", "يناسب 3 مقاعد، 190–230 سم"),
    images: ["/images/cov-1.jpg", "/images/cov-3.jpg"],
    tags: [t("sofa cover", "غطاء كنب"), t("stretch", "مطاطي"), t("protection", "حماية")],
    isNew: true,
  },
  {
    id: "pearl-quilted-cover",
    name: t("Pearl Quilted Cover", "غطاء بيرل المبطّن"),
    category: "sofa-covers",
    material: t("Quilted microfibre", "ألياف دقيقة مبطّنة"),
    size: t("Fits 2–3 seater", "يناسب 2–3 مقاعد"),
    images: ["/images/cov-2.jpg", "/images/cov-1.jpg"],
    tags: [t("sofa cover", "غطاء كنب"), t("quilted", "مبطّن"), t("pets", "حيوانات أليفة")],
    isNew: false,
  },
  {
    id: "hessa-linen-slipcover",
    name: t("Hessa Linen Slipcover", "غطاء حصة الكتاني"),
    category: "sofa-covers",
    material: t("Washed linen blend", "مزيج كتان مغسول"),
    size: t("Tailored to your sofa", "يفصّل حسب كنبتك"),
    images: ["/images/cov-3.jpg", "/images/cov-2.jpg"],
    tags: [t("sofa cover", "غطاء كنب"), t("linen", "كتان"), t("slipcover", "غطاء")],
    isNew: false,
  },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const getCategory = (id: string) => categories.find((c) => c.id === id);

function norm(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064B-\u0652]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

/** Matches product names and tags in both English and Arabic. */
export function searchProducts(query: string, list: Product[] = products): Product[] {
  const q = norm(query.trim());
  if (!q) return [];
  return list.filter((p) => {
    const hay = [p.name.en, p.name.ar, ...p.tags.flatMap((tg) => [tg.en, tg.ar])].map(norm);
    return hay.some((h) => h.includes(q));
  });
}
