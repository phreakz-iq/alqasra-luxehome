/**
 * Site data layer.
 *
 * Everything the public pages show (products, categories, gallery, image
 * slots, texts, contact details, home section order) comes from here. The
 * defaults are the original built-in data, so the site looks exactly the
 * same until something is changed in /admin. When Supabase is configured
 * the database values are layered on top of those defaults.
 */
import { CONTACT, SHOW_REVIEWS } from "@/config";
import { albums as staticAlbums, type AlbumKey } from "@/data/gallery";
import {
  categories as staticCategories,
  products as staticProducts,
  type Bi,
  type CategoryId,
  type Product,
} from "@/data/products";
import { translations } from "@/i18n/translations";
import { getSupabase } from "./supabase";

export type Category = { id: CategoryId; name: Bi; image: string; subtypes?: Bi[] };
export type Album = { id: string; name: Bi; images: string[] };
export type Contact = typeof CONTACT;

export const HOME_SECTIONS = [
  "hero",
  "categories",
  "newArrivals",
  "freeVisit",
  "gallery",
  "reviews",
  "visitUs",
] as const;
export type HomeSectionId = (typeof HOME_SECTIONS)[number];
export type HomeSection = { id: HomeSectionId; visible: boolean };

/** Every replaceable image slot outside products, categories and the gallery. */
export const SITE_IMAGE_SLOTS = {
  "home.hero": { src: "/images/hero.jpg", label: "الصفحة الرئيسية — صورة الواجهة (Hero)" },
  "home.freeVisit": {
    src: "/images/shop.jpg",
    label: "الصفحة الرئيسية — صورة قسم الزيارة المجانية",
  },
  "home.gallery1": {
    src: "/images/cur-2.jpg",
    label: "الصفحة الرئيسية — معاينة المعرض (الصورة الكبيرة)",
  },
  "home.gallery2": { src: "/images/sofa-out-2.jpg", label: "الصفحة الرئيسية — معاينة المعرض 2" },
  "home.gallery3": { src: "/images/bed-1.jpg", label: "الصفحة الرئيسية — معاينة المعرض 3" },
  "home.gallery4": { src: "/images/cur-3.jpg", label: "الصفحة الرئيسية — معاينة المعرض 4" },
  "about.main": { src: "/images/cur-3.jpg", label: "صفحة من نحن — الصورة الرئيسية" },
} as const;
export type SiteImageKey = keyof typeof SITE_IMAGE_SLOTS;

export type TextOverrides = { en: Record<string, string>; ar: Record<string, string> };

export interface SiteData {
  source: "static" | "database";
  categories: Category[];
  products: Product[];
  albums: Album[];
  images: Record<SiteImageKey, string>;
  content: TextOverrides;
  contact: Contact;
  homeSections: HomeSection[];
}

const defaultImages = () =>
  Object.fromEntries(Object.entries(SITE_IMAGE_SLOTS).map(([k, v]) => [k, v.src])) as Record<
    SiteImageKey,
    string
  >;

export const defaultHomeSections = (): HomeSection[] =>
  HOME_SECTIONS.map((id) => ({ id, visible: id === "reviews" ? SHOW_REVIEWS : true }));

export function staticAlbumsBi(): Album[] {
  return staticAlbums.map((a) => ({
    id: a.id,
    name: {
      en: translations.en.gallery.albums[a.id as AlbumKey],
      ar: translations.ar.gallery.albums[a.id as AlbumKey],
    },
    images: [...a.images],
  }));
}

export function staticSiteData(): SiteData {
  return {
    source: "static",
    categories: staticCategories.map((c) => ({ ...c })),
    products: staticProducts.map((p) => ({ ...p })),
    albums: staticAlbumsBi(),
    images: defaultImages(),
    content: { en: {}, ar: {} },
    contact: { ...CONTACT },
    homeSections: defaultHomeSections(),
  };
}

