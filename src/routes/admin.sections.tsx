import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { afterSave, errorMessage, sb } from "@/lib/admin";
import {
  defaultHomeSections,
  normalizeSections,
  type HomeSection,
  type HomeSectionId,
} from "@/lib/site-data";
import { useAdminQuery } from "@/components/admin/hooks";
import { btnGhost, Loading, PageTitle, SaveBar, SortableList, Toggle } from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/sections")({
  component: SectionsAdmin,
});

const LABELS: Record<HomeSectionId, { name: string; text: string }> = {
  hero: { name: L("الواجهة الرئيسية (Hero)"), text: L("الصورة الكبيرة والعنوان وأزرار البداية") },
  categories: { name: L("تسوّق حسب القسم"), text: L("كروت الأقسام") },
  newArrivals: { name: L("وصل حديثًا"), text: L("أحدث 4 منتجات عليها شارة New") },
  freeVisit: { name: L("الزيارة المجانية"), text: L("قسم الزيارة والقياس والعينات المجانية") },
  gallery: { name: L("معاينة المعرض"), text: L("4 صور من المعرض") },
  reviews: { name: L("آراء العملاء"), text: L("قسم المراجعات") },
  visitUs: { name: L("زورونا"), text: L("العنوان والمواعيد والاتجاهات") },
};

function SectionsAdmin() {
  const [sections, setSections] = useState<HomeSection[]>([]);
  const [saving, setSaving] = useState(false);
  const { data, loading, error, reload } = useAdminQuery(async () => {
    const { data, error } = await sb()
      .from("site_settings")
      .select("value")
      .eq("key", "home_sections")
      .maybeSingle();
    if (error) throw error;
    return Array.isArray(data?.value)
      ? normalizeSections(data.value as HomeSection[])
      : defaultHomeSections();
  });
  useEffect(() => {
    if (data) setSections(data);
  }, [data]);
  const dirty = !!data && JSON.stringify(data) !== JSON.stringify(sections);

  const save = async () => {
    setSaving(true);
    try {
      const { error } = await sb()
        .from("site_settings")
        .upsert({ key: "home_sections", value: sections });
      if (error) throw error;
      afterSave();
      toast.success(L("تم حفظ ترتيب الصفحة الرئيسية"));
      await reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle eyebrow={L("المحتوى")} title={L("ترتيب الصفحة الرئيسية")}>
        <button className={btnGhost} onClick={() => setSections(defaultHomeSections())}>
          {L("الترتيب الأصلي")}
        </button>
      </PageTitle>
      <p className="-mt-4 mb-6 max-w-2xl text-sm text-muted-foreground">
        {L("رتّب أقسام الصفحة الرئيسية بالسحب أو بالأسهم، وأخفِ أي قسم لا تريده أن يظهر مؤقتًا.")}
      </p>
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : (
        <SortableList
          items={sections}
          getKey={(s) => s.id}
          onReorder={setSections}
          render={(s) => (
            <div className="flex items-center justify-between gap-3 py-1">
              <div className={s.visible ? "" : "opacity-50"}>
                <p className="font-display text-lg leading-tight">{LABELS[s.id].name}</p>
                <p className="text-xs text-muted-foreground">{LABELS[s.id].text}</p>
              </div>
              <Toggle
                checked={s.visible}
                onChange={(v) =>
                  setSections((all) => all.map((x) => (x.id === s.id ? { ...x, visible: v } : x)))
                }
                label={s.visible ? L("ظاهر") : L("مخفي")}
              />
            </div>
          )}
        />
      )}
      <SaveBar
        dirty={dirty}
        saving={saving}
        onSave={save}
        onReset={() => data && setSections(data)}
      />
    </>
  );
}
