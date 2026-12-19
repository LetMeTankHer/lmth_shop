import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  Banknote,
  RefreshCw,
  TrendingUp,
  Package,
  ArrowRight,
  CalendarDays,
  Layers,
  XCircle,
  Wallet,
  ChevronDown,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { supabase } from "../../lib/supabase";

const PERIODS = [
  { value: "7d", key: "sevenDays" },
  { value: "30d", key: "thirtyDays" },
  { value: "12m", key: "twelveMonths" },
];

const overallCards = [
  {
    key: "total_orders",
    title: "Total Orders",
    icon: ShoppingBag,
    color: "text-brand",
    background: "bg-brand/10",
  },
  {
    key: "verified_sales",
    title: "Verified Sales",
    icon: Banknote,
    color: "text-blue-500",
    background: "bg-blue-500/10",
    isMoney: true,
  },
  {
    key: "awaiting_payment",
    title: "Awaiting Payment",
    icon: Wallet,
    color: "text-amber-500",
    background: "bg-amber-500/10",
  },
  {
    key: "awaiting_verification",
    title: "Pending Verification",
    icon: Clock,
    color: "text-orange-500",
    background: "bg-orange-500/10",
  },
  {
    key: "rejected_payments",
    title: "Rejected Payments",
    icon: XCircle,
    color: "text-red-500",
    background: "bg-red-500/10",
  },
  {
    key: "processing_orders",
    title: "Processing Orders",
    icon: TrendingUp,
    color: "text-indigo-500",
    background: "bg-indigo-500/10",
  },
  {
    key: "completed_orders",
    title: "Completed Orders",
    icon: CheckCircle,
    color: "text-emerald-500",
    background: "bg-emerald-500/10",
  },
];

function formatMMK(amount) {
  return `${Number(amount || 0).toLocaleString()} MMK`;
}

function getYangonDateParts() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Yangon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  return Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
}

