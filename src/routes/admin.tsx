import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import {
  Database,
  ExternalLink,
  FileText,
  GalleryHorizontal,
  History,
  Images,
  LayoutDashboard,
  LayoutList,
  LogOut,
  Menu,
  Package,
  Phone,
  Shapes,
  X,
  Languages,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { useLang } from "@/i18n/LanguageContext";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  adminSignIn,
  adminSignOut,
  errorMessage,
  importBuiltInData,
  isSeeded,
  useAdminSession,
} from "@/lib/admin";
import { AdminContext } from "@/components/admin/hooks";
import { btn, inputCls, Loading, Spinner } from "@/components/admin/ui";
import { getAdminLang, L, setAdminLang } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin")({
  // The panel runs in the browser only (session lives in the browser).
  ssr: false,
  head: () => ({
    meta: [
      { title: L("لوحة التحكم — Al Qasra") },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: L("لوحة المعلومات"), icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: L("المنتجات"), icon: Package },
  { to: "/admin/categories", label: L("الأقسام"), icon: Shapes },
  { to: "/admin/images", label: L("صور الموقع"), icon: Images },
  { to: "/admin/gallery", label: L("المعرض"), icon: GalleryHorizontal },
  { to: "/admin/content", label: L("نصوص الموقع"), icon: FileText },
  { to: "/admin/sections", label: L("ترتيب الصفحة الرئيسية"), icon: LayoutList },
  { to: "/admin/media", label: L("مكتبة الصور"), icon: Database },
  { to: "/admin/settings", label: L("بيانات التواصل"), icon: Phone },
  { to: "/admin/activity", label: L("سجل التعديلات"), icon: History },
] as const;

/** Panel language and direction; restores the visitor's site language on leave. */
function useAdminDocument() {
  const { lang } = useLang();
  useEffect(() => {
    const html = document.documentElement;
    const adminLang = getAdminLang();
    html.dir = adminLang === "ar" ? "rtl" : "ltr";
    html.lang = adminLang;
    return () => {
      html.dir = lang === "ar" ? "rtl" : "ltr";
      html.lang = lang;
    };
  }, [lang]);
}

function AdminLayout() {
  useAdminDocument();
  const { ready, session, isAdmin } = useAdminSession();
  const adminLang = getAdminLang();
  const dir = adminLang === "ar" ? "rtl" : "ltr";

  let body;
  if (!isSupabaseConfigured) body = <NotConfigured />;
  else if (!ready)
    body = (
      <div className="min-h-screen">
        <Loading />
      </div>
    );
  else if (!session || !isAdmin) body = <Login signedInAsOther={!!session && !isAdmin} />;
  else body = <Shell email={session.user.email ?? ""} />;

  return (
    <div dir={dir} lang={adminLang} className="min-h-screen bg-background text-foreground">
      {body}
      <Toaster position="top-center" dir={dir} />
    </div>
  );
}

/** Switches the panel between Arabic and English. */
function LangSwitch({ className = "" }: { className?: string }) {
  const en = getAdminLang() === "en";
  return (
    <button
      type="button"
      onClick={() => setAdminLang(en ? "ar" : "en")}
      lang={en ? "ar" : "en"}
      className={`inline-flex items-center gap-2 text-sm text-foreground/75 transition-colors hover:text-accent ${className}`}
      aria-label={en ? "التبديل إلى العربية" : "Switch to English"}
    >
      <Languages className="size-4" /> {en ? "العربية" : "English"}
    </button>
  );
}

function Wordmark({ sub = L("لوحة التحكم") }: { sub?: string }) {
  return (
    <div className="flex flex-col items-start leading-none">
      <span className="font-['Cormorant_Garamond'] text-2xl tracking-[0.32em] text-foreground">
        AL QASRA
      </span>
      <span className="mt-1.5 text-xs text-accent">{sub}</span>
    </div>
  );
}

/* ------------------------------ Login ------------------------------ */

function Login({ signedInAsOther }: { signedInAsOther: boolean }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return setError(L("أدخل اسم المستخدم وكلمة المرور"));
    setBusy(true);
    setError("");
    try {
      if (signedInAsOther) await adminSignOut();
      await adminSignIn(username, password);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="flex items-center justify-center px-6 py-16">
        <form onSubmit={submit} className="w-full max-w-sm" noValidate>
          <div className="flex items-start justify-between gap-4">
            <Wordmark />
            <LangSwitch />
          </div>
          <p className="eyebrow mt-14">{L("مرحبًا بك")}</p>
          <h1 className="mt-3 text-4xl leading-tight">{L("تسجيل الدخول")}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {L("أدخل بيانات حساب المدير للوصول إلى لوحة التحكم.")}
          </p>

          <label className="mt-10 block text-sm">
            {L("اسم المستخدم")}
            <input
              dir="ltr"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`${inputCls} mt-1.5 py-3 text-base`}
            />
          </label>
          <label className="mt-5 block text-sm">
            {L("كلمة المرور")}
            <span className="relative mt-1.5 block">
              <input
                dir="ltr"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputCls} py-3 pe-11 text-base`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute inset-y-0 end-0 flex w-11 items-center justify-center text-muted-foreground hover:text-accent"
                aria-label={show ? L("إخفاء كلمة المرور") : L("إظهار كلمة المرور")}
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>
          {error && (
            <p
              className="mt-4 border-s-2 border-destructive bg-destructive/5 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className={`${btn} mt-8 w-full py-3.5`}>
            {busy && <Spinner />} {L("دخول")}
          </button>
          <a href="/" className="mt-8 inline-block text-sm text-muted-foreground hover:text-accent">
            {L("← العودة إلى الموقع")}
          </a>
        </form>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <img src="/images/hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(43,33,27,0.7)] via-[rgba(43,33,27,0.15)] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-primary-foreground">
          <p className="eyebrow !text-hero-eyebrow">Al Qasra Luxe Home & Curtains</p>
          <p className="mt-3 max-w-md font-display text-4xl leading-tight">
            {L("أدر منتجاتك وصورك ومحتوى موقعك من مكان واحد.")}
          </p>
        </div>
      </div>
    </div>
  );
}

function NotConfigured() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-lg">
        <Wordmark />
        <h1 className="mt-12 text-4xl">{L("قاعدة البيانات غير متصلة بعد")}</h1>
        <p className="mt-4 text-muted-foreground">
          {L(
            "لتفعيل لوحة التحكم أضف المتغيرين التاليين (من Supabase ← Project Settings ← API) ثم أعد",
          )}
          {L("تشغيل الموقع:")}
        </p>
        <pre dir="ltr" className="mt-6 overflow-x-auto bg-secondary p-4 text-left text-sm">
          {`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...`}
        </pre>
        <p className="mt-4 text-sm text-muted-foreground">
          {L("الموقع يعمل بشكل طبيعي بالبيانات الحالية حتى يتم الربط.")}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------ Shell ------------------------------ */

function Shell({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [seeded, setSeeded] = useState(true);
  const [importing, setImporting] = useState(false);
  const pathname = useLocation({ select: (l) => l.pathname });

  const refreshSeeded = useCallback(async () => {
    try {
      setSeeded(await isSeeded());
    } catch (e) {
      toast.error(L("تعذر الاتصال بقاعدة البيانات: {msg}", { msg: errorMessage(e) }));
    }
  }, []);
  useEffect(() => {
    refreshSeeded();
  }, [refreshSeeded]);
  useEffect(() => setOpen(false), [pathname]);

  const runImport = async () => {
    setImporting(true);
    try {
      await importBuiltInData();
      await refreshSeeded();
      toast.success(L("تم استيراد بيانات الموقع الحالية إلى قاعدة البيانات"));
      window.location.reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setImporting(false);
    }
  };

  const nav = (
    <nav className="flex flex-col gap-0.5 p-3" aria-label={L("لوحة التحكم")}>
      {NAV.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: "exact" in item ? item.exact : false }}
          className="flex items-center gap-3 px-3 py-2.5 text-sm text-foreground/75 transition-colors hover:bg-secondary hover:text-foreground"
          activeProps={{
            className: "!bg-secondary !text-foreground font-medium border-s-2 border-accent",
          }}
        >
          <item.icon className="size-4 shrink-0 text-accent" />
          {item.label}
        </Link>
      ))}
    </nav>
  );

  const footer = (
    <div className="space-y-1 border-t border-border p-3 text-sm">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 px-3 py-2 text-foreground/75 hover:text-accent"
      >
        <ExternalLink className="size-4" /> {L("عرض الموقع")}
      </a>
      <LangSwitch className="w-full gap-3 px-3 py-2" />
      <button
        onClick={async () => {
          await adminSignOut();
          toast.success(L("تم تسجيل الخروج"));
        }}
        className="flex w-full items-center gap-3 px-3 py-2 text-foreground/75 hover:text-destructive"
      >
        <LogOut className="size-4" /> {L("تسجيل الخروج")}
      </button>
      <p className="truncate px-3 pt-1 text-xs text-muted-foreground" dir="ltr" title={email}>
        {email}
      </p>
    </div>
  );

  return (
    <AdminContext.Provider value={{ seeded, refreshSeeded }}>
      <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen flex-col border-e border-border bg-card lg:flex">
          <div className="border-b border-border px-6 py-6">
            <Wordmark />
          </div>
          <div className="flex-1 overflow-y-auto">{nav}</div>
          {footer}
        </aside>

        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-5 backdrop-blur lg:hidden">
          <Wordmark />
          <div className="flex items-center gap-1">
            <LangSwitch className="px-2" />
            <button onClick={() => setOpen(true)} className="p-2" aria-label={L("فتح القائمة")}>
              <Menu className="size-6" />
            </button>
          </div>
        </header>
        {open && (
          <div
            className="fixed inset-0 z-40 bg-overlay/50 lg:hidden"
            onClick={() => setOpen(false)}
          >
            <aside
              className="absolute inset-y-0 start-0 flex w-72 flex-col bg-card shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-5">
                <Wordmark />
                <button
                  onClick={() => setOpen(false)}
                  className="p-2"
                  aria-label={L("إغلاق القائمة")}
                >
                  <X className="size-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{nav}</div>
              {footer}
            </aside>
          </div>
        )}

        <main className="min-w-0 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
          {!seeded && (
            <div className="mb-8 flex flex-col gap-4 border border-accent/50 bg-secondary p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-display text-xl">
                  {L("خطوة أولى: انقل بيانات الموقع الحالية إلى قاعدة البيانات")}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {L(
                    "سيتم نسخ المنتجات والأقسام وألبومات المعرض كما هي تمامًا، ليصبح تعديلها متاحًا من",
                  )}
                  {L("هنا. شكل الموقع لن يتغير.")}
                </p>
              </div>
              <button onClick={runImport} disabled={importing} className={`${btn} shrink-0`}>
                {importing && <Spinner />} {L("استيراد البيانات الآن")}
              </button>
            </div>
          )}
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </AdminContext.Provider>
  );
}
