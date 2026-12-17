import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatDate } from "./ui";
import { L, P } from "@/components/admin/i18n";

export interface ActivityEntry {
  id: number;
  created_at: string;
  actor: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  summary: string | null;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | unknown[] | null;
}

export const ACTION_LABELS: Record<string, { label: string; cls: string }> = {
  insert: { label: L("إضافة"), cls: "bg-[oklch(0.93_0.05_150)] text-[oklch(0.4_0.1_150)]" },
  update: { label: L("تعديل"), cls: "bg-secondary text-foreground" },
  delete: { label: L("حذف"), cls: "bg-destructive/10 text-destructive" },
  upload: { label: L("رفع صورة"), cls: "bg-[oklch(0.93_0.04_240)] text-[oklch(0.4_0.09_240)]" },
  reorder: { label: L("إعادة ترتيب"), cls: "bg-secondary text-foreground" },
  import: { label: L("استيراد"), cls: "bg-accent/15 text-primary" },
  login: { label: L("دخول"), cls: "bg-muted text-muted-foreground" },
};

export const ENTITY_LABELS: Record<string, string> = {
  products: L("منتج"),
  categories: L("قسم"),
  gallery_albums: L("ألبوم المعرض"),
  site_images: L("صورة الموقع"),
  site_content: L("نص الموقع"),
  site_settings: L("الإعدادات"),
  media: L("مكتبة الصور"),
  site: L("الموقع"),
  auth: L("الحساب"),
};

const FIELD_LABELS: Record<string, string> = {
  name_en: L("الاسم (EN)"),
  name_ar: L("الاسم (AR)"),
  material_en: L("الخامة (EN)"),
  material_ar: L("الخامة (AR)"),
  size_en: L("المقاس (EN)"),
  size_ar: L("المقاس (AR)"),
  subtype_en: L("النوع (EN)"),
  subtype_ar: L("النوع (AR)"),
  category_id: L("القسم"),
  images: L("الصور"),
  tags: L("الكلمات المفتاحية"),
  is_new: L("وصل حديثًا"),
  visible: L("ظاهر"),
  sort_order: L("الترتيب"),
  image: L("الصورة"),
  subtypes: L("الأنواع الفرعية"),
  url: L("الرابط"),
  value: L("القيمة"),
  id: L("المعرّف"),
};

const IGNORED = new Set(["updated_at", "created_at"]);

function show(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "boolean") return v ? L("نعم") : L("لا");
  if (typeof v === "string") return v;
  return JSON.stringify(v, null, 0);
}

function changes(entry: ActivityEntry) {
  const o = (entry.old_data && !Array.isArray(entry.old_data) ? entry.old_data : {}) as Record<
    string,
    unknown
  >;
  const n = (entry.new_data && !Array.isArray(entry.new_data) ? entry.new_data : {}) as Record<
    string,
    unknown
  >;
  const keys = Array.from(new Set([...Object.keys(o), ...Object.keys(n)])).filter(
    (k) => !IGNORED.has(k),
  );
  return keys
    .filter((k) => entry.action !== "update" || JSON.stringify(o[k]) !== JSON.stringify(n[k]))
    .map((k) => ({ key: k, label: FIELD_LABELS[k] ?? k, before: o[k], after: n[k] }));
}

function isImage(v: unknown): v is string {
  return (
    typeof v === "string" &&
    (/^https?:\/\/.+\.(jpe?g|png|webp|gif|avif|svg)(\?.*)?$/i.test(v) || /^\/images\//.test(v))
  );
}

export function ActivityRow({ entry, compact }: { entry: ActivityEntry; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const a = ACTION_LABELS[entry.action] ?? { label: entry.action, cls: "bg-muted" };
  const diff = compact ? [] : changes(entry);
  const canExpand = diff.length > 0;

  return (
    <li>
      <button
        type="button"
        onClick={() => canExpand && setOpen((o) => !o)}
        className={`flex w-full items-start gap-3 px-5 py-3.5 text-start ${canExpand ? "hover:bg-secondary/50" : "cursor-default"}`}
        aria-expanded={canExpand ? open : undefined}
      >
        <span className={`mt-0.5 shrink-0 px-2 py-0.5 text-xs ${a.cls}`}>{a.label}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm">
            <span className="text-muted-foreground">
              {ENTITY_LABELS[entry.entity] ?? entry.entity}:{" "}
            </span>
            {entry.summary || entry.entity_id || "—"}
          </span>
          {!compact && entry.entity_id && entry.summary !== entry.entity_id && (
            <span className="block truncate text-xs text-muted-foreground" dir="ltr">
              {entry.entity_id}
            </span>
          )}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">
          {formatDate(entry.created_at)}
        </span>
        {canExpand && (
          <ChevronDown
            className={`mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          />
        )}
      </button>
      {open && (
        <div className="overflow-x-auto bg-secondary/40 px-5 pb-4 pt-1">
          <table className="w-full min-w-[32rem] text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th className="py-2 text-start font-normal">{L("الحقل")}</th>
                {entry.action !== "insert" && (
                  <th className="py-2 text-start font-normal">{L("قبل")}</th>
                )}
                {entry.action !== "delete" && (
                  <th className="py-2 text-start font-normal">{L("بعد")}</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {diff.map((d) => (
                <tr key={d.key} className="align-top">
                  <td className="py-2 pe-4 text-muted-foreground">{d.label}</td>
                  {entry.action !== "insert" && <Cell v={d.before} />}
                  {entry.action !== "delete" && <Cell v={d.after} />}
                </tr>
              ))}
            </tbody>
          </table>
          {entry.actor && (
            <p className="mt-2 text-xs text-muted-foreground" dir="ltr">
              {entry.actor}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function Cell({ v }: { v: unknown }) {
  if (isImage(v))
    return (
      <td className="py-2 pe-4">
        <img src={v} alt="" className="size-16 object-cover" />
      </td>
    );
  if (Array.isArray(v) && v.every(isImage))
    return (
      <td className="py-2 pe-4">
        <div className="flex flex-wrap gap-1">
          {v.map((s, i) => (
            <img key={i} src={s} alt="" className="size-12 object-cover" />
          ))}
        </div>
      </td>
    );
  return <td className="max-w-xs break-words py-2 pe-4">{show(v)}</td>;
}