function getYangonToday() {
  const parts = getYangonDateParts();
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function getCurrentYangonMonth() {
  return getYangonToday().slice(0, 7);
}

function getEarliestChartMonth() {
  const [year, month] = getCurrentYangonMonth().split("-").map(Number);
  const date = new Date(year, month - 1 - 11, 1);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-GB", {
    timeZone: "Asia/Yangon",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDayLabel(value) {
  if (!value) return "—";

  const date = new Date(`${value}T12:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    timeZone: "Asia/Yangon",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatChartDate(value, period) {
  if (!value) return "";

  const date = new Date(
    period === "12m" ? `${value}-01T12:00:00` : `${value}T12:00:00`,
  );

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    month: "short",
    ...(period === "7d" ? { day: "numeric" } : {}),
    ...(period === "12m" ? { year: "2-digit" } : {}),
  });
}

function formatStatus(status) {
  return (status || "unknown").replaceAll("_", " ");
}

function getStatusStyle(status) {
  switch (status) {
    case "completed":
    case "verified":
    case "approved":
      return "bg-emerald-500/10 text-emerald-500";

    case "pending_verification":
    case "pending":
    case "awaiting_payment":
      return "bg-amber-500/10 text-amber-500";

    case "processing":
      return "bg-blue-500/10 text-blue-500";

    case "rejected":
    case "cancelled":
      return "bg-red-500/10 text-red-500";

    default:
      return "bg-surface-secondary text-muted";
  }
}

function AdminDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const hasLoaded = useRef(false);

  const [period, setPeriod] = useState("7d");
  const [selectedMonth, setSelectedMonth] = useState(getCurrentYangonMonth);
  const [selectedDay, setSelectedDay] = useState(null);

  const [dashboardData, setDashboardData] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      if (!hasLoaded.current) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const [dashboardResult, recentResult] = await Promise.all([
        supabase.rpc("get_admin_dashboard_stats", {
          p_period: period,
          p_selected_month: period === "12m" ? selectedMonth : null,
        }),

        supabase
          .from("orders")
          .select(
            `
              id,
              order_number,
              game_name,
              player_id,
              total_amount,
              payment_status,
              order_status,
              created_at
            `,
          )
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      if (dashboardResult.error) {
        throw dashboardResult.error;
      }

      if (recentResult.error) {
        throw recentResult.error;
      }

      setDashboardData(dashboardResult.data);
      setRecentOrders(recentResult.data || []);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      hasLoaded.current = true;
      setLoading(false);
      setRefreshing(false);
    }
  }, [period, selectedMonth]);

  // Initial load and reload when the selected period/month changes.
  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Refresh every 60 seconds and when returning to the browser tab.
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadDashboard();
      }
    }, 60000);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        loadDashboard();
      }
    }

    function handleWindowFocus() {
      if (document.visibilityState === "visible") {
        loadDashboard();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleWindowFocus);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [loadDashboard]);

  const statistics = dashboardData?.statistics || {};
  const today = dashboardData?.today || {};
  const salesChart = dashboardData?.sales_chart || [];
  const dailyBreakdown = dashboardData?.daily_breakdown || [];
  const bestSellers = dashboardData?.best_sellers || [];

  const selectedDayData = useMemo(
    () => dailyBreakdown.find((item) => item.date === selectedDay) || null,
    [dailyBreakdown, selectedDay],
  );

  const chartTotal = salesChart.reduce(
    (sum, item) => sum + Number(item.sales || 0),
    0,
  );

  const quickActions = [
    {
      title: "Manage Orders",
      description: "Review and process customer orders",
      icon: ShoppingBag,
      path: "/admin/orders",
      color: "text-brand",
      background: "bg-brand/10",
    },
    {
      title: "Manage Products",
      description: "Update diamond packages and prices",
      icon: Package,
      path: "/admin/products",
      color: "text-blue-500",
      background: "bg-blue-500/10",
    },
    {
      title: "Payment Methods",
      description: "Manage customer payment options",
      icon: Banknote,
      path: "/admin/payment-methods",
      color: "text-emerald-500",
      background: "bg-emerald-500/10",
    },
  ];

  function handlePeriodChange(nextPeriod) {
    setPeriod(nextPeriod);
    setSelectedDay(null);
  }

  function handleMonthChange(nextMonth) {
    setSelectedMonth(nextMonth);
    setSelectedDay(null);
  }

  return (
    <div className="space-y-8">
      {/* Dashboard heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold">{t("admin.dashboard.overview")}</h2>
          <p className="mt-1 text-sm text-muted">
            {t("admin.dashboard.intro")}
          </p>

          {lastUpdated && (
            <p className="mt-2 text-xs text-muted">
              {t("admin.dashboard.lastUpdated", { date: formatDate(lastUpdated) })}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={refreshing}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          {t("admin.dashboard.refresh")}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
          <p className="font-semibold">{t("admin.dashboard.refreshError")}</p>
          <p className="mt-1">{error}</p>
          <button
            type="button"
            onClick={loadDashboard}
            className="mt-3 font-semibold underline"
          >
            {t("admin.dashboard.tryAgain")}
          </button>
        </div>
      )}

      {/* Today's summary */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-bold">{t("admin.dashboard.todaySummary")}</h3>
          <p className="mt-1 text-sm text-muted">
            Your shop's performance today · Myanmar time
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="card flex items-center gap-4">
            <div className="rounded-xl bg-brand/10 p-3">
              <CalendarDays size={24} className="text-brand" />
            </div>

            <div className="min-w-0">
              <p className="text-sm text-muted">{t("admin.dashboard.ordersToday")}</p>
              <p className="mt-1 text-2xl font-extrabold">
                {loading ? "..." : Number(today.orders || 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="card flex items-center gap-4">
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <Banknote size={24} className="text-emerald-500" />
            </div>

            <div className="min-w-0">
              <p className="text-sm text-muted">{t("admin.dashboard.salesToday")}</p>
              <p className="mt-1 text-2xl font-extrabold">
                {loading ? "..." : formatMMK(today.verified_sales)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Overall statistics */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-bold">{t("admin.dashboard.overallStats")}</h3>
          <p className="mt-1 text-sm text-muted">
            {t("admin.dashboard.statsDescription")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {overallCards.map((card) => {
            const Icon = card.icon;
            const value = statistics[card.key] || 0;

            return (
              <div key={card.key} className="card flex items-center gap-4">
                <div className={`rounded-xl p-3 ${card.background}`}>
                  <Icon size={24} className={card.color} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-muted">{t(`admin.dashboard.cards.${card.key}`, { defaultValue: card.title })}</p>
                  <p className="mt-1 text-xl font-extrabold">
                    {loading
                      ? "..."
                      : card.isMoney
                        ? formatMMK(value)
                        : Number(value).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sales overview */}
      <section className="card space-y-5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">{t("admin.dashboard.salesOverview")}</h3>
            <p className="mt-1 text-sm text-muted">
              {t("admin.dashboard.salesDescription")}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PERIODS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => handlePeriodChange(item.value)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  period === item.value
                    ? "bg-brand text-white"
                    : "bg-surface-secondary text-muted hover:text-main"
                }`}
              >
                {t(`admin.dashboard.${item.key}`)}
              </button>
            ))}
          </div>
        </div>

        {period === "12m" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-secondary p-3">
            <div>
              <p className="text-sm font-semibold">{t("admin.dashboard.inspectMonth")}</p>
              <p className="mt-1 text-xs text-muted">
                {t("admin.dashboard.monthHint")}
              </p>
            </div>

            <input
              type="month"
              value={selectedMonth}
              min={getEarliestChartMonth()}
              max={getCurrentYangonMonth()}
              onChange={(event) => handleMonthChange(event.target.value)}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-main"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{t("admin.dashboard.verifiedSales")}</p>
            <p className="mt-1 text-2xl font-extrabold">
              {loading ? "..." : formatMMK(chartTotal)}
            </p>
            <p className="mt-1 text-xs text-muted">
              {period === "12m"
                ? t("admin.dashboard.totalMonths")
                : t("admin.dashboard.totalDays", { count: period === "7d" ? 7 : 30 })}
            </p>
          </div>

          <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-500">
            <TrendingUp size={14} className="mr-1 inline" />
            {t(`admin.dashboard.${PERIODS.find((item) => item.value === period)?.key}`)}
          </span>
        </div>

        <div className="h-[280px] w-full">
          {loading ? (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              {t("admin.dashboard.loadingChart")}
            </div>
          ) : salesChart.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              {t("admin.dashboard.noChartData")}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={salesChart}
                margin={{ top: 10, right: 12, left: 8, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  opacity={0.12}
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => formatChartDate(value, period)}
                  tick={{ fill: "currentColor", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={period === "30d" ? 25 : 15}
                />

                <YAxis
                  tickFormatter={(value) => Number(value).toLocaleString()}
                  tick={{ fill: "currentColor", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={65}
                />

                <Tooltip
                  formatter={(value) => [formatMMK(value), t("admin.dashboard.verifiedSales")]}
                  labelFormatter={(label) => formatChartDate(label, period)}
                  contentStyle={{
                    background: "var(--color-surface, #ffffff)",
                    border: "1px solid var(--color-border, #e5e7eb)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="sales"
                    name={t("admin.dashboard.verifiedSales")}
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={period === "7d" ? { r: 3 } : false}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <p className="text-xs text-muted">
          Sales are grouped by payment verification date in Asia/Yangon time.
        </p>

        {/* Daily sales breakdown */}
        <div className="border-t border-border pt-5">
          <div className="mb-4">
            <h4 className="font-bold">{t("admin.dashboard.dailyBreakdown")}</h4>
            <p className="mt-1 text-xs text-muted">
              {period === "12m"
                ? `Daily activity for ${formatChartDate(selectedMonth, "12m")}`
                : period === "7d"
                  ? "Daily activity for the last 7 days"
                  : "Daily activity for the last 30 days"}
            </p>
          </div>

          {loading ? (
            <div className="py-8 text-center text-sm text-muted">
              Loading daily breakdown...
            </div>
          ) : dailyBreakdown.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted">
              No daily activity available for this period.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-surface-secondary text-muted">
                    <tr>
                      <th className="rounded-l-lg px-4 py-3 font-semibold">
                        Date
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Orders
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        {t("admin.dashboard.verifiedSales")}
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Pending
                      </th>
                      <th className="rounded-r-lg px-4 py-3 text-right font-semibold">
                        Rejected
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {dailyBreakdown.map((day) => {
                      const isSelected = selectedDay === day.date;

                      return (
                        <tr
                          key={day.date}
                          className={`cursor-pointer transition hover:bg-surface-secondary/60 ${
                            isSelected ? "bg-brand/5" : ""
                          }`}
                          onClick={() =>
                            setSelectedDay(isSelected ? null : day.date)
                          }
                        >
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setSelectedDay(isSelected ? null : day.date);
                              }}
                              className={`font-semibold hover:text-brand ${
                                isSelected ? "text-brand" : ""
                              }`}
                            >
                              {formatDayLabel(day.date)}
                            </button>
                            {isSelected && (
                              <span className="ml-2 text-xs text-brand">
                                Selected
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3 text-right tabular-nums">
                            {Number(day.orders || 0).toLocaleString()}
                          </td>

                          <td className="px-4 py-3 text-right font-semibold tabular-nums">
                            {formatMMK(day.verified_sales)}
                          </td>

                          <td className="px-4 py-3 text-right tabular-nums">
                            {Number(
                              day.pending_verification || 0,
                            ).toLocaleString()}
                          </td>

                          <td className="px-4 py-3 text-right tabular-nums">
                            <span
                              className={
                                Number(day.rejected_payments || 0) > 0
                                  ? "font-semibold text-red-500"
                                  : ""
                              }
                            >
                              {Number(
                                day.rejected_payments || 0,
                              ).toLocaleString()}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-xs text-muted">
                Select a date to inspect its activity. Orders use their creation
                date; payment figures use their submission or review date.
              </p>

              {/* Selected day details */}
              {selectedDayData && (
                <div className="mt-4 rounded-xl border border-brand/20 bg-brand/5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-bold">
                        {formatDayLabel(selectedDayData.date)}
                      </h4>
                      <p className="mt-1 text-xs text-muted">
                        Daily activity details · Myanmar time
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedDay(null)}
                      className="rounded-lg p-2 text-muted transition hover:bg-surface-secondary hover:text-main"
                      aria-label="Close daily details"
                    >
                      <XCircle size={18} />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                      {
                        label: "Orders Created",
                        value: selectedDayData.orders,
                      },
                      {
                        label: t("admin.dashboard.verifiedSales"),
                        value: formatMMK(selectedDayData.verified_sales),
                      },
                      {
                        label: "Approved Payments",
                        value: selectedDayData.approved_payments,
                      },
                      {
                        label: "Pending Verification",
                        value: selectedDayData.pending_verification,
                      },
                      {
                        label: "Rejected Payments",
                        value: selectedDayData.rejected_payments,
                      },
                      {
                        label: "Completed Orders",
                        value: selectedDayData.completed_orders,
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-lg bg-surface p-3"
                      >
                        <p className="text-xs text-muted">{item.label}</p>
                        <p className="mt-1 font-bold">
                          {typeof item.value === "number"
                            ? item.value.toLocaleString()
                            : item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Best-selling packages */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
          <div>
          <h3 className="text-lg font-bold">{t("admin.dashboard.bestSelling")}</h3>
            <p className="mt-1 text-xs text-muted">
              Top 5 packages based on verified orders
            </p>
          </div>

          <span className="rounded-lg bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand">
            <Layers size={14} className="mr-1 inline" />
            Top 5
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-muted">
            Loading packages...
          </div>
        ) : bestSellers.length === 0 ? (
          <div className="p-8 text-center">
            <Package size={32} className="mx-auto text-muted" />
            <p className="mt-3 font-semibold">{t("admin.dashboard.noSales")}</p>
            <p className="mt-1 text-sm text-muted">
              Best-selling packages will appear here after payments are
              approved.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {bestSellers.map((product, index) => (
              <div
                key={`${product.sku || product.package_name}-${index}`}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-sm font-bold">
                    #{index + 1}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {product.package_name}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {Number(product.diamond_amount).toLocaleString()} Diamonds
                      {product.sku ? ` · ${product.sku}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-5 text-right">
                  <div>
                    <p className="text-xs text-muted">{t("admin.dashboard.unitsSold")}</p>
                    <p className="mt-1 font-bold">
                      {Number(product.units_sold || 0).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">{t("admin.dashboard.verifiedSales")}</p>
                    <p className="mt-1 font-bold">
                      {formatMMK(product.sales_value)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent orders */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
          <div>
            <h3 className="text-lg font-bold">{t("admin.dashboard.recentOrders")}</h3>
            <p className="mt-1 text-xs text-muted">
              Your five latest customer orders
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="flex items-center gap-1 text-sm font-semibold text-brand hover:opacity-80"
          >
            View All
            <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-muted">
            Loading orders...
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="p-8 text-center">
            <ShoppingBag size={32} className="mx-auto text-muted" />
            <p className="mt-3 font-semibold">{t("admin.dashboard.noOrders")}</p>
            <p className="mt-1 text-sm text-muted">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-surface-secondary text-muted">
                <tr>
                  <th className="px-5 py-4 font-semibold">{t("admin.dashboard.orderNumber")}</th>
                  <th className="px-5 py-4 font-semibold">{t("admin.dashboard.gameName")}</th>
                  <th className="px-5 py-4 font-semibold">{t("admin.dashboard.amount")}</th>
                  <th className="px-5 py-4 font-semibold">{t("admin.dashboard.payment")}</th>
                  <th className="px-5 py-4 font-semibold">{t("admin.dashboard.orderStatus")}</th>
                  <th className="px-5 py-4 font-semibold">{t("admin.dashboard.date")}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-surface-secondary/50"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/orders/${order.id}`)}
                        className="font-semibold text-brand hover:underline"
                      >
                        {order.order_number}
                      </button>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">{order.game_name}</p>
                      <p className="mt-1 text-xs text-muted">
                        ID: {order.player_id}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold">
                      {formatMMK(order.total_amount)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(order.payment_status)}`}
                      >
                        {formatStatus(order.payment_status)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(order.order_status)}`}
                      >
                        {formatStatus(order.order_status)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-muted">
                      {formatDate(order.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Quick actions */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-bold">{t("admin.dashboard.quickActions")}</h3>
          <p className="mt-1 text-sm text-muted">
            Quickly access your shop management pages
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.path}
                type="button"
                onClick={() => navigate(action.path)}
                className="card flex items-center gap-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className={`rounded-xl p-3 ${action.background}`}>
                  <Icon size={22} className={action.color} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-bold">{action.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {action.description}
                  </p>
                </div>

                <ArrowRight size={18} className="shrink-0 text-muted" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
