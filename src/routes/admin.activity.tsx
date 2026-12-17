import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw, Search } from "lucide-react";
import { sb } from "@/lib/admin";
import { useAdminQuery } from "@/components/admin/hooks";
import {
  ActivityRow,
  ACTION_LABELS,
  ENTITY_LABELS,
  type ActivityEntry,
} from "@/components/admin/activity";
import {
  btnGhost,
  card,
  Empty,
  inputCls,
  Loading,
  PageTitle,
  Spinner,
} from "@/components/admin/ui";
import { L, P } from "@/components/admin/i18n";

export const Route = createFileRoute("/admin/activity")({
  component: ActivityAdmin,
});

const PAGE = 50;

function ActivityAdmin() {
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const { data, loading, error, reload } = useAdminQuery(async () => {
    let query = sb()
      .from("activity_log")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(limit);
    if (action) query = query.eq("action", action);
    if (entity) query = query.eq("entity", entity);
    if (from) query = query.gte("created_at", new Date(`${from}T00:00:00`).toISOString());
    if (to) query = query.lte("created_at", new Date(`${to}T23:59:59`).toISOString());
    if (term) {
      const safe = term.replace(/[%,()]/g, " ");
      query = query.or(`summary.ilike.%${safe}%,entity_id.ilike.%${safe}%`);
    }
    const { data, error, count } = await query;
    if (error) throw error;
    return { rows: (data ?? []) as ActivityEntry[], count: count ?? 0 };
  }, [action, entity, term, from, to, limit]);

  return (
    <>
      <PageTitle eyebrow={L("المتابعة")} title={L("سجل التعديلات")}>
        <button className={btnGhost} onClick={reload}>
          <RefreshCw className="size-4" /> {L("تحديث")}
        </button>
      </PageTitle>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <form
          className="relative lg:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            setTerm(q.trim());
          }}
        >
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onBlur={() => setTerm(q.trim())}
            placeholder={L("ابحث باسم العنصر…")}
            className={`${inputCls} ps-10`}
          />
        </form>
        <select value={action} onChange={(e) => setAction(e.target.value)} className={inputCls}>
          <option value="">{L("كل العمليات")}</option>
          {Object.entries(ACTION_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <select value={entity} onChange={(e) => setEntity(e.target.value)} className={inputCls}>
          <option value="">{L("كل الأقسام")}</option>
          {Object.entries(ENTITY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={inputCls}
            aria-label={L("من تاريخ")}
            title={L("من تاريخ")}
          />
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={inputCls}
            aria-label={L("إلى تاريخ")}
            title={L("إلى تاريخ")}
          />
        </div>
      </div>

      {loading && !data ? (
        <Loading />
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : data && data.rows.length ? (
        <>
          <p className="mb-3 text-sm text-muted-foreground">
            {data.count} {L("عملية · اضغط على أي عملية لعرض التفاصيل (قبل / بعد)")}
          </p>
          <ul className={`${card} divide-y divide-border`}>
            {data.rows.map((e) => (
              <ActivityRow key={e.id} entry={e} />
            ))}
          </ul>
          {data.rows.length < data.count && (
            <div className="mt-6 text-center">
              <button
                className={btnGhost}
                onClick={() => setLimit((l) => l + PAGE)}
                disabled={loading}
              >
                {loading && <Spinner />} {L("عرض المزيد")}
              </button>
            </div>
          )}
        </>
      ) : (
        <Empty>{L("لا توجد عمليات مطابقة.")}</Empty>
      )}
    </>
  );
}
