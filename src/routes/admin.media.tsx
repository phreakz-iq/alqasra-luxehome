import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteMedia, listMedia, type MediaFolder } from "@/lib/admin";
import { useAdminQuery } from "@/components/admin/hooks";
import {
  card,
  Empty,
  formatDate,
  iconBtn,
  ImagePicker,
  inputCls,
  Loading,
  PageTitle,
  useConfirm,
} from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/media")({
  component: MediaAdmin,
});

const FOLDERS: Record<MediaFolder, string> = {
  products: L("المنتجات"),
  site: L("صور الموقع"),
  gallery: L("المعرض"),
  categories: L("الأقسام"),
};

function MediaAdmin() {
  const [folder, setFolder] = useState<MediaFolder | "">("");
  const [uploadTo, setUploadTo] = useState<MediaFolder>("site");
  const [copied, setCopied] = useState("");
  const [confirm, confirmDialog] = useConfirm();
  const { data, loading, error, reload } = useAdminQuery(listMedia);

  const files = useMemo(
    () => (data ?? []).filter((f) => !folder || f.path.startsWith(`${folder}/`)),
    [data, folder],
  );

  const copy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    toast.success(L("تم نسخ رابط الصورة"));
    setTimeout(() => setCopied(""), 1500);
  };

  return (
    <>
      <PageTitle eyebrow={L("الوسائط")} title={L("مكتبة الصور")} />
      <section className={`${card} mb-8 p-5`}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="text-xl">{L("رفع صور جديدة إلى")}</h2>
          <select
            value={uploadTo}
            onChange={(e) => setUploadTo(e.target.value as MediaFolder)}
            className={`${inputCls} w-auto`}
          >
            {Object.entries(FOLDERS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <ImagePicker folder={uploadTo} onPick={() => reload()} compact />
        <p className="mt-2 text-xs text-muted-foreground">
          {L("بعد الرفع انسخ رابط الصورة واستخدمه في أي مكان بالموقع.")}
        </p>
      </section>

      <div className="mb-4 flex flex-wrap gap-2">
        {(["", ...Object.keys(FOLDERS)] as const).map((k) => (
          <button
            key={k || "all"}
            onClick={() => setFolder(k as MediaFolder | "")}
            className={`border px-4 py-1.5 text-sm transition-colors ${folder === k ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-accent hover:text-accent"}`}
          >
            {k ? FOLDERS[k as MediaFolder] : L("الكل")}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : files.length === 0 ? (
        <Empty>
          {L("لا توجد صور مرفوعة بعد. صور الموقع الأصلية محفوظة مع الموقع نفسه ولا تظهر هنا.")}
        </Empty>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {files.map((f) => (
            <li key={f.path} className={card}>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block aspect-square overflow-hidden bg-secondary"
              >
                <img src={f.url} alt="" loading="lazy" className="size-full object-cover" />
              </a>
              <div className="flex items-center gap-1 p-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs" dir="ltr" title={f.path}>
                    {f.name}
                  </p>
                  <p className="text-[0.7rem] text-muted-foreground">
                    {(f.size / 1024).toFixed(0)} KB · {f.created_at ? formatDate(f.created_at) : ""}
                  </p>
                </div>
                <button className={iconBtn} onClick={() => copy(f.url)} title={L("نسخ الرابط")}>
                  {copied === f.url ? (
                    <Check className="size-4 text-accent" />
                  ) : (
                    <Copy className="size-4" />
                  )}
                </button>
                <button
                  className={`${iconBtn} hover:text-destructive`}
                  title={L("حذف")}
                  onClick={() =>
                    confirm({
                      title: L("حذف الصورة"),
                      text: L(
                        "سيتم حذف الصورة نهائيًا من التخزين. إذا كانت مستخدمة في منتج أو صفحة فلن تظهر هناك بعد الآن.",
                      ),
                      danger: true,
                      action: async () => {
                        await deleteMedia(f.path);
                        toast.success(L("تم حذف الصورة"));
                        reload();
                      },
                    })
                  }
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {confirmDialog}
    </>
  );
}
