import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { afterSave, errorMessage, reorder, sb } from "@/lib/admin";
import type { CategoryRow, ProductRow } from "@/lib/site-data";
import { useAdmin, useAdminQuery } from "@/components/admin/hooks";
import {
  Empty,
  iconBtn,
  inputCls,
  Loading,
  PageTitle,
  SortableList,
  useConfirm,
} from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/products/")({
  component: ProductsAdmin,
});

function ProductsAdmin() {
  const { seeded } = useAdmin();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [confirm, confirmDialog] = useConfirm();

  const { data, loading, error, setData, reload } = useAdminQuery(async () => {
    const [p, c] = await Promise.all([
      sb().from("products").select("*").order("sort_order").order("id"),
      sb().from("categories").select("*").order("sort_order"),
    ]);
    if (p.error) throw p.error;
    if (c.error) throw c.error;
    return { products: p.data as ProductRow[], categories: c.data as CategoryRow[] };
  }, [seeded]);

  const catName = (id: string) => {
    const c = data?.categories.find((x) => x.id === id);
    return c ? P(c.name_ar, c.name_en) : id;
  };

  const filtered = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    return data.products.filter(
      (p) =>
        (!cat || p.category_id === cat) &&
        (!term || [p.name_en, p.name_ar, p.id].some((s) => s.toLowerCase().includes(term))),
    );
  }, [data, q, cat]);

  const patch = async (id: string, values: Partial<ProductRow>, msg: string) => {
    const prev = data;
    setData(
      (d) =>
        d && { ...d, products: d.products.map((p) => (p.id === id ? { ...p, ...values } : p)) },
    );
    const { error } = await sb().from("products").update(values).eq("id", id);
    if (error) {
      setData(prev);
      {
        toast.error(errorMessage(error));
        return;
      }
    }
    afterSave();
    toast.success(msg);
  };

  const onReorder = async (subset: ProductRow[]) => {
    if (!data) return;
    // Put the reordered subset back into the same slots of the full list.
    const ids = new Set(subset.map((p) => p.id));
    const slots = data.products.map((p, i) => (ids.has(p.id) ? i : -1)).filter((i) => i >= 0);
    const next = [...data.products];
    slots.forEach((slot, k) => (next[slot] = subset[k]!));
    const prev = data;
    setData({ ...data, products: next.map((p, i) => ({ ...p, sort_order: i + 1 })) });
    try {
      await reorder(
        "products",
        next.map((p) => p.id),
      );
      toast.success(L("تم حفظ الترتيب"));
    } catch (e) {
      setData(prev);
      toast.error(errorMessage(e));
    }
  };

  const remove = (p: ProductRow) =>
    confirm({
      title: L("حذف المنتج"),
      text: L("سيتم حذف «{name}» نهائيًا من الموقع. هل أنت متأكد؟", {
        name: P(p.name_ar, p.name_en),
      }),
      danger: true,
      action: async () => {
        const { error } = await sb().from("products").delete().eq("id", p.id);
        if (error) throw error;
        afterSave();
        toast.success(L("تم حذف المنتج"));
        reload();
      },
    });

  return (
    <>
      <PageTitle eyebrow={L("الكتالوج")} title={L("المنتجات")}>
        <Link
          to="/admin/products/$id"
          params={{ id: "new" }}
          className="inline-flex items-center gap-2 bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" /> {L("إضافة منتج")}
        </Link>
      </PageTitle>

      {!seeded ? (
        <Empty>
          {L("استورد بيانات الموقع الحالية أولًا (الزر في أعلى الصفحة) لتبدأ إدارة المنتجات.")}
        </Empty>
      ) : loading && !data ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : data ? (
        <>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={L("ابحث بالاسم…")}
                className={`${inputCls} ps-10`}
              />
            </div>
            <select
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              className={`${inputCls} sm:w-56`}
            >
              <option value="">{L("كل الأقسام")}</option>
              {data.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {P(c.name_ar, c.name_en)}
                </option>
              ))}
            </select>
          </div>
          <p className="mb-3 text-sm text-muted-foreground">
            {filtered.length}{" "}
            {L("منتج · اسحب الصفوف أو استخدم الأسهم لتغيير ترتيب ظهورها على الموقع")}
            {q && L(" (الترتيب يُحفظ داخل نتائج البحث فقط)")}
          </p>

          {filtered.length === 0 ? (
            <Empty>{L("لا توجد منتجات مطابقة.")}</Empty>
          ) : (
            <SortableList
              items={filtered}
              getKey={(p) => p.id}
              onReorder={onReorder}
              render={(p) => (
                <div className="flex items-center gap-3">
                  <img
                    src={p.images[0]}
                    alt=""
                    className={`size-14 shrink-0 bg-secondary object-cover ${p.visible ? "" : "opacity-40"}`}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate font-display text-lg leading-tight ${p.visible ? "" : "text-muted-foreground line-through"}`}
                    >
                      {P(p.name_ar, p.name_en)}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {P(p.name_en, p.name_ar)} · {catName(p.category_id)}
                      {p.is_new && (
                        <span className="ms-2 bg-accent/15 px-1.5 py-0.5 text-primary">
                          {L("جديد")}
                        </span>
                      )}
                      {!p.visible && (
                        <span className="ms-2 bg-muted px-1.5 py-0.5">{L("مخفي")}</span>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <button
                      className={`${iconBtn} hidden sm:inline-flex ${p.is_new ? "text-accent" : ""}`}
                      title={p.is_new ? L("إزالة من وصل حديثًا") : L("إضافة إلى وصل حديثًا")}
                      onClick={() =>
                        patch(
                          p.id,
                          { is_new: !p.is_new },
                          p.is_new ? L("أزيل من وصل حديثًا") : L("أضيف إلى وصل حديثًا"),
                        )
                      }
                    >
                      <span className="text-[0.65rem] font-medium">NEW</span>
                    </button>
                    <button
                      className={iconBtn}
                      title={p.visible ? L("إخفاء من الموقع") : L("إظهار على الموقع")}
                      onClick={() =>
                        patch(
                          p.id,
                          { visible: !p.visible },
                          p.visible ? L("تم إخفاء المنتج") : L("تم إظهار المنتج"),
                        )
                      }
                    >
                      {p.visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                    </button>
                    <Link
                      to="/admin/products/$id"
                      params={{ id: "new" }}
                      search={{ from: p.id }}
                      className={`${iconBtn} hidden sm:inline-flex`}
                      title={L("نسخ كمنتج جديد")}
                    >
                      <Copy className="size-4" />
                    </Link>
                    <Link
                      to="/admin/products/$id"
                      params={{ id: p.id }}
                      className={iconBtn}
                      title={L("تعديل")}
                    >
                      <Pencil className="size-4" />
                    </Link>
                    <button
                      className={`${iconBtn} hover:text-destructive`}
                      title={L("حذف")}
                      onClick={() => remove(p)}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              )}
            />
          )}
        </>
      ) : null}
      {confirmDialog}
    </>
  );
}
