import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { History, RefreshCw, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "../../lib/supabase";

const PAGE_SIZE = 25;
const TYPES = ["all", "earn", "redeem", "reversal", "adjustment"];

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Yangon",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminLoyaltyTransactions() {
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError("");
    const from = (page - 1) * PAGE_SIZE;
    let query = supabase
      .from("loyalty_transactions")
      .select("id, user_id, transaction_type, points, description, order_id, redemption_id, created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);
    if (typeFilter !== "all") query = query.eq("transaction_type", typeFilter);

    const { data, count, error: fetchError } = await query;
    if (fetchError) {
      setError(fetchError.message);
      setTransactions([]);
      setTotalCount(0);
    } else {
      const userIds = [...new Set((data || []).map((row) => row.user_id).filter(Boolean))];
      let profileMap = new Map();
      if (userIds.length) {
        const { data: profiles, error: profileError } = await supabase
          .from("profiles")
          .select("id, display_name")
          .in("id", userIds);
        if (profileError) setError(profileError.message);
        profileMap = new Map((profiles || []).map((profile) => [profile.id, profile.display_name]));
      }
      setTransactions((data || []).map((row) => ({ ...row, customer_name: profileMap.get(row.user_id) || "" })));
      setTotalCount(count || 0);
    }
    setLoading(false);
    setRefreshing(false);
  }, [page, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => { void loadTransactions(); }, 0);
    return () => clearTimeout(timer);
  }, [loadTransactions]);

  const filteredTransactions = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return transactions;
    return transactions.filter((row) =>
      [row.customer_name, row.user_id, row.description, row.order_id, row.redemption_id]
        .some((value) => String(value || "").toLowerCase().includes(keyword)),
    );
  }, [transactions, search]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const startItem = totalCount ? (page - 1) * PAGE_SIZE + 1 : 0;
  const endItem = Math.min(page * PAGE_SIZE, totalCount);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">{t("admin.loyaltyTransactions.title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("admin.loyaltyTransactions.description")}</p>
        </div>
        <button onClick={() => { setRefreshing(true); loadTransactions(); }} disabled={loading || refreshing} className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-secondary disabled:opacity-50">
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} /> {t("admin.loyaltyTransactions.refresh")}
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("admin.loyaltyTransactions.search")} className="input-field w-full pl-10" />
        </div>
        <select value={typeFilter} onChange={(event) => { setPage(1); setTypeFilter(event.target.value); }} className="input-field w-full">
          {TYPES.map((type) => <option key={type} value={type}>{t(`admin.loyaltyTransactions.types.${type}`)}</option>)}
        </select>
      </div>

      {error && <div role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">{error}</div>}
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border p-4">
          <div>
            <h2 className="font-semibold text-content">{t("admin.loyaltyTransactions.allTransactions")}</h2>
            <p className="mt-1 text-xs text-muted">{t("admin.loyaltyTransactions.newestFirst")}</p>
          </div>
          <span className="text-sm text-muted">{loading ? "…" : t("admin.loyaltyTransactions.count", { count: totalCount })}</span>
        </div>
        {loading ? <p className="p-10 text-center text-sm text-muted">{t("admin.loyaltyTransactions.loading")}</p> : error ? null : filteredTransactions.length === 0 ? (
          <div className="p-10 text-center text-muted"><History size={32} className="mx-auto mb-3" /><p>{t("admin.loyaltyTransactions.empty")}</p></div>
        ) : (
          <div className="divide-y divide-border">
            {filteredTransactions.map((row) => (
              <article key={row.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-content">{row.customer_name || t("admin.loyaltyTransactions.customer")}</p>
                  <p className="mt-1 break-all text-xs text-muted">{row.user_id}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-content">{row.description || t(`admin.loyaltyTransactions.types.${row.transaction_type}`)}</p>
                  <p className="mt-1 text-xs text-muted">{formatDate(row.created_at)}</p>
                  {(row.order_id || row.redemption_id) && <p className="mt-1 break-all text-xs text-muted">{row.order_id ? `${t("admin.loyaltyTransactions.order")}: ${row.order_id}` : `${t("admin.loyaltyTransactions.redemption")}: ${row.redemption_id}`}</p>}
                </div>
                <div className="flex items-center justify-between gap-3 md:flex-col md:items-end">
                  <span className="rounded-full bg-surface-secondary px-2.5 py-1 text-xs font-medium text-muted">{t(`admin.loyaltyTransactions.types.${row.transaction_type}`)}</span>
                  <span className={`font-bold ${row.points > 0 ? "text-green-600" : "text-red-500"}`}>{row.points > 0 ? "+" : ""}{Number(row.points).toLocaleString()} {t("admin.loyaltyTransactions.points")}</span>
                </div>
              </article>
            ))}
          </div>
        )}
        {!loading && !error && totalCount > 0 && (
          <div className="flex flex-col gap-3 border-t border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">{t("admin.loyaltyTransactions.showing", { start: startItem, end: endItem, count: totalCount })}</p>
            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40"><ChevronLeft size={16} /> {t("admin.loyaltyTransactions.previous")}</button>
              <span className="text-sm text-muted">{page} / {totalPages}</span>
              <button onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40">{t("admin.loyaltyTransactions.next")} <ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>
      {search && <p className="text-xs text-muted">{t("admin.loyaltyTransactions.searchPageOnly")}</p>}
    </div>
  );
}
