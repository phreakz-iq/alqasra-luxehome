import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import type { Bi } from "@/data/products";
import { afterSave, errorMessage, sb } from "@/lib/admin";
import type { CategoryRow, ProductRow } from "@/lib/site-data";
import { useAdminQuery, useUnsavedWarning } from "@/components/admin/hooks";
import {
  BiField,
  btn,
  btnDanger,
  btnGhost,
  card,
  Field,
  ImageList,
  inputCls,
  Loading,
  PageTitle,
  SaveBar,
  Spinner,
  Toggle,
  useConfirm,
} from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/products/$id")({
  validateSearch: z.object({ from: z.string().optional() }),
  component: ProductEditor,
});

type Form = {
  id: string;
  category_id: string;
  name: Bi;
  subtype: Bi;
  material: Bi;
  size: Bi;
  images: string[];
  tags: Bi[];
  is_new: boolean;
  visible: boolean;
};

const empty: Form = {
  id: "",
  category_id: "",
  name: { en: "", ar: "" },
  subtype: { en: "", ar: "" },
  material: { en: "", ar: "" },
  size: { en: "", ar: "" },
  images: [],
  tags: [],
  is_new: true,
  visible: true,
};

const toForm = (r: ProductRow): Form => ({
  id: r.id,
  category_id: r.category_id,
  name: { en: r.name_en, ar: r.name_ar },
  subtype: { en: r.subtype_en ?? "", ar: r.subtype_ar ?? "" },
  material: { en: r.material_en, ar: r.material_ar },
  size: { en: r.size_en, ar: r.size_ar },
  images: r.images ?? [],
  tags: r.tags ?? [],
  is_new: r.is_new,
  visible: r.visible,
});

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

