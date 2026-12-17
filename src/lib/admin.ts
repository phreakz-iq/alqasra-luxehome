/**
 * Admin helpers: auth, uploads, activity log and the one-time import of the
 * site's built-in data into Supabase. Browser-only (used under /admin).
 */
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { ADMIN_EMAIL, ADMIN_USERNAME, MEDIA_BUCKET, getSupabase } from "./supabase";
import {
  albumToRow,
  categoryToRow,
  defaultHomeSections,
  invalidateSiteData,
  productToRow,
  staticSiteData,
} from "./site-data";
import { L, P } from "@/components/admin/i18n";

export function sb() {
  const client = getSupabase();
  if (!client)
    throw new Error(L("Supabase غير متصل. أضف VITE_SUPABASE_URL و VITE_SUPABASE_PUBLISHABLE_KEY."));
  return client;
}

/* ----------------------------- Auth ----------------------------- */

export function useAdminSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const client = getSupabase();
    if (!client) {
      setReady(true);
      return;
    }
    client.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = client.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const isAdmin = session?.user.email?.toLowerCase() === ADMIN_EMAIL;
  return { session, ready, isAdmin };
}

export async function adminSignIn(username: string, password: string) {
  const u = username.trim().toLowerCase();
  const email = u === ADMIN_USERNAME ? ADMIN_EMAIL : u;
  const { error } = await sb().auth.signInWithPassword({ email, password });
  if (error) {
    const network = !error.status || error.name === "AuthRetryableFetchError";
    throw new Error(
      network
        ? L("تعذّر الاتصال بقاعدة البيانات، تحقق من الإنترنت أو إعدادات Supabase")
        : L("اسم المستخدم أو كلمة المرور غير صحيحة"),
    );
  }
  await logActivity({ action: "login", entity: "auth", summary: L("تسجيل دخول إلى لوحة التحكم") });
}

export async function adminSignOut() {
  await sb().auth.signOut();
}

/* -------------------------- Activity log -------------------------- */

export async function logActivity(entry: {
  action: string;
  entity: string;
  entity_id?: string | undefined;
  summary?: string | undefined;
  new_data?: unknown;
}) {
  const client = getSupabase();
  if (!client) return;
  const { data } = await client.auth.getUser();
  await client.from("activity_log").insert({ ...entry, actor: data.user?.email ?? null });
}

/** Call after every save so the public site shows the change right away. */
export function afterSave() {
  invalidateSiteData();
}

/* ----------------------------- Media ----------------------------- */

export type MediaFolder = "products" | "site" | "gallery" | "categories";

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/\.[a-z0-9]+$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "image"
  );
}

/** Uploads an image to the media bucket and returns its public URL. */
export async function uploadImage(file: File, folder: MediaFolder): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error(L("الملف ليس صورة"));
  if (file.size > 10 * 1024 * 1024) throw new Error(L("حجم الصورة أكبر من 10 ميجابايت"));
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const d = new Date();
  const path = `${folder}/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${Date.now()}-${slugify(file.name)}.${ext}`;
  const { error } = await sb().storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(L("فشل رفع الصورة: {msg}", { msg: error.message }));
  const url = sb().storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
  await logActivity({
    action: "upload",
    entity: "media",
    entity_id: path,
    summary: file.name,
    new_data: { url },
  });
  return url;
}

export interface MediaFile {
  path: string;
  name: string;
  url: string;
  size: number;
  created_at: string;
}

async function listFolder(prefix: string): Promise<MediaFile[]> {
  const { data, error } = await sb()
    .storage.from(MEDIA_BUCKET)
    .list(prefix, { limit: 1000, sortBy: { column: "created_at", order: "desc" } });
  if (error) throw error;
  const out: MediaFile[] = [];
  for (const item of data ?? []) {
    const path = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id === null) {
      out.push(...(await listFolder(path)));
    } else {
      out.push({
        path,
        name: item.name,
        url: sb().storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl,
        size: (item.metadata as { size?: number } | null)?.size ?? 0,
        created_at: item.created_at ?? "",
      });
    }
  }
  return out;
}

export async function listMedia(): Promise<MediaFile[]> {
  const all = await listFolder("");
  return all.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function deleteMedia(path: string) {
  const { error } = await sb().storage.from(MEDIA_BUCKET).remove([path]);
  if (error) throw error;
  await logActivity({
    action: "delete",
    entity: "media",
    entity_id: path,
    summary: path.split("/").pop(),
  });
}

/* --------------------- One-time data import --------------------- */

export async function isSeeded(): Promise<boolean> {
  const { data } = await sb()
    .from("site_settings")
    .select("value")
    .eq("key", "seeded")
    .maybeSingle();
  return data?.value === true;
}

/** Copies the built-in products, categories and gallery into the database. */
export async function importBuiltInData() {
  const client = sb();
  const s = staticSiteData();
  const c = await client
    .from("categories")
    .upsert(s.categories.map((x, i) => categoryToRow(x, i + 1)));
  if (c.error) throw c.error;
  const p = await client.from("products").upsert(s.products.map((x, i) => productToRow(x, i + 1)));
  if (p.error) throw p.error;
  const a = await client
    .from("gallery_albums")
    .upsert(s.albums.map((x, i) => albumToRow(x, i + 1)));
  if (a.error) throw a.error;
  const sec = await client
    .from("site_settings")
    .upsert({ key: "home_sections", value: defaultHomeSections() });
  if (sec.error) throw sec.error;
  const con = await client.from("site_settings").upsert({ key: "contact", value: s.contact });
  if (con.error) throw con.error;
  const done = await client.from("site_settings").upsert({ key: "seeded", value: true });
  if (done.error) throw done.error;
  await logActivity({
    action: "import",
    entity: "site",
    summary: L("استيراد بيانات الموقع: {p} منتج، {c} أقسام، {a} ألبومات", {
      p: s.products.length,
      c: s.categories.length,
      a: s.albums.length,
    }),
  });
  afterSave();
}

/** Reorders rows of a table in one call (logged as a single entry). */
export async function reorder(table: "categories" | "products" | "gallery_albums", ids: string[]) {
  const { error } = await sb().rpc("reorder_rows", { p_table: table, p_ids: ids });
  if (error) throw error;
  afterSave();
}

export function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (e && typeof e === "object" && "message" in e)
    return String((e as { message: unknown }).message);
  return L("حدث خطأ غير متوقع");
}
