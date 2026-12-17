import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileText, Images, Package, Plus } from "lucide-react";
import { sb } from "@/lib/admin";
import { useAdminQuery } from "@/components/admin/hooks";
import { card, Loading, PageTitle } from "@/components/admin/ui";
import { ActivityRow, type ActivityEntry } from "@/components/admin/activity";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const { data, loading, error } = useAdminQuery(async () => {
    const client = sb();
    const [products, visible, isNew, categories, albums, content, log] = await Promise.all([
      client.from("products").select("id", { count: "exact", head: true }),
      client.from("products").select("id", { count: "exact", head: true }).eq("visible", true),
      client.from("products").select("id", { count: "exact", head: true }).eq("is_new", true),
      client.from("categories").select("id", { count: "exact", head: true }),
      client.from("gallery_albums").select("images"),
      client.from("site_content").select("key", { count: "exact", head: true }),
      client.from("activity_log").select("*").order("created_at", { ascending: false }).limit(8),
    ]);
    const err = products.error || log.error;
    if (err) throw err;
    return {
      products: products.count ?? 0,
      visible: visible.count ?? 0,
      isNew: isNew.count ?? 0,
      categories: categories.count ?? 0,
      photos: (albums.data ?? []).reduce((n, a) => n + ((a.images as string[]) ?? []).length, 0),
      texts: content.count ?? 0,
      log: (log.data ?? []) as ActivityEntry[],
    };
  });

  return (
    <>
      <PageTitle eyebrow={L("نظرة عامة")} title={L("لوحة المعلومات")}>
        <Link
          to="/admin/products/$id"
          params={{ id: "new" }}
          className="inline-flex items-center gap-2 bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" /> {L("منتج جديد")}
        </Link>
      </PageTitle>

      {loading ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label={L("إجمالي المنتجات")} value={data.products} />
            <Stat label={L("منتجات ظاهرة")} value={data.visible} />
            <Stat label={L("وصل حديثًا")} value={data.isNew} />
            <Stat label={L("الأقسام")} value={data.categories} />
            <Stat label={L("صور المعرض")} value={data.photos} />
            <Stat label={L("نصوص معدّلة")} value={data.texts} />
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <section className={card}>
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="text-2xl">{L("آخر التعديلات")}</h2>
                <Link
                  to="/admin/activity"
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-accent"
                >
                  {L("السجل الكامل")} <ArrowLeft className="size-4 ltr:rotate-180" />
                </Link>
              </div>
              {data.log.length ? (
                <ul className="divide-y divide-border">
                  {data.log.map((e) => (
                    <ActivityRow key={e.id} entry={e} compact />
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                  {L("لا توجد تعديلات بعد.")}
                </p>
              )}
            </section>

            <section className={`${card} p-5`}>
              <h2 className="text-2xl">{L("اختصارات")}</h2>
              <div className="mt-4 grid gap-2">
                <Quick to="/admin/products" icon={Package} label={L("إدارة المنتجات وترتيبها")} />
                <Quick to="/admin/images" icon={Images} label={L("تغيير صور الموقع")} />
                <Quick to="/admin/content" icon={FileText} label={L("تعديل نصوص الموقع")} />
              </div>
            </section>
          </div>
        </>
      ) : null}
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className={`${card} p-5`}>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-4xl text-foreground">{value}</p>
    </div>
  );
}

function Quick({
  to,
  icon: Icon,
  label,
}: {
  to: "/admin/products" | "/admin/images" | "/admin/content";
  icon: typeof Package;
  label: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 border border-border px-4 py-3 text-sm transition-colors hover:border-accent hover:text-accent"
    >
      <Icon className="size-4 text-accent" /> {label}
    </Link>
  );
}
