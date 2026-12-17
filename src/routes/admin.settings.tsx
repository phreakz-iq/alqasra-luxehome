import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { CONTACT } from "@/config";
import { afterSave, errorMessage, sb } from "@/lib/admin";
import type { Contact } from "@/lib/site-data";
import { useAdminQuery, useUnsavedWarning } from "@/components/admin/hooks";
import { card, Field, inputCls, Loading, PageTitle, SaveBar } from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/settings")({
  component: SettingsAdmin,
});

const FIELDS: { key: keyof Contact; label: string; hint?: string }[] = [
  {
    key: "whatsapp",
    label: L("رقم واتساب (للروابط)"),
    hint: L("أرقام فقط بالصيغة الدولية بدون + أو مسافات، مثال: 971556099314"),
  },
  {
    key: "whatsappDisplay",
    label: L("رقم واتساب (كما يظهر للزوار)"),
    hint: L("مثال: +971 55 609 9314"),
  },
  { key: "email", label: L("البريد الإلكتروني") },
  { key: "instagram", label: L("حساب إنستجرام"), hint: L("بدون @") },
  { key: "mapLink", label: L("رابط الاتجاهات على خرائط Google") },
  {
    key: "mapEmbed",
    label: L("رابط الخريطة المضمّنة"),
    hint: L("يظهر في صفحة تواصل معنا. يجب أن يحتوي على output=embed"),
  },
];

function SettingsAdmin() {
  const [form, setForm] = useState<Contact>(CONTACT);
  const [saving, setSaving] = useState(false);
  const { data, loading, error, reload } = useAdminQuery(async () => {
    const { data, error } = await sb()
      .from("site_settings")
      .select("value")
      .eq("key", "contact")
      .maybeSingle();
    if (error) throw error;
    return { ...CONTACT, ...((data?.value as Partial<Contact>) ?? {}) };
  });
  useEffect(() => {
    if (data) setForm(data);
  }, [data]);
  const dirty = !!data && JSON.stringify(data) !== JSON.stringify(form);
  useUnsavedWarning(dirty);

  const save = async () => {
    if (!/^\d{8,15}$/.test(form.whatsapp)) {
      toast.error(L("رقم واتساب للروابط يجب أن يكون أرقامًا فقط (8–15 رقم)"));
      return;
    }
    setSaving(true);
    try {
      const value = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, String(v).trim()]));
      const { error } = await sb().from("site_settings").upsert({ key: "contact", value });
      if (error) throw error;
      afterSave();
      toast.success(L("تم حفظ بيانات التواصل"));
      await reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle eyebrow={L("الإعدادات")} title={L("بيانات التواصل")} />
      <p className="-mt-4 mb-6 max-w-2xl text-sm text-muted-foreground">
        {L(
          "تُستخدم في زر واتساب العائم، وأزرار «اسأل على واتساب»، والفوتر، وصفحة تواصل معنا. العنوان",
        )}
        {L("ومواعيد العمل تُعدّل من «نصوص الموقع».")}
      </p>
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : (
        <section className={`${card} grid gap-5 p-5 sm:p-6 md:grid-cols-2`}>
          {FIELDS.map((f) => (
            <div key={f.key} className={f.key.startsWith("map") ? "md:col-span-2" : ""}>
              <Field label={f.label} hint={f.hint}>
                <input
                  dir="ltr"
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
          ))}
        </section>
      )}
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={() => data && setForm(data)} />
    </>
  );
}
