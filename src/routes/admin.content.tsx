import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { translations } from "@/i18n/translations";
import { afterSave, errorMessage, sb } from "@/lib/admin";
import { getTextAt, listTextKeys } from "@/lib/site-data";
import { useAdminQuery, useUnsavedWarning } from "@/components/admin/hooks";
import { card, inputCls, Loading, PageTitle, SaveBar } from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/content")({
  component: ContentAdmin,
});

const GROUPS: Record<string, string> = {
  brand: L("اسم العلامة"),
  brandSub: L("اسم العلامة"),
  brandFull: L("اسم العلامة"),
  nav: L("القائمة الرئيسية"),
  hero: L("الصفحة الرئيسية — الواجهة"),
  home: L("الصفحة الرئيسية — الأقسام"),
  reviews: L("آراء العملاء"),
  products: L("صفحة المنتجات"),
  product: L("صفحة المنتج"),
  about: L("من نحن"),
  gallery: L("المعرض"),
  contact: L("تواصل معنا"),
  footer: L("الفوتر"),
  search: L("البحث"),
  quick: L("أزرار البحث السريع"),
  notFound: L("صفحة غير موجودة"),
};
const groupOf = (key: string) => GROUPS[key.split(".")[0]!] ?? L("عناصر أخرى");

// Album names are edited in the gallery section; language switch labels stay fixed.
const KEYS = listTextKeys(translations.en).filter(
  (k) =>
    !k.startsWith("gallery.albums.") &&
    !k.startsWith("langSwitch") &&
    getTextAt(translations.ar, k) !== undefined,
);

type Overrides = Record<string, string>; // "key|lang" → value

function ContentAdmin() {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [values, setValues] = useState<Overrides>({});
  const [saving, setSaving] = useState(false);

  const { data, loading, error, reload } = useAdminQuery(async () => {
    const { data, error } = await sb().from("site_content").select("key,lang,value");
    if (error) throw error;
    return Object.fromEntries(
      (data ?? []).map((r) => [`${r.key}|${r.lang}`, r.value as string]),
    ) as Overrides;
  });
  useEffect(() => setValues(data ?? {}), [data]);

  const groups = useMemo(() => Array.from(new Set(KEYS.map(groupOf))), []);
  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return KEYS.filter((k) => {
      if (group && groupOf(k) !== group) return false;
      if (!term) return true;
      const hay = [
        k,
        getTextAt(translations.en, k),
        getTextAt(translations.ar, k),
        values[`${k}|en`],
        values[`${k}|ar`],
      ];
      return hay.some((s) => s?.toLowerCase().includes(term));
    });
  }, [q, group, values]);

  const dirtyKeys = useMemo(() => {
    const all = new Set([...Object.keys(values), ...Object.keys(data ?? {})]);
    return Array.from(all).filter((k) => (values[k] ?? "") !== (data?.[k] ?? ""));
  }, [values, data]);
  useUnsavedWarning(dirtyKeys.length > 0);

  const current = (key: string, lang: "en" | "ar") =>
    values[`${key}|${lang}`] ?? getTextAt(translations[lang], key) ?? "";
  const setText = (key: string, lang: "en" | "ar", v: string) => {
    const def = getTextAt(translations[lang], key) ?? "";
    setValues((s) => {
      const n = { ...s };
      if (v === def) delete n[`${key}|${lang}`];
      else n[`${key}|${lang}`] = v;
      return n;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const upserts = dirtyKeys
        .filter((k) => values[k] !== undefined)
        .map((k) => {
          const [key, lang] = k.split("|");
          return { key: key!, lang: lang!, value: values[k]! };
        });
      const deletes = dirtyKeys.filter((k) => values[k] === undefined);
      if (upserts.length) {
        const { error } = await sb().from("site_content").upsert(upserts);
        if (error) throw error;
      }
      for (const k of deletes) {
        const [key, lang] = k.split("|");
        const { error } = await sb()
          .from("site_content")
          .delete()
          .eq("key", key!)
          .eq("lang", lang!);
        if (error) throw error;
      }
      afterSave();
      toast.success(L("تم حفظ {n} تعديل على النصوص", { n: dirtyKeys.length }));
      await reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  let lastGroup = "";
  return (
    <>
      <PageTitle eyebrow={L("المحتوى")} title={L("نصوص الموقع")} />
      <p className="-mt-4 mb-6 max-w-2xl text-sm text-muted-foreground">
        {L(
          "كل نص يظهر في الموقع بالإنجليزية والعربية. عدّل ما تريد ثم اضغط «حفظ التغييرات». النصوص",
        )}
        {L("المعدّلة مميزة بعلامة، ويمكنك استعادة الأصل في أي وقت.")}
      </p>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={L("ابحث في النصوص…")}
            className={`${inputCls} ps-10`}
          />
        </div>
        <select
          value={group}
          onChange={(e) => setGroup(e.target.value)}
          className={`${inputCls} sm:w-64`}
        >
          <option value="">{L("كل الأقسام")}</option>
          {groups.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : (
        <div className="space-y-3">
          {visible.map((key) => {
            const g = groupOf(key);
            const header = g !== lastGroup ? (lastGroup = g) : null;
            const long = (getTextAt(translations.en, key) ?? "").length > 70;
            const edited = values[`${key}|en`] !== undefined || values[`${key}|ar`] !== undefined;
            const El = long ? "textarea" : "input";
            return (
              <div key={key}>
                {header && <h2 className="mb-3 mt-8 text-2xl first:mt-0">{header}</h2>}
                <div className={`${card} p-4 ${edited ? "border-s-2 border-s-accent" : ""}`}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <code className="text-xs text-muted-foreground" dir="ltr">
                      {key}
                    </code>
                    {edited && (
                      <button
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-accent"
                        onClick={() => {
                          setText(key, "en", getTextAt(translations.en, key) ?? "");
                          setText(key, "ar", getTextAt(translations.ar, key) ?? "");
                        }}
                      >
                        <RotateCcw className="size-3" /> {L("استعادة الأصل")}
                      </button>
                    )}
                  </div>
                  <div className="grid gap-2 md:grid-cols-2">
                    <El
                      dir="ltr"
                      rows={long ? 3 : undefined}
                      value={current(key, "en")}
                      onChange={(e) => setText(key, "en", e.target.value)}
                      className={inputCls}
                      aria-label={`${key} EN`}
                    />
                    <El
                      dir="rtl"
                      rows={long ? 3 : undefined}
                      value={current(key, "ar")}
                      onChange={(e) => setText(key, "ar", e.target.value)}
                      className={inputCls}
                      aria-label={`${key} AR`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
          {visible.length === 0 && (
            <p className="py-12 text-center text-muted-foreground">{L("لا توجد نصوص مطابقة.")}</p>
          )}
        </div>
      )}
      <SaveBar
        dirty={dirtyKeys.length > 0}
        saving={saving}
        onSave={save}
        onReset={() => setValues(data ?? {})}
      />
    </>
  );
}
