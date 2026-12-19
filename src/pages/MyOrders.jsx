import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Package,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  Gamepad2,
  Clock,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  ShoppingBag,
  Eye,
  X,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

const orderStatusStyles = {
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  completed: "bg-green-500/10 text-green-600 border-green-500/20",
};

const paymentStatusStyles = {
  pending_verification: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  verified: "bg-green-500/10 text-green-600 border-green-500/20",
  rejected: "bg-red-500/10 text-red-500 border-red-500/20",
};

const formatStatus = (status, t) => {
  if (!status) return t("ordersPage.unknown");

  const fallback = status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return t(`ordersPage.status_${status}`, { defaultValue: fallback });
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatMoney = (amount, currency) => {
  const value = Number(amount || 0);

  return `${currency || ""} ${value.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`.trim();
};

const getLocalDateKey = (date) => {
  const d = new Date(date);

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getStartOfWeek = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);

  const day = d.getDay();
  const difference = day === 0 ? 6 : day - 1;

  d.setDate(d.getDate() - difference);

  return d;
};

const formatGroupDate = (dateKey, t) => {
  const today = new Date();
  const yesterday = new Date();

  yesterday.setDate(yesterday.getDate() - 1);

  if (dateKey === getLocalDateKey(today)) {
    return t("ordersPage.todayDate");
  }

  if (dateKey === getLocalDateKey(yesterday)) {
    return t("ordersPage.yesterdayDate");
  }

  const [year, month, day] = dateKey.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

function StatusBadge({ status, styles, t }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-surface-secondary text-muted border-theme"
      }`}
    >
      {formatStatus(status, t)}
    </span>
  );
}

function MyOrders() {
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [expandedOrders, setExpandedOrders] = useState([]);
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [proofLoading, setProofLoading] = useState(null);
  const [proofError, setProofError] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate("/log-in", { replace: true });
      return;
    }

    const loadOrders = async () => {
      setPageLoading(true);
      setErrorMessage("");

      try {
        const { data, error } = await supabase
          .from("orders")
          .select(
            `
            id,
            order_number,
            game_name,
            player_id,
            server_id,
            total_diamonds,
            subtotal,
            total_amount,
            currency,
            payment_method_name,
            payment_status,
            order_status,
            created_at,
            completed_at,
            order_items (
              id,
              product_name,
              product_sku,
              diamond_amount,
              quantity,
              unit_price,
              line_total
            ),
            order_status_history (
              id,
              previous_status,
              new_status,
              note,
              created_at
            )
          `,
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        setOrders(data || []);
      } catch (error) {
        console.error("Unable to load orders:", error);
        setErrorMessage(t("ordersPage.loadFailure"));
      } finally {
        setPageLoading(false);
      }
    };

    loadOrders();
  }, [user, authLoading, navigate]);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const todayKey = getLocalDateKey(now);

    return orders.filter((order) => {
      const orderDate = new Date(order.created_at);
      const orderDateKey = getLocalDateKey(order.created_at);

      if (dateFilter === "today") {
        return orderDateKey === todayKey;
      }

      if (dateFilter === "week") {
        const startOfWeek = getStartOfWeek(now);
        return orderDate >= startOfWeek;
      }

      if (dateFilter === "month") {
        return (
          orderDate.getFullYear() === now.getFullYear() &&
          orderDate.getMonth() === now.getMonth()
        );
      }

      if (dateFilter === "date") {
        return selectedDate && orderDateKey === selectedDate;
      }

      return true;
    });
  }, [orders, dateFilter, selectedDate]);

  const groupedOrders = useMemo(() => {
    return filteredOrders.reduce((groups, order) => {
      const dateKey = getLocalDateKey(order.created_at);

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }

      groups[dateKey].push(order);

      return groups;
    }, {});
  }, [filteredOrders]);

  const toggleOrder = (orderId) => {
    setExpandedOrders((current) =>
      current.includes(orderId)
        ? current.filter((id) => id !== orderId)
        : [...current, orderId],
    );
  };

  const viewPaymentProof = async (order) => {
    setProofLoading(order.id);
    setProofError(null);

    try {
      const { data, error } = await supabase.functions.invoke(
        "view-payment-proof",
        {
          body: {
            orderNumber: order.order_number,
          },
        },
      );

      if (error) throw error;

      if (!data?.success || !data?.signedUrl) {
        throw new Error(data?.message || t("ordersPage.paymentProofError"));
      }

      setProofPreview({
        url: data.signedUrl,
        orderNumber: order.order_number,
      });
    } catch (error) {
      console.error("Unable to view payment proof:", error);

      setProofError({
        orderId: order.id,
        message:
          error.message || t("ordersPage.paymentProofError"),
      });
    } finally {
      setProofLoading(null);
    }
  };
  if (authLoading || pageLoading) {
    return (
      <div className="min-h-screen bg-theme text-content">
        <Navbar />
        <main className="mx-auto max-w-5xl px-5 pt-32 pb-16">
          <div className="animate-pulse space-y-5">
            <div className="h-8 w-48 rounded-lg bg-surface-secondary" />
            <div className="h-40 rounded-3xl bg-surface-secondary" />
            <div className="h-40 rounded-3xl bg-surface-secondary" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-theme text-content transition-colors duration-300">
      <Navbar />

      <main className="mx-auto max-w-5xl px-5 pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="mb-8">
          <span className="section-badge">{t("ordersPage.accountLabel")}</span>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{t("ordersPage.title")}</h1>
          <p className="mt-3 text-muted">
            {t("ordersPage.description")}
          </p>
        </div>

        {orders.length > 0 && (
          <div className="mb-7 rounded-2xl border border-theme bg-surface p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">{t("ordersPage.filter")}</h2>
                <p className="mt-1 text-xs text-muted">{t("ordersPage.filterDescription")}</p>
              </div>

              <span className="text-xs font-medium text-muted">
                {filteredOrders.length}{" "}
                {t("ordersPage.orderCount", { count: filteredOrders.length })}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { value: "all", label: t("ordersPage.all") },
                { value: "today", label: t("ordersPage.today") },
                { value: "week", label: t("ordersPage.week") },
                { value: "month", label: t("ordersPage.month") },
              ].map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => {
                    setDateFilter(filter.value);
                    setShowDatePicker(false);
                  }}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    dateFilter === filter.value
                      ? "border-brand bg-brand text-white"
                      : "border-theme bg-surface-secondary text-muted hover:text-content"
                  }`}
                >
                  {filter.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setShowDatePicker((current) => !current);
                  setDateFilter("date");
                  setSelectedDate("");
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  dateFilter === "date"
                    ? "border-brand bg-brand text-white"
                    : "border-theme bg-surface-secondary text-muted hover:text-content"
                }`}
              >
                <CalendarDays size={14} />
                {t("ordersPage.pickDate")}
              </button>
            </div>

            {showDatePicker && (
              <div className="mt-4 flex flex-col gap-3 border-t border-theme pt-4 sm:flex-row sm:items-center">
                <label
                  htmlFor="order-date-filter"
                  className="text-sm font-medium"
                >
                  {t("ordersPage.chooseDate")}
                </label>

                <input
                  id="order-date-filter"
                  type="date"
                  value={selectedDate}
                  max={getLocalDateKey(new Date())}
                  onChange={(event) => {
                    setSelectedDate(event.target.value);
                    setDateFilter("date");
                  }}
                  className="rounded-xl border border-theme bg-surface-secondary px-4 py-2 text-sm text-content outline-none focus:border-brand"
                />
              </div>
            )}
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {errorMessage}
          </div>
        )}

        {!errorMessage && orders.length === 0 && (
          <div className="rounded-3xl border border-theme bg-surface px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <ShoppingBag size={30} />
            </div>
            <h2 className="mt-5 text-xl font-bold">{t("ordersPage.emptyTitle")}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              {t("ordersPage.emptyDescription")}
            </p>
            <button
              type="button"
              onClick={() => navigate("/diamonds")}
              className="mt-6 rounded-full bg-brand px-7 py-3 text-sm font-bold text-white transition hover:bg-brand-hover"
            >
              {t("ordersPage.browseDiamonds")}
            </button>
          </div>
        )}

        {orders.length > 0 && filteredOrders.length === 0 && (
          <div className="mb-6 rounded-2xl border border-theme bg-surface px-6 py-10 text-center">
            <CalendarDays size={32} className="mx-auto mb-3 text-muted" />
            <h3 className="font-bold text-content">{t("ordersPage.notFound")}</h3>
            <p className="mt-2 text-sm text-muted">
              {t("ordersPage.noOrdersForDate")}
            </p>
            <button
              type="button"
              onClick={() => {
                setDateFilter("all");
                setSelectedDate("");
                setShowDatePicker(false);
              }}
              className="mt-4 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {t("ordersPage.showAll")}
            </button>
          </div>
        )}
        <div className="space-y-8">
          {Object.entries(groupedOrders).map(([dateKey, dayOrders]) => (
            <div key={dateKey}>
              <div className="mb-4 flex items-center gap-3">
                <h2 className="text-sm font-bold text-content">
                  {formatGroupDate(dateKey, t)}
                </h2>
                <span className="rounded-full bg-surface-secondary px-2.5 py-1 text-xs text-muted">
                  {dayOrders.length}{" "}
                  {t("ordersPage.orderCount", { count: dayOrders.length })}
                </span>
                <div className="h-px flex-1 bg-theme" />
              </div>

              <div className="space-y-4">
                {dayOrders.map((order) => {
                  const isExpanded = expandedOrders.includes(order.id);

                  const items = order.order_items || [];
                  const history = [...(order.order_status_history || [])].sort(
                    (a, b) => new Date(a.created_at) - new Date(b.created_at),
                  );

                  return (
                    <section
                      key={order.id}
                      className="overflow-hidden rounded-3xl border border-theme bg-surface shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => toggleOrder(order.id)}
                        aria-expanded={isExpanded}
                        className="w-full p-5 text-left transition hover:bg-surface-secondary/50 sm:p-6"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-start gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                              <Package size={24} />
                            </div>

                            <div className="min-w-0">
                              <h2 className="break-all font-bold">
                                {order.order_number}
                              </h2>
                              <p className="mt-1 flex items-center gap-2 text-xs text-muted">
                                <CalendarDays size={14} />
                                {formatDate(order.created_at)}
                              </p>
                              <p className="mt-1 text-sm text-muted">
                                {order.total_diamonds.toLocaleString()} Diamonds
                                {" · "}
                                {items.length}{" "}
                                {items.length === 1 ? "item" : "items"}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                            <StatusBadge
                              status={order.order_status}
                              styles={orderStatusStyles}
                              t={t}
                            />
                            <StatusBadge
                              status={order.payment_status}
                              styles={paymentStatusStyles}
                              t={t}
                            />
                            <div className="ml-auto flex items-center gap-2 sm:ml-2">
                              <span className="font-bold text-brand">
                                {formatMoney(
                                  order.total_amount,
                                  order.currency,
                                )}
                              </span>
                              {isExpanded ? (
                                <ChevronUp size={20} className="text-muted" />
                              ) : (
                                <ChevronDown size={20} className="text-muted" />
                              )}
                            </div>
                          </div>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-theme px-5 py-6 sm:px-6">
                          <div className="grid gap-6 sm:grid-cols-2">
                            <div>
                              <h3 className="mb-3 flex items-center gap-2 font-bold">
                                <Gamepad2 size={18} className="text-brand" />
                                {t("ordersPage.gameInformation")}
                              </h3>
                              <div className="space-y-2 rounded-2xl bg-surface-secondary p-4 text-sm">
                                <p>
                                  <span className="text-muted">{t("ordersPage.game")}: </span>
                                  {order.game_name}
                                </p>
                                <p>
                                  <span className="text-muted">
                                    {t("checkout.playerId")}: {" "}
                                  </span>
                                  {order.player_id}
                                </p>
                                <p>
                                  <span className="text-muted">
                                    {t("checkout.serverId")}: {" "}
                                  </span>
                                  {order.server_id}
                                </p>
                              </div>
                            </div>

                            <div>
                              <h3 className="mb-3 font-bold">
                                {t("ordersPage.paymentSummary")}
                              </h3>
                              <div className="space-y-2 rounded-2xl bg-surface-secondary p-4 text-sm">
                                <div className="flex justify-between gap-3">
                                  <span className="text-muted">
                                    {t("ordersPage.paymentMethod")}
                                  </span>
                                  <span className="text-right font-medium">
                                    {order.payment_method_name || t("ordersPage.notAvailable")}
                                  </span>
                                </div>
                                <div className="flex justify-between gap-3">
                                  <span className="text-muted">{t("ordersPage.subtotal")}</span>
                                  <span>
                                    {formatMoney(
                                      order.subtotal,
                                      order.currency,
                                    )}
                                  </span>
                                </div>
                                <div className="flex justify-between gap-3 border-t border-theme pt-2 font-bold">
                                  <span>{t("ordersPage.total")}</span>
                                  <span className="text-brand">
                                    {formatMoney(
                                      order.total_amount,
                                      order.currency,
                                    )}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => viewPaymentProof(order)}
                                  disabled={proofLoading === order.id}
                                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-brand/30 bg-brand/10 px-4 py-3 text-sm font-semibold text-brand transition hover:bg-brand/20 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {proofLoading === order.id ? (
                                    <LoaderCircle
                                      size={17}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Eye size={17} />
                                  )}
                                  {proofLoading === order.id
                                    ? t("ordersPage.loadingPaymentProof")
                                    : t("ordersPage.viewPaymentProof")}
                                </button>

                                {proofError?.orderId === order.id && (
                                  <p className="mt-2 text-xs text-red-500">
                                    {proofError.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="mt-7">
                            <h3 className="mb-3 font-bold">{t("ordersPage.purchasedItems")}</h3>

                            {items.length === 0 ? (
                              <p className="rounded-xl bg-surface-secondary p-4 text-sm text-muted">
                                {t("ordersPage.noItemDetails")}
                              </p>
                            ) : (
                              <div className="space-y-3">
                                {items.map((item) => (
                                  <div
                                    key={item.id}
                                    className="flex flex-col gap-2 rounded-2xl border border-theme p-4 sm:flex-row sm:items-center sm:justify-between"
                                  >
                                    <div>
                                      <p className="font-semibold">
                                        {item.product_name}
                                      </p>
                                      <p className="mt-1 text-xs text-muted">
                                        {item.diamond_amount.toLocaleString()}{" "}
                                        {t("diamonds.diamonds")}
                                        {" · "}
                                        {t("ordersPage.quantity")}: {item.quantity}
                                      </p>
                                    </div>
                                    <div className="text-sm sm:text-right">
                                      <p className="font-semibold">
                                        {formatMoney(
                                          item.line_total,
                                          order.currency,
                                        )}
                                      </p>
                                      <p className="text-xs text-muted">
                                        {formatMoney(
                                          item.unit_price,
                                          order.currency,
                                        )}
                                        {` ${t("ordersPage.each")}`}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="mt-7">
                            <h3 className="mb-3 flex items-center gap-2 font-bold">
                              <Clock size={18} className="text-brand" />
                              {t("ordersPage.statusHistory")}
                            </h3>

                            {history.length === 0 ? (
                              <p className="rounded-xl bg-surface-secondary p-4 text-sm text-muted">
                                {t("ordersPage.noStatusHistory")}
                              </p>
                            ) : (
                              <div className="space-y-4">
                                {history.map((entry, index) => (
                                  <div key={entry.id} className="flex gap-3">
                                    <div className="mt-0.5 shrink-0">
                                      {entry.new_status === "completed" ? (
                                        <CheckCircle2
                                          size={19}
                                          className="text-green-500"
                                        />
                                      ) : entry.new_status === "rejected" ? (
                                        <XCircle
                                          size={19}
                                          className="text-red-500"
                                        />
                                      ) : (
                                        <Clock
                                          size={19}
                                          className="text-amber-500"
                                        />
                                      )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                      <p className="text-sm font-semibold">
                                        {formatStatus(entry.new_status, t)}
                                      </p>
                                      <p className="mt-1 text-xs text-muted">
                                        {formatDate(entry.created_at)}
                                      </p>
                                      {entry.note && (
                                        <p className="mt-2 text-sm text-muted">
                                          {entry.note}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {order.completed_at && (
                            <p className="mt-6 text-sm text-green-600">
                              {t("ordersPage.completedOn", { date: formatDate(order.completed_at) })}
                            </p>
                          )}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </main>
      {proofPreview && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setProofPreview(null)}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-theme bg-surface shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-theme p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="font-bold">{t("ordersPage.paymentProof")}</h2>
                <p className="mt-1 break-all text-xs text-muted">
                  {t("trackOrder.orderNumberLabel")}: {proofPreview.orderNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setProofPreview(null)}
                aria-label={t("ordersPage.closePaymentProof")}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-secondary text-muted transition hover:text-content"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-auto p-4 sm:p-6">
              <img
                src={proofPreview.url}
                alt={`${t("ordersPage.paymentProof")} ${proofPreview.orderNumber}`}
                className="mx-auto h-auto max-h-[65vh] w-auto max-w-full rounded-xl object-contain"
              />

              <p className="mt-4 text-center text-xs text-muted">
                {t("ordersPage.securePreviewExpires")}
              </p>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <Footer />
    </div>
  );
}

export default MyOrders;
