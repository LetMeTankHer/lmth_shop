import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Search,
  Package,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Circle,
  RefreshCw,
  Gamepad2,
  Server,
  AlertCircle,
  Eye,
  X,
  LoaderCircle,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { supabase } from "../lib/supabase";

function formatDate(value, language = "en") {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatAmount(amount, currency = "MMK") {
  return `${Number(amount || 0).toLocaleString("en-US")} ${currency}`;
}

function formatStatus(status, t) {
  if (!status) return t("ordersPage.unknown");

  const fallback = status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
  return t(`ordersPage.status_${status}`, { defaultValue: fallback });
}

function getStatusStyle(status) {
  switch (status) {
    case "completed":
    case "verified":
      return "bg-green-500/10 text-green-600 dark:text-green-400";

    case "processing":
    case "pending_verification":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";

    case "cancelled":
    case "rejected":
      return "bg-red-500/10 text-red-600 dark:text-red-400";

    default:
      return "bg-surface-secondary text-muted";
  }
}

function StatusBadge({ status }) {
  const { t } = useTranslation();
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
        status,
      )}`}
    >
      {formatStatus(status, t)}
    </span>
  );
}

function OrderResult({
  result,
  onViewPaymentProof,
  proofLoading,
  proofMessage,
}) {
  const { t, i18n } = useTranslation();
  const { order, items = [], history = [] } = result;

  const steps = [
    {
      key: "pending",
      title: t("trackOrder.steps.submitted"),
      description: t("trackOrder.steps.submittedDescription"),
    },
    {
      key: "processing",
      title: t("trackOrder.steps.processing"),
      description: t("trackOrder.steps.processingDescription"),
    },
    {
      key: "completed",
      title: t("trackOrder.steps.completed"),
      description: t("trackOrder.steps.completedDescription"),
    },
  ];

  const currentIndex = steps.findIndex(
    (step) => step.key === order.orderStatus,
  );

  const isCancelled = order.orderStatus === "cancelled";

  const getStepDate = (status) => {
    const event = history.find((item) => item.new_status === status);

    return event?.created_at ? formatDate(event.created_at, i18n.resolvedLanguage) : null;
  };

  return (
    <section className="card mt-6 space-y-6">
      {/* Order Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={21} className="shrink-0 text-emerald-500" />

          <h2 className="font-bold">{t("trackOrder.orderFound")}</h2>
        </div>

        <StatusBadge status={order.orderStatus} />
      </div>

      {/* Order Number */}
      <div className="rounded-2xl border border-brand/10 bg-surface-secondary p-4">
        <p className="text-xs font-semibold text-muted">{t("trackOrder.orderNumberLabel")}</p>

        <p className="mt-1 break-all text-base font-extrabold text-brand">
          {order.orderNumber}
        </p>

        <p className="mt-2 text-xs text-muted">
          {t("trackOrder.placedOn", { date: formatDate(order.createdAt, i18n.resolvedLanguage) })}
        </p>
      </div>

      {/* Game Information */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <Gamepad2 size={20} className="mt-0.5 shrink-0 text-brand" />

          <div>
            <p className="text-xs text-muted">{t("checkout.gameName")}</p>
            <p className="mt-1 text-sm font-bold">{order.gameName || "—"}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Server size={20} className="mt-0.5 shrink-0 text-brand" />

          <div>
            <p className="text-xs text-muted">{t("checkout.playerId")} / {t("checkout.serverId")}</p>

            <p className="mt-1 text-sm font-bold">
              {order.playerId || "—"} / {order.serverId || "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border" />

      {/* Order Items */}
      <div>
        <h3 className="mb-4 flex items-center gap-2 font-bold">
          <Package size={19} className="text-brand" />
          {t("trackOrder.items")}
        </h3>

        <div className="space-y-3">
          {items.map((item, index) => (
            <div
              key={`${item.product_sku || item.product_name}-${index}`}
              className="flex items-center justify-between gap-3 rounded-xl bg-surface-secondary p-3"
            >
              <div className="min-w-0">
                <p className="break-words text-sm font-bold">
                  {item.product_name}
                </p>

                <p className="mt-1 text-xs text-muted">
                  {Number(item.diamond_amount).toLocaleString(i18n.resolvedLanguage === "my" ? "my-MM" : "en-US")} {t("diamonds.diamonds")}
                  {" × "}
                  {item.quantity}
                </p>
              </div>

              <p className="shrink-0 text-sm font-bold">
                {formatAmount(item.line_total, order.currency)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Order Total */}
      <div className="rounded-2xl border border-brand/10 bg-surface-secondary p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-muted">{t("trackOrder.preview.diamonds")}</p>

          <p className="font-bold">
            {Number(order.totalDiamonds || 0).toLocaleString("en-US")}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-muted">{t("trackOrder.preview.totalAmount")}</p>

          <p className="text-lg font-extrabold text-brand">
            {formatAmount(order.totalAmount, order.currency)}
          </p>
        </div>
      </div>

      <div className="border-t border-border" />

      {/* Payment Information */}
      <div>
        <h3 className="mb-4 font-bold">{t("trackOrder.paymentInformation")}</h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted">{t("ordersPage.paymentMethod")}</p>

            <p className="mt-1 text-sm font-bold">
              {order.paymentMethodName || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">{t("trackOrder.preview.paymentStatus")}</p>

            <div className="mt-2">
              <StatusBadge status={order.paymentStatus} />
            </div>
          </div>
        </div>
      </div>

      {/* View Payment Proof */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={onViewPaymentProof}
          disabled={proofLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand/30 bg-brand/10 px-4 py-3 text-sm font-bold text-brand transition hover:bg-brand/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {proofLoading ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Eye size={18} />
          )}

          {proofLoading ? t("ordersPage.loadingPaymentProof") : t("ordersPage.viewPaymentProof")}
        </button>

        {proofMessage && (
          <p
            role="alert"
            className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500"
          >
            {proofMessage}
          </p>
        )}
      </div>

      <div className="border-t border-border" />

      {/* Visual Order Progress */}
      <div>
        <h3 className="mb-6 font-bold">{t("trackOrder.preview.orderProgress")}</h3>

        <div className="space-y-0">
          {steps.map((step, index) => {
            const isReached = isCancelled
              ? history.some((event) => event.new_status === step.key) ||
                (index === 0 && history.length === 0)
              : index <= currentIndex;

            const isCurrent = !isCancelled && index === currentIndex;

            const isCompleted = !isCancelled && index < currentIndex;

            const isUpcoming = !isCancelled && index > currentIndex;

            const date = getStepDate(step.key);

            return (
              <div key={step.key} className="relative flex gap-4">
                {/* Timeline Line and Icon */}
                <div className="flex flex-col items-center">
                  <div
                    className={`z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                      isCompleted
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : isCurrent
                          ? "border-brand bg-brand/10 text-brand"
                          : isReached
                            ? "border-emerald-500 bg-emerald-500/10 text-emerald-500"
                            : "border-border bg-surface text-muted"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 size={19} />
                    ) : isCurrent ? (
                      <Clock3 size={18} />
                    ) : (
                      <Circle size={17} />
                    )}
                  </div>

                  {index !== steps.length - 1 && (
                    <div
                      className={`my-1 min-h-9 w-0.5 flex-1 ${
                        isCompleted ? "bg-emerald-500" : "bg-border"
                      }`}
                    />
                  )}
                </div>

                {/* Step Details */}
                <div className="min-w-0 flex-1 pb-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={`text-sm font-bold ${
                        isCurrent
                          ? "text-brand"
                          : isUpcoming
                            ? "text-muted"
                            : "text-content"
                      }`}
                    >
                      {step.title}
                    </p>

                    {isCurrent && (
                      <span className="status-pending">{t("trackOrder.current")}</span>
                    )}

                    {isCompleted && (
                      <span className="status-success">{t("trackOrder.done")}</span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-muted">{step.description}</p>

                  {date && (
                    <p className="mt-2 text-xs font-medium text-muted">
                      {date}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Cancelled Order */}
        {isCancelled && (
          <div className="mt-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
            <p className="text-sm font-bold text-red-500">{t("trackOrder.cancelled")}</p>

            <p className="mt-1 text-xs text-muted">
              {t("trackOrder.cancelledDescription")}
            </p>
          </div>
        )}
      </div>

      {/* Last Updated */}
      <div className="border-t border-border pt-4 text-center">
        <p className="text-xs text-muted">
          {t("trackOrder.lastUpdated", { date: formatDate(order.updatedAt, i18n.resolvedLanguage) })}
        </p>
      </div>
    </section>
  );
}

function TrackOrder() {
  const { t } = useTranslation();

  const [orderNumber, setOrderNumber] = useState("");
  const [trackingCode, setTrackingCode] = useState("");

  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [proofLoading, setProofLoading] = useState(false);
  const [proofMessage, setProofMessage] = useState("");
  const [proofPreview, setProofPreview] = useState(null);

  const handleSearch = async (event) => {
    event.preventDefault();

    if (loading) return;

    setMessage("");
    setResult(null);

    if (!orderNumber.trim() || !trackingCode.trim()) {
      setMessage(t("trackOrder.messages.orderFieldsRequired"));
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setResult(null);

      const { data, error } = await supabase.functions.invoke("track-order", {
        body: {
          orderNumber: orderNumber.trim(),
          trackingCode: trackingCode.trim(),
        },
      });

      if (error) {
        console.error("Track order request failed:", error);

        let errorMessage = t("trackOrder.serviceUnavailable");

        if (error.context instanceof Response) {
          try {
            const errorData = await error.context.clone().json();

            if (typeof errorData?.message === "string") {
              errorMessage = errorData.message;
            }
          } catch {
            // Keep the default error message.
          }

          if (error.context.status === 429) {
            errorMessage = t("trackOrder.proofTooManyAttempts");
          }
        }

        setMessage(errorMessage);
        return;
      }

      if (!data?.success || !data?.order) {
        setMessage(
          data?.message ||
            t("trackOrder.messages.orderNotFound"),
        );
        return;
      }

      setResult(data);
    } catch (error) {
      console.error("Track order error:", error);

      setMessage(
        t("trackOrder.serviceUnavailable"),
      );
    } finally {
      setLoading(false);
    }
  };
  const handleViewPaymentProof = async () => {
    if (proofLoading) return;

    setProofLoading(true);
    setProofMessage("");
    setProofPreview(null);

    try {
      const { data, error } = await supabase.functions.invoke(
        "view-payment-proof",
        {
          body: {
            orderNumber: orderNumber.trim(),
            trackingCode: trackingCode.trim(),
          },
        },
      );

      if (error) {
        console.error("Payment proof request failed:", error);

        let errorMessage = t("trackOrder.proofLoadError");

        if (error.context instanceof Response) {
          try {
            const errorData = await error.context.clone().json();

            if (typeof errorData?.message === "string") {
              errorMessage = errorData.message;
            }
          } catch {
            // Keep the default error message.
          }

          if (error.context.status === 429) {
            errorMessage = t("trackOrder.proofTooManyAttempts");
          }
        }

        throw new Error(errorMessage);
      }

      if (!data?.success || !data?.signedUrl) {
        throw new Error(
          data?.message || t("trackOrder.proofNotFound"),
        );
      }

      setProofPreview({
        url: data.signedUrl,
        orderNumber: result?.order?.orderNumber || orderNumber.trim(),
      });
    } catch (error) {
      console.error("Unable to view payment proof:", error);
      setProofMessage(
        error.message || t("trackOrder.proofLoadError"),
      );
    } finally {
      setProofLoading(false);
    }
  };
  const handleReset = () => {
    setResult(null);
    setMessage("");
    setOrderNumber("");
    setTrackingCode("");
  };

  return (
    <div className="min-h-screen bg-theme text-content">
      <Navbar />

      <main className="mx-auto max-w-2xl px-5 py-16 sm:py-24">
        {/* Page Heading */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <Package size={27} />
          </div>

          <p className="mt-5 text-sm font-bold uppercase tracking-widest text-brand">
            {t("trackOrder.badge")}
          </p>

          <h1 className="mt-2 text-3xl font-black sm:text-4xl">
            {t("trackOrder.title")}
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            {t("trackOrder.description")}
          </p>
        </div>

        {/* Search Form */}
        <section className="card mt-9 p-5 sm:p-6">
          <p className="mt-1 text-xs text-muted">
            {t("trackOrder.searchFormDescription")}
          </p>

          <form onSubmit={handleSearch} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="order-number"
                className="mb-2 block text-sm font-semibold"
              >
                {t("trackOrder.orderNumberLabel")}
              </label>

              <input
                id="order-number"
                type="text"
                value={orderNumber}
                onChange={(event) => setOrderNumber(event.target.value)}
                placeholder={t("trackOrder.orderNumberPlaceholder")}
                className="input-field"
                autoComplete="off"
                spellCheck={false}
                disabled={loading}
                required
              />
            </div>

            <div>
              <label
                htmlFor="tracking-code"
                className="mb-2 block text-sm font-semibold"
              >
                {t("trackOrder.trackingCodeLabel")}
              </label>

              <input
                id="tracking-code"
                type="password"
                value={trackingCode}
                onChange={(event) => setTrackingCode(event.target.value)}
                placeholder={t("trackOrder.trackingCodePlaceholder")}
                className="input-field"
                autoComplete="off"
                spellCheck={false}
                disabled={loading}
                required
              />

              <p className="mt-2 text-xs text-muted">
                {t("trackOrder.trackingCodeHint")}
              </p>
            </div>

            {message && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />

                <p>{message}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  {t("trackOrder.checking")}
                </>
              ) : (
                <>
                  <Search size={18} />
                  {t("trackOrder.searchButton")}
                </>
              )}
            </button>
          </form>
        </section>

        {/* Privacy Notice */}
        <div className="mt-5 flex gap-3 rounded-xl border border-theme bg-surface p-4">
          <ShieldCheck size={21} className="shrink-0 text-brand" />

          <div>
            <p className="text-sm font-bold">{t("trackOrder.privacyTitle")}</p>

            <p className="mt-1 text-xs leading-relaxed text-muted">
              {t("trackOrder.privacyDescription")}
            </p>
          </div>
        </div>

        {/* Actual Order Result */}
        {result && (
          <>
            <OrderResult
              result={result}
              onViewPaymentProof={handleViewPaymentProof}
              proofLoading={proofLoading}
              proofMessage={proofMessage}
            />

            <button
              type="button"
              onClick={handleReset}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-theme p-3 text-sm font-bold transition hover:border-brand hover:text-brand"
            >
              <Search size={17} />
              {t("trackOrder.trackAnother")}
            </button>
          </>
        )}
        {/* Payment Proof Preview */}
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
        {/* Browse Products */}
        <p className="mt-7 text-center text-sm text-muted">
          {t("trackOrder.noOrderYet")}{" "}
          <Link
            to="/diamonds"
            className="font-bold text-brand transition-colors hover:text-brand-hover"
          >
            {t("trackOrder.browseDiamonds")}
            <ArrowRight size={14} className="ml-1 inline" />
          </Link>
        </p>
      </main>

      <Footer />
    </div>
  );
}

export default TrackOrder;
