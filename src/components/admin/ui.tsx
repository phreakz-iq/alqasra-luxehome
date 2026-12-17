/**
 * Admin UI building blocks, styled with the site's own tokens (colours,
 * Cormorant/El Messiri headings, Jost/Tajawal body, square corners).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  ImagePlus,
  Link2,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { errorMessage, uploadImage, type MediaFolder } from "@/lib/admin";
import type { Bi } from "@/data/products";
import { getAdminLang, L } from "@/components/admin/i18n";

export const inputCls =
  "w-full border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-hidden transition-colors placeholder:text-muted-foreground/60 focus:border-accent";
export const btn =
  "inline-flex items-center justify-center gap-2 bg-primary px-5 py-2.5 text-sm tracking-wide text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 border border-foreground/30 px-5 py-2.5 text-sm tracking-wide text-foreground transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-50";
export const btnDanger =
  "inline-flex items-center justify-center gap-2 border border-destructive/40 px-4 py-2.5 text-sm text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:pointer-events-none disabled:opacity-50";
export const iconBtn =
  "inline-flex size-9 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-30";
export const card = "border border-border bg-card";

export function PageTitle({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string | undefined;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

/** English + Arabic text pair. */
export function BiField({
  label,
  value,
  onChange,
  multiline,
  required,
}: {
  label: string;
  value: Bi;
  onChange: (v: Bi) => void;
  multiline?: boolean;
  required?: boolean;
}) {
  const El = multiline ? "textarea" : "input";
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-foreground">
        {label} {required && <span className="text-accent">*</span>}
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="relative">
          <El
            dir="ltr"
            lang="en"
            value={value.en}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            placeholder="English"
            rows={multiline ? 3 : undefined}
            className={`${inputCls} pe-10`}
          />
          <span className="pointer-events-none absolute end-2.5 top-2.5 text-[0.6rem] tracking-widest text-muted-foreground">
            EN
          </span>
        </div>
        <div className="relative">
          <El
            dir="rtl"
            lang="ar"
            value={value.ar}
            onChange={(e) => onChange({ ...value, ar: e.target.value })}
            placeholder={L("العربية")}
            rows={multiline ? 3 : undefined}
            className={`${inputCls} pe-10`}
          />
          <span className="pointer-events-none absolute end-2.5 top-2.5 text-[0.6rem] tracking-widest text-muted-foreground">
            AR
          </span>
        </div>
      </div>
    </fieldset>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-sm"
    >
      <span className={`relative h-5 w-9 transition-colors ${checked ? "bg-primary" : "bg-input"}`}>
        <span
          className={`absolute top-0.5 size-4 bg-background transition-all ${checked ? "start-[1.125rem]" : "start-0.5"}`}
        />
      </span>
      {label}
    </button>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return <Loader2 className={`${className} animate-spin`} />;
}

export function Loading() {
  return (
    <div className="flex items-center justify-center gap-3 py-24 text-muted-foreground">
      <Spinner className="size-5" /> {L("جاري التحميل…")}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="border border-dashed border-border px-6 py-16 text-center text-muted-foreground">
      {children}
    </div>
  );
}

/* ----------------------------- Dialogs ----------------------------- */

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-overlay/60 p-0 sm:items-center sm:p-6"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={`max-h-[92vh] w-full overflow-y-auto bg-background shadow-2xl ${wide ? "sm:max-w-3xl" : "sm:max-w-lg"}`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-6 py-4">
          <h2 className="text-2xl">{title}</h2>
          <button onClick={onClose} className={iconBtn} aria-label={L("إغلاق")}>
            <X className="size-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

type ConfirmState = {
  title: string;
  text: string;
  action: () => Promise<void> | void;
  danger?: boolean;
} | null;

