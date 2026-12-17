import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { afterSave, errorMessage, reorder, sb } from "@/lib/admin";
import type { AlbumRow } from "@/lib/site-data";
import { useAdmin, useAdminQuery } from "@/components/admin/hooks";
import {
  BiField,
  btn,
  btnGhost,
  Empty,
  Field,
  iconBtn,
  ImageList,
  inputCls,
  Loading,
  Modal,
  PageTitle,
  SortableList,
  Spinner,
  Toggle,
  useConfirm,
} from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/gallery")({
  component: GalleryAdmin,
});

function GalleryAdmin() {
  const { seeded } = useAdmin();
  const [edit, setEdit] = useState<{ isNew: boolean; row: AlbumRow } | null>(null);
  const [confirm, confirmDialog] = useConfirm();
  const { data, loading, error, setData, reload } = useAdminQuery(async () => {
    const { data, error } = await sb().from("gallery_albums").select("*").order("sort_order");
    if (error) throw error;
    return data as AlbumRow[];
  }, [seeded]);

  const onReorder = async (rows: AlbumRow[]) => {
    const prev = data;
    setData(rows);
    try {
      await reorder(
        "gallery_albums",
        rows.map((r) => r.id),
      );
      toast.success(L("تم حفظ ترتيب الألبومات"));
    } catch (e) {
      setData(prev);
      toast.error(errorMessage(e));
    }
  };

  const toggle = async (r: AlbumRow) => {
    const { error } = await sb()
      .from("gallery_albums")
      .update({ visible: !r.visible })
      .eq("id", r.id);
    if (error) {
      toast.error(errorMessage(error));
      return;
    }
    afterSave();
    reload();
  };

  const remove = (r: AlbumRow) =>
    confirm({
      title: L("حذف الألبوم"),
      text: L("سيتم حذف ألبوم «{name}» من المعرض (الصور المرفوعة تبقى في مكتبة الصور).", {
        name: P(r.name_ar, r.name_en),
      }),
      danger: true,
      action: async () => {
        const { error } = await sb().from("gallery_albums").delete().eq("id", r.id);
        if (error) throw error;
        afterSave();
        toast.success(L("تم حذف الألبوم"));
        reload();
      },
    });

  return (
    <>
      <PageTitle eyebrow={L("الوسائط")} title={L("المعرض")}>
        <button
          className={btn}
          disabled={!seeded}
          onClick={() =>
            setEdit({
              isNew: true,
              row: {
                id: "",
                name_en: "",
                name_ar: "",
                images: [],
                sort_order: (data?.length ?? 0) + 1,
                visible: true,
              },
            })
          }
        >
          <Plus className="size-4" /> {L("ألبوم جديد")}
        </button>
      </PageTitle>
      {!seeded ? (
        <Empty>{L("استورد بيانات الموقع الحالية أولًا (الزر في أعلى الصفحة).")}</Empty>
      ) : loading && !data ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : data ? (
        <SortableList
          items={data}
          getKey={(r) => r.id}
          onReorder={onReorder}
          render={(r) => (
            <div className="flex items-center gap-3">
              <img
                src={r.images[0]}
                alt=""
                className={`size-14 shrink-0 bg-secondary object-cover ${r.visible ? "" : "opacity-40"}`}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg leading-tight">
                  {P(r.name_ar, r.name_en)}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {P(r.name_en, r.name_ar)} · {r.images.length} {L("صورة")}{" "}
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
      ) : null}
      {edit && (
        <AlbumModal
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

function AlbumModal({
  edit,
  onClose,
  onSaved,
}: {
  edit: { isNew: boolean; row: AlbumRow };
  onClose: () => void;
  onSaved: () => void;
}) {
  const [row, setRow] = useState<AlbumRow>(edit.row);
  const [saving, setSaving] = useState(false);
  useEffect(() => setRow(edit.row), [edit.row]);

  const save = async () => {
    if (!row.name_en.trim() || !row.name_ar.trim()) {
      toast.error(L("اكتب اسم الألبوم بالإنجليزية والعربية"));
      return;
    }
    if (!/^[a-z0-9-]+$/.test(row.id)) {
      toast.error(L("المعرّف: حروف إنجليزية صغيرة وأرقام وشرطات فقط"));
      return;
    }
    if (!row.images.length) {
      toast.error(L("أضف صورة واحدة على الأقل"));
      return;
    }
    setSaving(true);
    try {
      const { error } = edit.isNew
        ? await sb().from("gallery_albums").insert(row)
        : await sb().from("gallery_albums").update(row).eq("id", edit.row.id);
      if (error) throw error.code === "23505" ? new Error(L("يوجد ألبوم بنفس المعرّف")) : error;
      afterSave();
      toast.success(L("تم حفظ الألبوم"));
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
          ? L("ألبوم جديد")
          : L("تعديل: {name}", { name: P(edit.row.name_ar, edit.row.name_en) })
      }
      wide
    >
      <div className="space-y-6">
        <BiField
          label={L("اسم الألبوم")}
          required
          value={{ en: row.name_en, ar: row.name_ar }}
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
        {edit.isNew && (
          <Field label={L("المعرّف")}>
            <input
              dir="ltr"
              value={row.id}
              onChange={(e) => setRow({ ...row, id: e.target.value.toLowerCase() })}
              className={inputCls}
            />
          </Field>
        )}
        <fieldset>
          <legend className="mb-2 text-sm font-medium">
            {L("الصور (الأولى هي غلاف الألبوم)")}
          </legend>
          <ImageList
            value={row.images}
            onChange={(images) => setRow({ ...row, images })}
            folder="gallery"
          />
        </fieldset>
        <Toggle
          checked={row.visible}
          onChange={(visible) => setRow({ ...row, visible })}
          label={L("ظاهر في المعرض")}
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