/* ------------------------------------------------------------------ */
/* Database rows ⇄ site types                                          */
/* ------------------------------------------------------------------ */

export interface CategoryRow {
  id: string;
  name_en: string;
  name_ar: string;
  image: string;
  subtypes: Bi[];
  sort_order: number;
  visible: boolean;
  updated_at?: string;
}

export interface ProductRow {
  id: string;
  category_id: string;
  name_en: string;
  name_ar: string;
  subtype_en: string | null;
  subtype_ar: string | null;
  material_en: string;
  material_ar: string;
  size_en: string;
  size_ar: string;
  images: string[];
  tags: Bi[];
  is_new: boolean;
  visible: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface AlbumRow {
  id: string;
  name_en: string;
  name_ar: string;
  images: string[];
  sort_order: number;
  visible: boolean;
  updated_at?: string;
}

export const rowToCategory = (r: CategoryRow): Category => ({
  id: r.id as CategoryId,
  name: { en: r.name_en, ar: r.name_ar },
  image: r.image,
  ...(r.subtypes && r.subtypes.length ? { subtypes: r.subtypes } : {}),
});

export const rowToProduct = (r: ProductRow): Product => ({
  id: r.id,
  name: { en: r.name_en, ar: r.name_ar },
  category: r.category_id as CategoryId,
  ...(r.subtype_en || r.subtype_ar
    ? { subtype: { en: r.subtype_en ?? "", ar: r.subtype_ar ?? "" } }
    : {}),
  material: { en: r.material_en, ar: r.material_ar },
  size: { en: r.size_en, ar: r.size_ar },
  images: r.images ?? [],
  tags: r.tags ?? [],
  isNew: r.is_new,
});

export const rowToAlbum = (r: AlbumRow): Album => ({
  id: r.id,
  name: { en: r.name_en, ar: r.name_ar },
  images: r.images ?? [],
});

export const categoryToRow = (c: Category, sort: number): CategoryRow => ({
  id: c.id,
  name_en: c.name.en,
  name_ar: c.name.ar,
  image: c.image,
  subtypes: c.subtypes ?? [],
  sort_order: sort,
  visible: true,
});

export const productToRow = (p: Product, sort: number): ProductRow => ({
  id: p.id,
  category_id: p.category,
  name_en: p.name.en,
  name_ar: p.name.ar,
  subtype_en: p.subtype?.en ?? null,
  subtype_ar: p.subtype?.ar ?? null,
  material_en: p.material.en,
  material_ar: p.material.ar,
  size_en: p.size.en,
  size_ar: p.size.ar,
  images: p.images,
  tags: p.tags,
  is_new: p.isNew,
  visible: true,
  sort_order: sort,
});

export const albumToRow = (a: Album, sort: number): AlbumRow => ({
  id: a.id,
  name_en: a.name.en,
  name_ar: a.name.ar,
  images: a.images,
  sort_order: sort,
  visible: true,
});

/* ------------------------------------------------------------------ */
/* Loading                                                              */
/* ------------------------------------------------------------------ */

const CACHE_MS = 10_000;
const TIMEOUT_MS = 5_000;
let cache: { data: SiteData; at: number } | null = null;
let inflight: Promise<SiteData> | null = null;

/** Drop the cached copy so the next load reads the database again. */
export function invalidateSiteData() {
  cache = null;
}

async function fetchFromDatabase(): Promise<SiteData | null> {
  const sb = getSupabase();
  if (!sb) return null;

  const [settings, cats, prods, albums, images, content] = await Promise.all([
    sb.from("site_settings").select("key,value"),
    sb.from("categories").select("*").order("sort_order").order("id"),
    sb.from("products").select("*").order("sort_order").order("id"),
    sb.from("gallery_albums").select("*").order("sort_order").order("id"),
    sb.from("site_images").select("key,url"),
    sb.from("site_content").select("key,lang,value"),
  ]);
  const err =
    settings.error || cats.error || prods.error || albums.error || images.error || content.error;
  if (err) throw err;

  const data = staticSiteData();
  data.source = "database";
  const setting = (k: string) => (settings.data ?? []).find((s) => s.key === k)?.value;

  // The catalogue tables are used once the current site data has been imported.
  if (setting("seeded") === true) {
    data.categories = (cats.data as CategoryRow[]).filter((r) => r.visible).map(rowToCategory);
    data.products = (prods.data as ProductRow[]).filter((r) => r.visible).map(rowToProduct);
    data.albums = (albums.data as AlbumRow[]).filter((r) => r.visible).map(rowToAlbum);
  }

  for (const r of images.data ?? []) {
    if (r.key in data.images && r.url) data.images[r.key as SiteImageKey] = r.url;
  }
  for (const r of content.data ?? []) {
    if (r.lang === "en" || r.lang === "ar") data.content[r.lang as "en" | "ar"][r.key] = r.value;
  }

  const contact = setting("contact");
  if (contact && typeof contact === "object")
    data.contact = { ...data.contact, ...(contact as Partial<Contact>) };

  const sections = setting("home_sections");
  if (Array.isArray(sections)) data.homeSections = normalizeSections(sections as HomeSection[]);

  return data;
}

/** Keeps saved order, drops unknown ids and appends any section added later. */
export function normalizeSections(saved: HomeSection[]): HomeSection[] {
  const known = new Set<string>(HOME_SECTIONS);
  const out = saved
    .filter((s) => known.has(s.id))
    .map((s) => ({ id: s.id, visible: s.visible !== false }));
  for (const d of defaultHomeSections()) if (!out.some((s) => s.id === d.id)) out.push(d);
  return out;
}

export async function loadSiteData(): Promise<SiteData> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const timeout = new Promise<null>((_, reject) =>
        setTimeout(() => reject(new Error("Supabase timeout")), TIMEOUT_MS),
      );
      const data = await Promise.race([fetchFromDatabase(), timeout]);
      const result = data ?? staticSiteData();
      cache = { data: result, at: Date.now() };
      return result;
    } catch (e) {
      console.error("[site-data] falling back to built-in data:", e);
      return cache?.data ?? staticSiteData();
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

/* ------------------------------------------------------------------ */
/* Text overrides                                                       */
/* ------------------------------------------------------------------ */

type AnyObj = Record<string, unknown> | unknown[];

function setPath<T>(obj: T, path: string[], value: string): T {
  const [head, ...rest] = path;
  if (head === undefined) return obj;
  const node = obj as unknown as AnyObj;
  if (node === null || typeof node !== "object" || !(head in node)) return obj;
  const child = (node as Record<string, unknown>)[head];
  if (rest.length === 0 && typeof child !== "string") return obj;
  const copy = (Array.isArray(node) ? [...node] : { ...node }) as Record<string, unknown>;
  copy[head] = rest.length ? setPath(child, rest, value) : value;
  return copy as T;
}

/** Applies "a.b.0.c" → value overrides to a translations dictionary (strings only). */
export function applyTextOverrides<T>(dict: T, overrides: Record<string, string>): T {
  let out = dict;
  for (const [key, value] of Object.entries(overrides)) out = setPath(out, key.split("."), value);
  return out;
}

/** Lists every editable text in the translations file as "path" keys. */
export function listTextKeys(dict: unknown, prefix = ""): string[] {
  if (typeof dict === "string") return [prefix];
  if (Array.isArray(dict))
    return dict.flatMap((v, i) => listTextKeys(v, prefix ? `${prefix}.${i}` : String(i)));
  if (dict && typeof dict === "object")
    return Object.entries(dict).flatMap(([k, v]) => listTextKeys(v, prefix ? `${prefix}.${k}` : k));
  return [];
}

export function getTextAt(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    if (node === null || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}