function ProductEditor() {
  const { id } = Route.useParams();
  const { from } = Route.useSearch();
  const isNew = id === "new";
  const navigate = useNavigate();
  const [confirm, confirmDialog] = useConfirm();

  const { data, loading, error, reload } = useAdminQuery(async () => {
    const c = await sb().from("categories").select("*").order("sort_order");
    if (c.error) throw c.error;
    const sourceId = isNew ? from : id;
    let product: ProductRow | null = null;
    if (sourceId) {
      const p = await sb().from("products").select("*").eq("id", sourceId).maybeSingle();
      if (p.error) throw p.error;
      product = p.data as ProductRow | null;
    }
    return { categories: c.data as CategoryRow[], product };
  }, [id, from]);

  const initial = useMemo<Form | null>(() => {
    if (!data) return null;
    if (!isNew) return data.product ? toForm(data.product) : null;
    if (data.product) {
      const f = toForm(data.product);
      return { ...f, id: "", name: { en: `${f.name.en} (copy)`, ar: `${f.name.ar} (نسخة)` } };
    }
    return { ...empty, category_id: data.categories[0]?.id ?? "" };
  }, [data, isNew]);

  const [form, setForm] = useState<Form | null>(null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  useEffect(() => setForm(initial), [initial]);

  const dirty = !!form && !!initial && JSON.stringify(form) !== JSON.stringify(initial);
  useUnsavedWarning(dirty);

  if (loading) return <Loading />;
  if (error) return <p className="text-destructive">{error}</p>;
  if (!data || !form) return <p className="text-muted-foreground">{L("المنتج غير موجود.")}</p>;

  const category = data.categories.find((c) => c.id === form.category_id);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => f && { ...f, [k]: v });

  const save = async () => {
    const slug = form.id.trim();
    if (!form.name.en.trim() || !form.name.ar.trim()) {
      toast.error(L("اكتب اسم المنتج بالإنجليزية والعربية"));
      return;
    }
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      toast.error(L("رابط المنتج يجب أن يحتوي على حروف إنجليزية صغيرة وأرقام وشرطات فقط"));
      return;
    }
    if (!form.category_id) {
      toast.error(L("اختر القسم"));
      return;
    }
    if (!form.images.length) {
      toast.error(L("أضف صورة واحدة على الأقل"));
      return;
    }

    const row = {
      id: slug,
      category_id: form.category_id,
      name_en: form.name.en.trim(),
      name_ar: form.name.ar.trim(),
      subtype_en: form.subtype.en.trim() || null,
      subtype_ar: form.subtype.ar.trim() || null,
      material_en: form.material.en.trim(),
      material_ar: form.material.ar.trim(),
      size_en: form.size.en.trim(),
      size_ar: form.size.ar.trim(),
      images: form.images,
      tags: form.tags.filter((t) => t.en.trim() || t.ar.trim()),
      is_new: form.is_new,
      visible: form.visible,
    };

    setSaving(true);
    try {
      if (isNew) {
        const max = await sb()
          .from("products")
          .select("sort_order")
          .order("sort_order", { ascending: false })
          .limit(1);
        const sort_order = ((max.data?.[0]?.sort_order as number | undefined) ?? 0) + 1;
        const { error } = await sb()
          .from("products")
          .insert({ ...row, sort_order });
        if (error)
          throw error.code === "23505"
            ? new Error(L("يوجد منتج آخر بنفس الرابط، غيّر الرابط"))
            : error;
        toast.success(L("تمت إضافة المنتج"));
      } else {
        const { error } = await sb().from("products").update(row).eq("id", id);
        if (error)
          throw error.code === "23505"
            ? new Error(L("يوجد منتج آخر بنفس الرابط، غيّر الرابط"))
            : error;
        toast.success(L("تم حفظ التعديلات"));
      }
      afterSave();
      if (isNew || slug !== id) {
        setSlugTouched(true);
        navigate({ to: "/admin/products/$id", params: { id: slug }, search: {}, replace: true });
      } else {
        await reload();
      }
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = () =>
    confirm({
      title: L("حذف المنتج"),
      text: L("سيتم حذف «{name}» نهائيًا من الموقع. هل أنت متأكد؟", {
        name: P(form.name.ar, form.name.en),
      }),
      danger: true,
      action: async () => {
        const { error } = await sb().from("products").delete().eq("id", id);
        if (error) throw error;
        afterSave();
        toast.success(L("تم حذف المنتج"));
        navigate({ to: "/admin/products" });
      },
    });

  return (
    <>
      <Link
        to="/admin/products"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" /> {L("كل المنتجات")}
      </Link>
      <PageTitle
        eyebrow={isNew ? L("منتج جديد") : L("تعديل منتج")}
        title={P(form.name.ar, form.name.en) || L("منتج جديد")}
      >
        {!isNew && (
          <>
            <a
              href={`/products/${id}`}
              target="_blank"
              rel="noopener noreferrer"
              className={btnGhost}
            >
              <ExternalLink className="size-4" /> {L("عرض على الموقع")}
            </a>
            <button className={btnDanger} onClick={remove}>
              <Trash2 className="size-4" /> {L("حذف")}
            </button>
          </>
        )}
      </PageTitle>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-8">
          <section className={`${card} space-y-6 p-5 sm:p-6`}>
            <h2 className="text-2xl">{L("المعلومات الأساسية")}</h2>
            <BiField
              label={L("اسم المنتج")}
              required
              value={form.name}
              onChange={(v) => {
                setForm((f) => f && { ...f, name: v, id: slugTouched ? f.id : slugify(v.en) });
              }}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={L("القسم")}>
                <select
                  value={form.category_id}
                  onChange={(e) =>
                    setForm(
                      (f) =>
                        f && { ...f, category_id: e.target.value, subtype: { en: "", ar: "" } },
                    )
                  }
                  className={inputCls}
                >
                  {data.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {P(c.name_ar, c.name_en)} — {P(c.name_en, c.name_ar)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={L("النوع الفرعي")}>
                {category?.subtypes?.length ? (
                  <select
                    value={form.subtype.en}
                    onChange={(e) => {
                      const s = category.subtypes.find((x) => x.en === e.target.value);
                      set("subtype", s ?? { en: "", ar: "" });
                    }}
                    className={inputCls}
                  >
                    <option value="">{L("بدون")}</option>
                    {category.subtypes.map((s) => (
                      <option key={s.en} value={s.en}>
                        {P(s.ar, s.en)} — {P(s.en, s.ar)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="py-2.5 text-sm text-muted-foreground">
                    {L("لا توجد أنواع فرعية لهذا القسم")}
                  </p>
                )}
              </Field>
            </div>
            <BiField
              label={L("الخامة")}
              value={form.material}
              onChange={(v) => set("material", v)}
            />
            <BiField label={L("المقاس")} value={form.size} onChange={(v) => set("size", v)} />
            <Field
              label={L("رابط المنتج (URL)")}
              hint={L("حروف إنجليزية صغيرة وأرقام وشرطات. يظهر في عنوان صفحة المنتج.")}
            >
              <div className="flex items-stretch" dir="ltr">
                <span className="flex items-center border border-e-0 border-input bg-secondary px-3 text-sm text-muted-foreground">
                  /products/
                </span>
                <input
                  value={form.id}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("id", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                  }}
                  className={inputCls}
                />
              </div>
            </Field>
          </section>

          <section className={`${card} space-y-4 p-5 sm:p-6`}>
            <div>
              <h2 className="text-2xl">{L("الصور")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {L("الصورة الأولى هي صورة الغلاف التي تظهر في الكروت. اسحب الصور لتغيير ترتيبها.")}
              </p>
            </div>
            <ImageList value={form.images} onChange={(v) => set("images", v)} folder="products" />
          </section>

          <section className={`${card} space-y-4 p-5 sm:p-6`}>
            <div>
              <h2 className="text-2xl">{L("الكلمات المفتاحية")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {L("تُستخدم في البحث داخل الموقع (بالعربية والإنجليزية).")}
              </p>
            </div>
            <ul className="space-y-2">
              {form.tags.map((t, i) => (
                <li key={i} className="flex items-center gap-2">
                  <input
                    dir="ltr"
                    value={t.en}
                    placeholder="English"
                    onChange={(e) =>
                      set(
                        "tags",
                        form.tags.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)),
                      )
                    }
                    className={inputCls}
                  />
                  <input
                    dir="rtl"
                    value={t.ar}
                    placeholder={L("العربية")}
                    onChange={(e) =>
                      set(
                        "tags",
                        form.tags.map((x, j) => (j === i ? { ...x, ar: e.target.value } : x)),
                      )
                    }
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        "tags",
                        form.tags.filter((_, j) => j !== i),
                      )
                    }
                    className="p-2 text-muted-foreground hover:text-destructive"
                    aria-label={L("حذف")}
                  >
                    <X className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className={btnGhost}
              onClick={() => set("tags", [...form.tags, { en: "", ar: "" }])}
            >
              <Plus className="size-4" /> {L("كلمة مفتاحية")}
            </button>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
          <section className={`${card} space-y-4 p-5`}>
            <h2 className="text-xl">{L("الظهور")}</h2>
            <Toggle
              checked={form.visible}
              onChange={(v) => set("visible", v)}
              label={L("ظاهر على الموقع")}
            />
            <Toggle
              checked={form.is_new}
              onChange={(v) => set("is_new", v)}
              label={L("وصل حديثًا (شارة New)")}
            />
          </section>
          <section className={`${card} p-5`}>
            <h2 className="mb-4 text-xl">{L("معاينة الكارت")}</h2>
            <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
              {form.images[0] && (
                <img src={form.images[0]} alt="" className="size-full object-cover" />
              )}
              {form.is_new && (
                <span className="absolute start-3 top-3 bg-background/90 px-2.5 py-1 text-[0.65rem] tracking-[0.2em] text-foreground">
                  {L("جديد")}
                </span>
              )}
            </div>
            <p className="mt-4 font-display text-xl leading-snug">
              {P(form.name.ar, form.name.en) || L("اسم المنتج")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {P(form.material.ar, form.material.en) || L("الخامة")}
            </p>
          </section>
          <button className={`${btn} w-full`} onClick={save} disabled={saving}>
            {saving && <Spinner />} {isNew ? L("إضافة المنتج") : L("حفظ التعديلات")}
          </button>
        </aside>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={() => setForm(initial)} />
      {confirmDialog}
    </>
  );
}
