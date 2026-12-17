import { createFileRoute, Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { afterSave, errorMessage, sb } from "@/lib/admin";
import { SITE_IMAGE_SLOTS, type SiteImageKey } from "@/lib/site-data";
import { useAdminQuery } from "@/components/admin/hooks";
import { btnGhost, card, Loading, PageTitle, SingleImage } from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/images")({
  component: SiteImagesAdmin,
});

const GROUPS: { title: string; keys: SiteImageKey[] }[] = [
  { title: L("الصفحة الرئيسية"), keys: ["home.hero", "home.freeVisit"] },
  {
    title: L("الصفحة الرئيسية — معاينة المعرض"),
    keys: ["home.gallery1", "home.gallery2", "home.gallery3", "home.gallery4"],
  },
  { title: L("صفحة من نحن"), keys: ["about.main"] },
];

function SiteImagesAdmin() {
  const { data, loading, error, setData } = useAdminQuery(async () => {
    const { data, error } = await sb().from("site_images").select("key,url");
    if (error) throw error;
    return Object.fromEntries((data ?? []).map((r) => [r.key, r.url])) as Partial<
      Record<SiteImageKey, string>
    >;
  });

  const save = async (key: SiteImageKey, url: string) => {
    const { error } = await sb().from("site_images").upsert({ key, url });
    if (error) {
      toast.error(errorMessage(error));
      return;
    }
    setData((d) => ({ ...d, [key]: url }));
    afterSave();
    toast.success(L("تم تحديث الصورة على الموقع"));
  };

  const reset = async (key: SiteImageKey) => {
    const { error } = await sb().from("site_images").delete().eq("key", key);
    if (error) {
      toast.error(errorMessage(error));
      return;
    }
    setData((d) => {
      const n = { ...d };
      delete n[key];
      return n;
    });
    afterSave();
    toast.success(L("تمت استعادة الصورة الأصلية"));
  };

  return (
    <>
      <PageTitle eyebrow={L("الوسائط")} title={L("صور الموقع")} />
      <p className="-mt-4 mb-8 max-w-2xl text-sm text-muted-foreground">
        {L("استبدل أي صورة في صفحات الموقع برفع صورة جديدة أو بوضع رابط. صور المنتجات تُدار من")}{" "}
        <Link to="/admin/products" className="text-accent underline underline-offset-4">
          {L("المنتجات")}
        </Link>
        {L("، وصور الأقسام من")}{" "}
        <Link to="/admin/categories" className="text-accent underline underline-offset-4">
          {L("الأقسام")}
        </Link>
        {L("، وصور الألبومات من")}{" "}
        <Link to="/admin/gallery" className="text-accent underline underline-offset-4">
          {L("المعرض")}
        </Link>
        .
      </p>
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : (
        <div className="space-y-10">
          {GROUPS.map((g) => (
            <section key={g.title}>
              <h2 className="mb-4 text-2xl">{g.title}</h2>
              <div className="space-y-4">
                {g.keys.map((key) => {
                  const custom = data?.[key];
                  return (
                    <div key={key} className={`${card} p-5`}>
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <p className="font-medium">{L(SITE_IMAGE_SLOTS[key].label)}</p>
                        {custom ? (
                          <button
                            className={`${btnGhost} px-3 py-1.5 text-xs`}
                            onClick={() => reset(key)}
                          >
                            <RotateCcw className="size-3.5" /> {L("استعادة الأصلية")}
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {L("الصورة الأصلية")}
                          </span>
                        )}
                      </div>
                      <SingleImage
                        value={custom ?? SITE_IMAGE_SLOTS[key].src}
                        onChange={(url) => save(key, url)}
                        folder="site"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
