import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  ShoppingBag,
  ChevronRight,
  ChevronLeft,
  Clock,
  Package,
  AlertCircle,
  XCircle,
  CalendarDays,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

const PAGE_SIZE = 20;
const TIME_ZONE = "Asia/Yangon";

// Get a date string (YYYY-MM-DD) using Myanmar time.
function getYangonDateString(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

// Move a YYYY-MM-DD date forward or backward safely.
function addDays(dateString, amount) {
  const date = new Date(`${dateString}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function formatDisplayDate(dateString) {
  if (!dateString) return "";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateString}T12:00:00Z`));
}

const formatMMK = (amount) =>
  `${Number(amount || 0).toLocaleString("en-US")} MMK`;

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

const paymentStatusStyles = {
  verified: "bg-green-500/10 text-green-500",
  pending_verification: "bg-yellow-500/10 text-yellow-500",
  awaiting_payment: "bg-orange-500/10 text-orange-500",
  rejected: "bg-red-500/10 text-red-500",
};

const orderStatusStyles = {
  pending: "bg-yellow-500/10 text-yellow-500",
  processing: "bg-blue-500/10 text-blue-500",
  completed: "bg-green-500/10 text-green-500",
  cancelled: "bg-red-500/10 text-red-500",
};

function StatusBadge({ status, type = "payment" }) {
  const styles = type === "payment" ? paymentStatusStyles : orderStatusStyles;

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] || "bg-gray-500/10 text-gray-500"
      }`}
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

function OrderRow({ order, onClick }) {
  return (
    <div
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      role="button"
      tabIndex={0}
      className="group cursor-pointer border-b border-gray-100 p-4 transition hover:bg-gray-50 last:border-b-0 dark:border-gray-800 dark:hover:bg-gray-800/50"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-gray-900 dark:text-white">
              {order.order_number}
            </span>

            <StatusBadge status={order.payment_status} />
            <StatusBadge status={order.order_status} type="order" />
          </div>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
            <span>{order.game_name || "—"}</span>
            <span>Player ID: {order.player_id || "—"}</span>
            <span>Server: {order.server_id || "—"}</span>
          </div>

          <p className="mt-2 text-xs text-gray-400">
            {formatDate(order.created_at)}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 lg:justify-end">
          <p className="font-semibold text-gray-900 dark:text-white">
            {formatMMK(order.total_amount)}
          </p>

          <ChevronRight
            size={20}
            className="text-gray-400 transition group-hover:translate-x-1"
          />
        </div>
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const today = getYangonDateString();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [orderFilter, setOrderFilter] = useState("all");

  // Date filter
  const [dateMode, setDateMode] = useState("day");
  const [selectedDate, setSelectedDate] = useState(today);

  // Custom range
  const [showCustomRange, setShowCustomRange] = useState(false);
  const [rangeStart, setRangeStart] = useState(today);
  const [rangeEnd, setRangeEnd] = useState(today);
  const [appliedStart, setAppliedStart] = useState("");
  const [appliedEnd, setAppliedEnd] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const loadOrders = useCallback(async () => {
    try {
      setError("");

      let allOrders = [];
      let from = 0;
      const batchSize = 1000;

      while (true) {
        const { data, error: fetchError } = await supabase
          .from("orders")
          .select(
            `
            id,
            order_number,
            game_name,
            player_id,
            server_id,
            total_amount,
            payment_status,
            order_status,
            created_at
          `,
          )
          .order("created_at", { ascending: false })
          .range(from, from + batchSize - 1);

        if (fetchError) throw fetchError;

        allOrders = [...allOrders, ...(data || [])];

        if (!data || data.length < batchSize) break;

        from += batchSize;
      }

      setOrders(allOrders);
    } catch (err) {
      console.error("Failed to load orders:", err);
      setError(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  // Date navigation
  const goToPreviousDay = () => {
    setSelectedDate((date) => addDays(date, -1));
    setDateMode("day");
    setShowCustomRange(false);
  };

  const goToNextDay = () => {
    if (selectedDate >= today) return;

    setSelectedDate((date) => addDays(date, 1));
    setDateMode("day");
    setShowCustomRange(false);
  };

  const selectAllDates = () => {
    setDateMode("all");
    setShowCustomRange(false);
  };

  const openCustomRange = () => {
    if (dateMode === "range") {
      setRangeStart(appliedStart);
      setRangeEnd(appliedEnd);
    } else {
      setRangeStart(selectedDate);
      setRangeEnd(selectedDate);
    }

    setShowCustomRange((visible) => !visible);
  };

  const applyCustomRange = () => {
    if (!rangeStart || !rangeEnd || rangeStart > rangeEnd) return;

    setAppliedStart(rangeStart);
    setAppliedEnd(rangeEnd);
    setDateMode("range");
    setShowCustomRange(false);
  };

  const resetFilters = () => {
    setSearch("");
    setPaymentFilter("all");
    setOrderFilter("all");
    setDateMode("day");
    setSelectedDate(today);
    setShowCustomRange(false);
    setRangeStart(today);
    setRangeEnd(today);
    setAppliedStart("");
    setAppliedEnd("");
  };

  // Apply search, status filters, and date filter together.
  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !keyword ||
        order.order_number?.toLowerCase().includes(keyword) ||
        order.player_id?.toLowerCase().includes(keyword) ||
        order.server_id?.toLowerCase().includes(keyword) ||
        order.game_name?.toLowerCase().includes(keyword);

      const matchesPayment =
        paymentFilter === "all" || order.payment_status === paymentFilter;

      const matchesOrder =
        orderFilter === "all" || order.order_status === orderFilter;

      const orderDate = getYangonDateString(new Date(order.created_at));

      let matchesDate = true;

      if (dateMode === "day") {
        matchesDate = orderDate === selectedDate;
      } else if (dateMode === "range") {
        matchesDate = orderDate >= appliedStart && orderDate <= appliedEnd;
      }

      return matchesSearch && matchesPayment && matchesOrder && matchesDate;
    });
  }, [
    orders,
    search,
    paymentFilter,
    orderFilter,
    dateMode,
    selectedDate,
    appliedStart,
    appliedEnd,
  ]);

  // Overview cards follow the currently filtered results.
  const summary = useMemo(() => {
    return {
      total: filteredOrders.length,

      awaitingPayment: filteredOrders.filter(
        (order) => order.payment_status === "awaiting_payment",
      ).length,

      pendingVerification: filteredOrders.filter(
        (order) => order.payment_status === "pending_verification",
      ).length,

      rejected: filteredOrders.filter(
        (order) => order.payment_status === "rejected",
      ).length,

      processing: filteredOrders.filter(
        (order) => order.order_status === "processing",
      ).length,
    };
  }, [filteredOrders]);

  // Reset pagination whenever any filter changes.
  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    paymentFilter,
    orderFilter,
    dateMode,
    selectedDate,
    appliedStart,
    appliedEnd,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;

    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, currentPage]);

  const startItem =
    filteredOrders.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(currentPage * PAGE_SIZE, filteredOrders.length);

  const dateLabel =
    selectedDate === today ? "Today" : formatDisplayDate(selectedDate);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Orders
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View and manage all customer orders.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <SummaryCard
          icon={ShoppingBag}
          title="Total Orders"
          value={loading ? "..." : summary.total.toLocaleString()}
          color="text-blue-500"
        />

        <SummaryCard
          icon={Clock}
          title="Awaiting Payment"
          value={loading ? "..." : summary.awaitingPayment}
          color="text-orange-500"
        />

        <SummaryCard
          icon={AlertCircle}
          title="Pending Verification"
          value={loading ? "..." : summary.pendingVerification}
          color="text-yellow-500"
        />

        <SummaryCard
          icon={XCircle}
          title="Rejected Payments"
          value={loading ? "..." : summary.rejected}
          color="text-red-500"
        />

        <SummaryCard
          icon={Package}
          title="Processing"
          value={loading ? "..." : summary.processing}
          color="text-purple-500"
        />
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("admin.orders.search")}
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(event) => setPaymentFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="all">{t("admin.orders.allPaymentStatuses")}</option>
            <option value="awaiting_payment">{t("admin.orders.awaitingPayment")}</option>
            <option value="pending_verification">{t("admin.orders.pendingVerification")}</option>
            <option value="verified">{t("admin.orders.verified")}</option>
            <option value="rejected">{t("admin.orders.rejected")}</option>
          </select>

          <select
            value={orderFilter}
            onChange={(event) => setOrderFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="all">{t("admin.orders.allOrderStatuses")}</option>
            <option value="pending">{t("admin.redemptions.pending")}</option>
            <option value="processing">{t("admin.redemptions.processing")}</option>
            <option value="completed">{t("admin.redemptions.completed")}</option>
            <option value="cancelled">{t("admin.redemptions.cancelled")}</option>
          </select>
        </div>

        {/* Date Navigator - One Row */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={goToPreviousDay}
                aria-label={t("admin.orders.previousDay")}
            title="Previous day"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="flex min-w-0 flex-1 flex-col items-center justify-center rounded-lg border border-gray-200 px-3 py-1.5 dark:border-gray-700">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {dateMode === "all"
                ? "All Dates"
                : dateMode === "range"
                  ? "Custom Range"
                  : dateLabel}
            </span>

            <span className="text-xs text-gray-500 dark:text-gray-400">
              {dateMode === "all"
                ? "Showing every date"
                : dateMode === "range"
                  ? `${formatDisplayDate(appliedStart)} – ${formatDisplayDate(appliedEnd)}`
                  : formatDisplayDate(selectedDate)}
            </span>
          </div>

          <button
            type="button"
            onClick={goToNextDay}
            disabled={selectedDate >= today}
                aria-label={t("admin.orders.nextDay")}
            title="Next day"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <ChevronRight size={20} />
          </button>

          <button
            type="button"
            onClick={openCustomRange}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition ${
              showCustomRange || dateMode === "range"
                ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                : "border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            }`}
          >
            <CalendarDays size={16} />
            Custom Range
          </button>

          <button
            type="button"
            onClick={selectAllDates}
            className={`inline-flex h-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition ${
              dateMode === "all"
                ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                : "border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            }`}
          >
            All Dates
          </button>
        </div>

        {/* Custom Date Range */}
        {showCustomRange && (
          <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="range-start"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Start Date
                </label>

                <input
                  id="range-start"
                  type="date"
                  value={rangeStart}
                  max={rangeEnd || today}
                  onChange={(event) => setRangeStart(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="range-end"
                  className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  End Date
                </label>

                <input
                  id="range-end"
                  type="date"
                  value={rangeEnd}
                  min={rangeStart}
                  max={today}
                  onChange={(event) => setRangeEnd(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCustomRange(false)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={applyCustomRange}
                disabled={
                  !rangeStart ||
                  !rangeEnd ||
                  rangeStart > rangeEnd ||
                  rangeEnd > today
                }
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply Range
              </button>
            </div>
          </div>
        )}

        {/* Reset Filters */}
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-medium text-blue-600 transition hover:text-blue-700 dark:text-blue-400"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Orders List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              All Orders
            </h2>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Newest orders appear first.
            </p>
          </div>

          <span className="text-sm text-gray-500 dark:text-gray-400">
            {loading ? "Loading..." : `${filteredOrders.length} orders`}
          </span>
        </div>

        {error && (
          <div className="m-4 rounded-lg bg-red-500/10 p-4 text-sm text-red-500">
            {error}

            <button
              onClick={handleRefresh}
              className="ml-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading orders...
          </div>
        ) : !error && paginatedOrders.length === 0 ? (
          <div className="p-10 text-center">
            <ShoppingBag size={36} className="mx-auto mb-3 text-gray-400" />

            <p className="font-medium text-gray-700 dark:text-gray-300">
              No orders found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Try changing your search, date, or filters.
            </p>
          </div>
        ) : (
          paginatedOrders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              onClick={() => navigate(`/admin/orders/${order.id}`)}
            />
          ))
        )}

        {/* Pagination */}
        {!loading && !error && filteredOrders.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {startItem}–{endItem} of {filteredOrders.length} orders
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <ChevronLeft size={16} />
                Previous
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
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
