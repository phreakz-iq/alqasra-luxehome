import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { Bi } from "@/data/products";
import { afterSave, errorMessage, reorder, sb } from "@/lib/admin";
import type { CategoryRow } from "@/lib/site-data";
import { useAdmin, useAdminQuery } from "@/components/admin/hooks";
import {
  BiField,
  btn,
  btnGhost,
  Empty,
  Field,
  iconBtn,
  inputCls,
  Loading,
  Modal,
  PageTitle,
  SingleImage,
  SortableList,
  Spinner,
  Toggle,
  useConfirm,
} from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/categories")({
  component: CategoriesAdmin,
});

type Edit = { isNew: boolean; row: CategoryRow };

function CategoriesAdmin() {
  const { seeded } = useAdmin();
  const [edit, setEdit] = useState<Edit | null>(null);
  const [confirm, confirmDialog] = useConfirm();
  const { data, loading, error, setData, reload } = useAdminQuery(async () => {
    const [c, p] = await Promise.all([
      sb().from("categories").select("*").order("sort_order"),
      sb().from("products").select("category_id"),
    ]);
    if (c.error) throw c.error;
    const counts: Record<string, number> = {};
    for (const r of p.data ?? [])
      counts[r.category_id as string] = (counts[r.category_id as string] ?? 0) + 1;
    return { rows: c.data as CategoryRow[], counts };
  }, [seeded]);

  const onReorder = async (rows: CategoryRow[]) => {
    if (!data) return;
    const prev = data;
    setData({ ...data, rows });
    try {
      await reorder(
        "categories",
        rows.map((r) => r.id),
      );
      toast.success(L("تم حفظ ترتيب الأقسام"));
    } catch (e) {
      setData(prev);
      toast.error(errorMessage(e));
    }
  };

  const toggle = async (r: CategoryRow) => {
    const { error } = await sb().from("categories").update({ visible: !r.visible }).eq("id", r.id);
    if (error) {
      toast.error(errorMessage(error));
      return;
    }
    afterSave();
    toast.success(r.visible ? L("تم إخفاء القسم") : L("تم إظهار القسم"));
    reload();
  };

  const remove = (r: CategoryRow) =>
    confirm({
      title: L("حذف القسم"),
      text: data?.counts[r.id]
        ? L(
            "لا يمكن حذف «{name}» لأنه يحتوي على {n} منتج. انقل المنتجات أو احذفها أولًا، أو أخفِ القسم بدلًا من حذفه.",
            { name: P(r.name_ar, r.name_en), n: data.counts[r.id] ?? 0 },
          )
        : L("سيتم حذف قسم «{name}». هل أنت متأكد؟", { name: P(r.name_ar, r.name_en) }),
      danger: true,
      action: async () => {
        if (data?.counts[r.id]) return;
        const { error } = await sb().from("categories").delete().eq("id", r.id);
        if (error) throw error;
        afterSave();
        toast.success(L("تم حذف القسم"));
        reload();
      },
    });

  return (
    <>
      <PageTitle eyebrow={L("الكتالوج")} title={L("الأقسام")}>
        <button
          className={btn}
          onClick={() =>
            setEdit({
              isNew: true,
              row: {
                id: "",
                name_en: "",
                name_ar: "",
                image: "",
                subtypes: [],
                sort_order: (data?.rows.length ?? 0) + 1,
                visible: true,
              },
            })
          }
          disabled={!seeded}
        >
          <Plus className="size-4" /> {L("قسم جديد")}
        </button>
      </PageTitle>
      {!seeded ? (
        <Empty>{L("استورد بيانات الموقع الحالية أولًا (الزر في أعلى الصفحة).")}</Empty>
      ) : loading && !data ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : data ? (
        <>
          <p className="mb-3 text-sm text-muted-foreground">
            {L("الترتيب هنا هو ترتيب ظهور الأقسام في الصفحة الرئيسية وصفحة المنتجات.")}
          </p>
          <SortableList
            items={data.rows}
            getKey={(r) => r.id}
            onReorder={onReorder}
            render={(r) => (
              <div className="flex items-center gap-3">
                <img
                  src={r.image}
                  alt=""
                  className={`size-14 shrink-0 bg-secondary object-cover ${r.visible ? "" : "opacity-40"}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg leading-tight">
                    {P(r.name_ar, r.name_en)}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {P(r.name_en, r.name_ar)} · {data.counts[r.id] ?? 0} {L("منتج")}
                    {r.subtypes?.length
                      ? ` · ${r.subtypes.map((s) => P(s.ar, s.en)).join(L("، "))}`
                      : ""}
                    {!r.visible && <span className="ms-2 bg-muted px-1.5 py-0.5">{L("مخفي")}</span>}
                  </p>
                </div>
                <button
                  className={iconBtn}
                  title={r.visible ? L("إخفاء") : L("إظهار")}
                  onClick={() => toggle(r)}
                >
                  {r.visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </button>
                <button
                  className={iconBtn}
                  title={L("تعديل")}
                  onClick={() => setEdit({ isNew: false, row: r })}
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  className={`${iconBtn} hover:text-destructive`}
                  title={L("حذف")}
                  onClick={() => remove(r)}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            )}
          />
        </>
      ) : null}
      {edit && (
        <CategoryModal
          edit={edit}
          onClose={() => setEdit(null)}
          onSaved={() => {
            setEdit(null);
            reload();
          }}
        />
      )}
      {confirmDialog}
    </>
  );
}

function CategoryModal({
  edit,
  onClose,
  onSaved,
}: {
  edit: Edit;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [row, setRow] = useState<CategoryRow>(edit.row);
  const [saving, setSaving] = useState(false);
  const name: Bi = { en: row.name_en, ar: row.name_ar };

  const save = async () => {
    if (!row.name_en.trim() || !row.name_ar.trim()) {
      toast.error(L("اكتب اسم القسم بالإنجليزية والعربية"));
      return;
    }
    if (!/^[a-z0-9-]+$/.test(row.id)) {
      toast.error(L("معرّف القسم: حروف إنجليزية صغيرة وأرقام وشرطات فقط"));
      return;
    }
    if (!row.image) {
      toast.error(L("أضف صورة للقسم"));
      return;
    }
    setSaving(true);
    try {
      const values = { ...row, subtypes: row.subtypes.filter((s) => s.en.trim() || s.ar.trim()) };
      const { error } = edit.isNew
        ? await sb().from("categories").insert(values)
        : await sb().from("categories").update(values).eq("id", edit.row.id);
      if (error) throw error.code === "23505" ? new Error(L("يوجد قسم بنفس المعرّف")) : error;
      afterSave();
      toast.success(edit.isNew ? L("تمت إضافة القسم") : L("تم حفظ القسم"));
      onSaved();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={
        edit.isNew
          ? L("قسم جديد")
          : L("تعديل: {name}", { name: P(edit.row.name_ar, edit.row.name_en) })
      }
      wide
    >
      <div className="space-y-6">
        <BiField
          label={L("اسم القسم")}
          required
          value={name}
          onChange={(v) =>
            setRow((r) => ({
              ...r,
              name_en: v.en,
              name_ar: v.ar,
              id: edit.isNew
                ? v.en
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-+|-+$/g, "")
                : r.id,
            }))
          }
        />
        <Field
          label={L("المعرّف (يظهر في رابط الفلتر)")}
          hint={edit.isNew ? undefined : L("تغيير المعرّف يحدّث المنتجات المرتبطة تلقائيًا.")}
        >
          <input
            dir="ltr"
            value={row.id}
            onChange={(e) => setRow({ ...row, id: e.target.value.toLowerCase() })}
            className={inputCls}
          />
        </Field>
        <Field label={L("صورة القسم")}>
          <SingleImage
            value={row.image}
            onChange={(image) => setRow({ ...row, image })}
            folder="categories"
            aspect="aspect-[3/4]"
          />
        </Field>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{L("الأنواع الفرعية (اختياري)")}</legend>
          <ul className="space-y-2">
            {row.subtypes.map((s, i) => (
              <li key={i} className="flex items-center gap-2">
                <input
                  dir="ltr"
                  placeholder="English"
                  value={s.en}
                  onChange={(e) =>
                    setRow({
                      ...row,
                      subtypes: row.subtypes.map((x, j) =>
                        j === i ? { ...x, en: e.target.value } : x,
                      ),
                    })
                  }
                  className={inputCls}
                />
                <input
                  placeholder={L("العربية")}
                  value={s.ar}
                  onChange={(e) =>
                    setRow({
                      ...row,
                      subtypes: row.subtypes.map((x, j) =>
                        j === i ? { ...x, ar: e.target.value } : x,
                      ),
                    })
                  }
                  className={inputCls}
                />
                <button
                  type="button"
                  className="p-2 text-muted-foreground hover:text-destructive"
                  onClick={() =>
                    setRow({ ...row, subtypes: row.subtypes.filter((_, j) => j !== i) })
                  }
                  aria-label={L("حذف")}
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={`${btnGhost} mt-2`}
            onClick={() => setRow({ ...row, subtypes: [...row.subtypes, { en: "", ar: "" }] })}
          >
            <Plus className="size-4" /> {L("نوع فرعي")}
          </button>
        </fieldset>
        <Toggle
          checked={row.visible}
          onChange={(visible) => setRow({ ...row, visible })}
          label={L("ظاهر على الموقع")}
        />
        <div className="flex justify-end gap-2 border-t border-border pt-5">
          <button className={btnGhost} onClick={onClose}>
            {L("إلغاء")}
          </button>
          <button className={btn} onClick={save} disabled={saving}>
            {saving && <Spinner />} {L("حفظ")}
          </button>
        </div>
      </div>
    </Modal>
  );
}
