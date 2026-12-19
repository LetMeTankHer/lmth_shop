import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Gift,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  UserRound,
  CalendarDays,
  AlertCircle,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

const PAGE_SIZE = 20;
const TIME_ZONE = "Asia/Yangon";

const formatDate = (date) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

const formatStatus = (status) =>
  (status || "unknown")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const statusStyles = {
  pending: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  processing: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  completed: "bg-green-500/10 text-green-600 dark:text-green-400",
  rejected: "bg-red-500/10 text-red-600 dark:text-red-400",
  cancelled: "bg-gray-500/10 text-gray-500",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status] || "bg-gray-500/10 text-gray-500"}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function SummaryCard({ icon: Icon, title, value, color }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
        </div>
        <div className={`rounded-lg bg-gray-100 p-3 dark:bg-gray-800 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function RedemptionRow({ redemption, onManage }) {
  return (
    <div className="border-b border-gray-100 p-4 last:border-b-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-gray-900 dark:text-white">
              {redemption.reward_name || "Unnamed reward"}
            </span>
            <StatusBadge status={redemption.status} />
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-1.5">
              <UserRound size={14} />
              {redemption.customer_name || "Customer"}
            </span>
            <span>
              {Number(redemption.points_spent || 0).toLocaleString("en-US")}{" "}
              points
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} />
              {formatDate(redemption.created_at)}
            </span>
          </div>
          {redemption.admin_note && (
            <p className="mt-2 line-clamp-2 text-xs text-gray-400">
              Admin note: {redemption.admin_note}
            </p>
          )}
          <p className="mt-1 text-[11px] text-gray-400">
            Request ID: {redemption.id}
          </p>
        </div>
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => onManage(redemption)}
            disabled={
              redemption.status === "completed" ||
              redemption.status === "rejected" ||
              redemption.status === "cancelled"
            }
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            {redemption.status === "completed"
              ? "Completed"
              : redemption.status === "rejected"
                ? "Rejected"
                : redemption.status === "cancelled"
                  ? "Cancelled"
                  : "Manage request"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ActionModal({ redemption, note, setNote, busy, onClose, onAction }) {
  if (!redemption) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-5 shadow-xl dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Manage redemption
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {redemption.reward_name} ·{" "}
              {Number(redemption.points_spent || 0).toLocaleString("en-US")}{" "}
              points
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-gray-800"
          >
            ×
          </button>
        </div>

        <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-800/70">
          <div className="flex justify-between gap-3">
            <span className="text-gray-500 dark:text-gray-400">Customer</span>
            <span className="text-right font-medium text-gray-900 dark:text-white">
              {redemption.customer_name || "Customer"}
            </span>
          </div>
          <div className="mt-2 flex justify-between gap-3">
            <span className="text-gray-500 dark:text-gray-400">
              Current status
            </span>
            <StatusBadge status={redemption.status} />
          </div>
          <div className="mt-2 flex justify-between gap-3">
            <span className="text-gray-500 dark:text-gray-400">Requested</span>
            <span className="text-right text-gray-700 dark:text-gray-300">
              {formatDate(redemption.created_at)}
            </span>
          </div>
        </div>

        <label
          htmlFor="redemption-admin-note"
          className="mt-4 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Admin note (optional)
        </label>
        <textarea
          id="redemption-admin-note"
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Add an update or reason for rejection..."
          className="mt-1.5 w-full resize-y rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        />

        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-900/20 dark:text-amber-300">
          Rejecting this request automatically refunds{" "}
          {Number(redemption.points_spent || 0).toLocaleString("en-US")} points.
          Completing means you have already applied/delivered the reward
          package.
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
          {redemption.status === "pending" && (
            <button
              type="button"
              onClick={() => onAction("processing")}
              disabled={busy}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Start processing
            </button>
          )}
          <button
            type="button"
            onClick={() => onAction("completed")}
            disabled={busy}
            className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
          >
            Mark completed
          </button>
          <button
            type="button"
            onClick={() => onAction("rejected")}
            disabled={busy}
            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            Reject & refund
          </button>
        </div>
        {busy && (
          <p className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-500">
            <Loader2 size={14} className="animate-spin" />
            Updating redemption...
          </p>
        )}
      </div>
    </div>
  );
}

export default function AdminRedemptions() {
  const [redemptions, setRedemptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRedemption, setSelectedRedemption] = useState(null);
  const [adminNote, setAdminNote] = useState("");

  const loadRedemptions = useCallback(async () => {
    try {
      setError("");
      let allRows = [];
      let from = 0;
      const batchSize = 1000;

      while (true) {
        const { data, error: fetchError } = await supabase
          .from("reward_redemptions")
          .select(
            "id, user_id, reward_id, reward_name, points_spent, status, admin_note, created_at, updated_at, completed_at, request_id",
          )
          .order("created_at", { ascending: false })
          .range(from, from + batchSize - 1);

        if (fetchError) throw fetchError;
        allRows = [...allRows, ...(data || [])];
        if (!data || data.length < batchSize) break;
        from += batchSize;
      }

      const userIds = [
        ...new Set(allRows.map((row) => row.user_id).filter(Boolean)),
      ];
      const profileMap = new Map();
      const profileBatchSize = 500;

      for (let index = 0; index < userIds.length; index += profileBatchSize) {
        const ids = userIds.slice(index, index + profileBatchSize);
        const { data: profiles, error: profileError } = await supabase
          .from("profiles")
          .select("id, display_name")
          .in("id", ids);
        if (profileError) throw profileError;
        (profiles || []).forEach((profile) =>
          profileMap.set(profile.id, profile.display_name),
        );
      }

      setRedemptions(
        allRows.map((row) => ({
          ...row,
          customer_name: profileMap.get(row.user_id) || "Customer",
        })),
      );
    } catch (err) {
      console.error("Failed to load reward redemptions:", err);
      setError(err.message || "Failed to load reward redemptions.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRedemptions();
  }, [loadRedemptions]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadRedemptions();
  };

  const filteredRedemptions = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return redemptions.filter((item) => {
      const matchesSearch =
        !keyword ||
        item.reward_name?.toLowerCase().includes(keyword) ||
        item.customer_name?.toLowerCase().includes(keyword) ||
        item.id?.toLowerCase().includes(keyword);
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [redemptions, search, statusFilter]);

  const summary = useMemo(
    () => ({
      total: redemptions.length,
      pending: redemptions.filter((item) => item.status === "pending").length,
      processing: redemptions.filter((item) => item.status === "processing")
        .length,
      completed: redemptions.filter((item) => item.status === "completed")
        .length,
      rejected: redemptions.filter((item) => item.status === "rejected").length,
    }),
    [redemptions],
  );

  useEffect(() => setCurrentPage(1), [search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRedemptions.length / PAGE_SIZE),
  );
  const paginatedRedemptions = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredRedemptions.slice(start, start + PAGE_SIZE);
  }, [filteredRedemptions, currentPage]);
  const startItem = filteredRedemptions.length
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0;
  const endItem = Math.min(currentPage * PAGE_SIZE, filteredRedemptions.length);

  const openManage = (redemption) => {
    setSelectedRedemption(redemption);
    setAdminNote(redemption.admin_note || "");
    setError("");
    setSuccess("");
  };

  const closeManage = () => {
    if (busy) return;
    setSelectedRedemption(null);
    setAdminNote("");
  };

  const handleAction = async (newStatus) => {
    if (!selectedRedemption || busy) return;

    const actionText =
      newStatus === "rejected"
        ? `Reject this request and refund ${selectedRedemption.points_spent} points to the customer?`
        : newStatus === "completed"
          ? "Confirm that you have applied/delivered this reward package and mark the request completed?"
          : "Move this request to Processing?";

    if (!window.confirm(actionText)) return;

    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const { data, error: rpcError } = await supabase.rpc(
        "manage_reward_redemption_secure",
        {
          p_redemption_id: selectedRedemption.id,
          p_new_status: newStatus,
          p_admin_note: adminNote.trim() || null,
        },
      );
      if (rpcError) throw rpcError;

      const result = Array.isArray(data) ? data[0] : data;
      if (!result)
        throw new Error("The server did not return an update result.");

      setSuccess(
        newStatus === "rejected"
          ? `${selectedRedemption.reward_name} rejected. ${result.points_refunded || 0} points refunded.`
          : `${selectedRedemption.reward_name} marked ${newStatus}.`,
      );
      setSelectedRedemption(null);
      setAdminNote("");
      await loadRedemptions();
    } catch (err) {
      console.error("Failed to update redemption:", err);
      setError(err.message || "Failed to update redemption.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Reward Redemptions
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Review customer reward requests and manage package delivery.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />{" "}
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <SummaryCard
          icon={Gift}
          title="Total Requests"
          value={loading ? "..." : summary.total.toLocaleString("en-US")}
          color="text-blue-500"
        />
        <SummaryCard
          icon={Clock}
          title="Pending"
          value={loading ? "..." : summary.pending}
          color="text-yellow-500"
        />
        <SummaryCard
          icon={AlertCircle}
          title="Processing"
          value={loading ? "..." : summary.processing}
          color="text-blue-500"
        />
        <SummaryCard
          icon={CheckCircle2}
          title="Completed"
          value={loading ? "..." : summary.completed}
          color="text-green-500"
        />
        <SummaryCard
          icon={XCircle}
          title="Rejected"
          value={loading ? "..." : summary.rejected}
          color="text-red-500"
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reward, customer, or request ID..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="all">All Redemption Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
            }}
            className="text-sm font-medium text-blue-600 transition hover:text-blue-700 dark:text-blue-400"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-500">
          {error}
          <button
            onClick={handleRefresh}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}
      {success && (
        <div className="rounded-lg bg-green-500/10 p-4 text-sm text-green-600 dark:text-green-400">
          {success}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              All Redemption Requests
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Newest requests appear first.
            </p>
          </div>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {loading ? "Loading..." : `${filteredRedemptions.length} requests`}
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading redemption requests...
          </div>
        ) : error ? null : paginatedRedemptions.length === 0 ? (
          <div className="p-10 text-center">
            <Gift size={36} className="mx-auto mb-3 text-gray-400" />
            <p className="font-medium text-gray-700 dark:text-gray-300">
              No redemption requests found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          paginatedRedemptions.map((redemption) => (
            <RedemptionRow
              key={redemption.id}
              redemption={redemption}
              onManage={openManage}
            />
          ))
        )}

        {!loading && !error && filteredRedemptions.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {startItem}–{endItem} of {filteredRedemptions.length}{" "}
              requests
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <span className="px-2 text-sm text-gray-600 dark:text-gray-400">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ActionModal
        redemption={selectedRedemption}
        note={adminNote}
        setNote={setAdminNote}
        busy={busy}
        onClose={closeManage}
        onAction={handleAction}
      />
    </div>
  );
}