/** A promise-free confirm dialog: const [confirm, dialog] = useConfirm(). */
export function useConfirm() {
  const [state, setState] = useState<ConfirmState>(null);
  const [busy, setBusy] = useState(false);
  const dialog = (
    <Modal open={!!state} onClose={() => !busy && setState(null)} title={state?.title ?? ""}>
      <p className="text-muted-foreground">{state?.text}</p>
      <div className="mt-8 flex justify-end gap-2">
        <button className={btnGhost} onClick={() => setState(null)} disabled={busy}>
          {L("إلغاء")}
        </button>
        <button
          className={state?.danger ? btnDanger : btn}
          disabled={busy}
          onClick={async () => {
            if (!state) return;
            setBusy(true);
            try {
              await state.action();
              setState(null);
            } catch (e) {
              toast.error(errorMessage(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy && <Spinner />} {L("تأكيد")}
        </button>
      </div>
    </Modal>
  );
  return [setState, dialog] as const;
}

/* ----------------------------- Images ----------------------------- */

/** Pick an image: upload from the device or paste a URL. Calls onPick with the final URL. */
export function ImagePicker({
  folder,
  onPick,
  compact,
}: {
  folder: MediaFolder;
  onPick: (url: string) => void;
  compact?: boolean;
}) {
  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) onPick(await uploadImage(f, folder));
      toast.success(
        files.length > 1 ? L("تم رفع {n} صور", { n: files.length }) : L("تم رفع الصورة"),
      );
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const addUrl = () => {
    const v = url.trim();
    if (!/^(https?:\/\/|\/)/.test(v)) {
      toast.error(L("أدخل رابطًا يبدأ بـ https:// أو /"));
      return;
    }
    onPick(v);
    setUrl("");
  };

  return (
    <div>
      <div className="mb-3 inline-flex border border-border text-sm" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "upload"}
          onClick={() => setMode("upload")}
          className={`inline-flex items-center gap-2 px-4 py-2 transition-colors ${mode === "upload" ? "bg-primary text-primary-foreground" : "hover:text-accent"}`}
        >
          <Upload className="size-4" /> {L("رفع من الجهاز")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "url"}
          onClick={() => setMode("url")}
          className={`inline-flex items-center gap-2 px-4 py-2 transition-colors ${mode === "url" ? "bg-primary text-primary-foreground" : "hover:text-accent"}`}
        >
          <Link2 className="size-4" /> {L("رابط صورة")}
        </button>
      </div>
      {mode === "upload" ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed px-4 text-center text-sm transition-colors ${compact ? "py-6" : "py-10"} ${drag ? "border-accent bg-secondary" : "border-input hover:border-accent"}`}
        >
          {busy ? (
            <Spinner className="size-6 text-accent" />
          ) : (
            <ImagePlus className="size-6 text-accent" />
          )}
          <span>{busy ? L("جاري الرفع…") : L("اسحب الصور هنا أو اضغط للاختيار")}</span>
          <span className="text-xs text-muted-foreground">
            {L("JPG · PNG · WEBP — حتى 10 ميجابايت")}
          </span>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            dir="ltr"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrl())}
            placeholder="https://…"
            className={inputCls}
          />
          <button type="button" onClick={addUrl} className={btn}>
            {L("إضافة")}
          </button>
        </div>
      )}
    </div>
  );
}

/** One image slot with preview and a replace control. */
export function SingleImage({
  value,
  onChange,
  folder,
  aspect = "aspect-[4/3]",
}: {
  value: string;
  onChange: (url: string) => void;
  folder: MediaFolder;
  aspect?: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,14rem)_1fr]">
      <div className={`${aspect} overflow-hidden bg-secondary`}>
        {value ? <img src={value} alt="" className="size-full object-cover" /> : null}
      </div>
      <div className="min-w-0">
        <ImagePicker folder={folder} onPick={onChange} compact />
        <p className="mt-2 truncate text-xs text-muted-foreground" dir="ltr" title={value}>
          {value}
        </p>
      </div>
    </div>
  );
}

/** Ordered list of images (first one is the cover). */
export function ImageList({
  value,
  onChange,
  folder,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  folder: MediaFolder;
}) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length || from === to) return;
    const next = [...value];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x!);
    onChange(next);
  };
  return (
    <div className="space-y-4">
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {value.map((src, i) => (
            <li
              key={`${i}-${src}`}
              draggable
              onDragStart={() => setDragIdx(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) move(dragIdx, i);
                setDragIdx(null);
              }}
              className={`group relative border bg-secondary ${dragIdx === i ? "border-accent opacity-50" : "border-border"}`}
            >
              <img src={src} alt="" className="aspect-[4/5] w-full object-cover" />
              {i === 0 && (
                <span className="absolute start-2 top-2 bg-background/90 px-2 py-0.5 text-[0.65rem] tracking-wider">
                  {L("الغلاف")}
                </span>
              )}
              <div className="flex items-center justify-between bg-background/95 px-1">
                <span
                  className="cursor-grab p-1 text-muted-foreground"
                  title={L("اسحب لإعادة الترتيب")}
                >
                  <GripVertical className="size-4" />
                </span>
                <div className="flex">
                  <button
                    type="button"
                    className={iconBtn}
                    onClick={() => move(i, i - 1)}
                    disabled={i === 0}
                    aria-label={L("تقديم")}
                  >
                    <ArrowUp className="size-4" />
                  </button>
                  <button
                    type="button"
                    className={iconBtn}
                    onClick={() => move(i, i + 1)}
                    disabled={i === value.length - 1}
                    aria-label={L("تأخير")}
                  >
                    <ArrowDown className="size-4" />
                  </button>
                  <button
                    type="button"
                    className={`${iconBtn} hover:text-destructive`}
                    onClick={() => onChange(value.filter((_, j) => j !== i))}
                    aria-label={L("حذف الصورة")}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ImagePicker
        folder={folder}
        onPick={(url) => onChange([...value, url])}
        compact={value.length > 0}
      />
    </div>
  );
}

/* --------------------------- Sortable list --------------------------- */

/** Vertical list with drag-and-drop plus up/down buttons (touch-friendly). */
export function SortableList<T>({
  items,
  getKey,
  onReorder,
  render,
}: {
  items: T[];
  getKey: (item: T) => string;
  onReorder: (items: T[]) => void;
  render: (item: T, index: number) => ReactNode;
}) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x!);
    onReorder(next);
  };
  return (
    <ul className="divide-y divide-border border border-border bg-card">
      {items.map((item, i) => (
        <li
          key={getKey(item)}
          draggable
          onDragStart={(e) => {
            setDragIdx(i);
            e.dataTransfer.effectAllowed = "move";
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setOverIdx(i);
          }}
          onDragEnd={() => {
            setDragIdx(null);
            setOverIdx(null);
          }}
          onDrop={() => {
            if (dragIdx !== null) move(dragIdx, i);
            setDragIdx(null);
            setOverIdx(null);
          }}
          className={`flex items-center gap-2 px-2 py-2 transition-colors sm:px-3 ${dragIdx === i ? "opacity-40" : ""} ${overIdx === i && dragIdx !== i ? "bg-secondary" : ""}`}
        >
          <span
            className="hidden cursor-grab p-1 text-muted-foreground sm:block"
            title={L("اسحب لإعادة الترتيب")}
          >
            <GripVertical className="size-4" />
          </span>
          <span className="w-6 shrink-0 text-center font-display text-lg text-accent">{i + 1}</span>
          <div className="min-w-0 flex-1">{render(item, i)}</div>
          <div className="flex shrink-0 flex-col sm:flex-row">
            <button
              type="button"
              className={iconBtn}
              onClick={() => move(i, i - 1)}
              disabled={i === 0}
              aria-label={L("تحريك لأعلى")}
            >
              <ArrowUp className="size-4" />
            </button>
            <button
              type="button"
              className={iconBtn}
              onClick={() => move(i, i + 1)}
              disabled={i === items.length - 1}
              aria-label={L("تحريك لأسفل")}
            >
              <ArrowDown className="size-4" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Sticky save bar shown when a form has unsaved changes. */
export function SaveBar({
  dirty,
  saving,
  onSave,
  onReset,
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onReset?: () => void;
}) {
  if (!dirty) return null;
  return (
    <div className="sticky bottom-0 z-20 -mx-5 mt-8 flex items-center justify-between gap-3 border-t border-border bg-background/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8">
      <span className="text-sm text-muted-foreground">{L("لديك تغييرات غير محفوظة")}</span>
      <div className="flex gap-2">
        {onReset && (
          <button className={btnGhost} onClick={onReset} disabled={saving}>
            {L("تراجع")}
          </button>
        )}
        <button className={btn} onClick={onSave} disabled={saving}>
          {saving && <Spinner />} {L("حفظ التغييرات")}
        </button>
      </div>
    </div>
  );
}

export function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(getAdminLang() === "en" ? "en-GB" : "ar-EG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
