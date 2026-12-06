import { useLocation, Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  CheckCircle2,
  Copy,
  Gem,
  Clock,
  ShieldCheck,
  Package,
  ArrowRight,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function OrderConfirmation() {
  const { t } = useTranslation();
  const location = useLocation();
  const order = location.state;

  if (
    !order?.product ||
    !order?.orderNumber ||
    !order?.trackingCode ||
    !order?.gameName ||
    !order?.playerId ||
    !order?.serverId
  ) {
    return <Navigate to="/diamonds" replace />;
  }

  const product = order.product;

  const diamondAmount = product.amount ?? product.diamond_amount;
  const currency = product.currency || "MMK";

  const formatPrice = (price) =>
    `${Number(price).toLocaleString("en-US")} ${currency}`;

  const copyText = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      alert(t("orderConfirmation.copied"));
    } catch {
      alert(t("orderConfirmation.copyFailed"));
    }
  };

  return (
    <div className="min-h-screen bg-theme text-content">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
        {/* Success Header */}
        <header className="mb-8 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400">
            <CheckCircle2 size={42} strokeWidth={2} />
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-brand sm:text-sm">
            {t("orderConfirmation.submissionReceived")}
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            {t("orderConfirmation.thankYou")}
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
            {t("orderConfirmation.description")}
          </p>
        </header>

        <div className="space-y-4">
          {/* Order Number */}
          <section className="card border-brand/20 bg-brand/5 p-5 sm:p-6">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-brand">
              {t("orderConfirmation.orderNumber")}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <p className="break-all text-center text-lg font-black tracking-wide sm:text-2xl">
                {order.orderNumber}
              </p>

              <button
                type="button"
                onClick={() => copyText(order.orderNumber)}
                className="shrink-0 rounded-lg p-2 text-brand transition hover:bg-brand/10"
                aria-label={t("orderConfirmation.copyOrderNumber")}
                title={t("orderConfirmation.copyOrderNumber")}
              >
                <Copy size={19} />
              </button>
            </div>
          </section>

          {/* Tracking Code */}
          <section className="card p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck size={20} className="shrink-0 text-brand" />

              <h2 className="text-base font-bold">
                {t("orderConfirmation.trackingCode")}
              </h2>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              {t("orderConfirmation.trackingDescription")}
            </p>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-surface-secondary p-3 sm:p-4">
              <p className="min-w-0 break-all font-mono text-sm font-bold tracking-wider sm:text-base">
                {order.trackingCode}
              </p>

              <button
                type="button"
                onClick={() => copyText(order.trackingCode)}
                className="shrink-0 rounded-lg border border-border p-2.5 text-muted transition hover:border-brand hover:text-brand"
                aria-label={t("orderConfirmation.copyTrackingCode")}
                title={t("orderConfirmation.copyTrackingCode")}
              >
                <Copy size={17} />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-amber-600 dark:text-amber-400">
              {t("orderConfirmation.trackingWarning")}
            </p>
          </section>

          {/* Order Details */}
          <section className="card p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <Package size={20} className="shrink-0 text-brand" />

              <h2 className="text-base font-bold">
                {t("orderConfirmation.orderDetails")}
              </h2>
            </div>

            {/* Product */}
            <div className="flex items-center gap-4">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name || "Diamond package"}
                  className="h-16 w-16 shrink-0 rounded-xl bg-surface-secondary object-contain p-1.5"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Gem size={28} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-base font-bold">
                  {diamondAmount} {t("orderConfirmation.diamonds")}
                </p>

                <p className="mt-1 truncate text-xs text-muted">
                  {product.name || "Mobile Legends: Bang Bang"}
                </p>
              </div>

              <p className="shrink-0 text-base font-black text-brand sm:text-lg">
                {formatPrice(product.price)}
              </p>
            </div>

            <div className="my-5 border-t border-border" />

            {/* Player Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-xs text-muted">
                  {t("orderConfirmation.gameName")}
                </p>

                <p className="mt-1 break-words text-sm font-semibold">
                  {order.gameName}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted">
                  {t("orderConfirmation.paymentMethod")}
                </p>

                <p className="mt-1 break-words text-sm font-semibold">
                  {order.paymentMethod || "Not specified"}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted">
                  {t("orderConfirmation.playerId")}
                </p>

                <p className="mt-1 break-all text-sm font-semibold">
                  {order.playerId}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted">
                  {t("orderConfirmation.serverId")}
                </p>

                <p className="mt-1 break-all text-sm font-semibold">
                  {order.serverId}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
              <span className="text-sm font-bold">
                {t("payment.amountToPay")}
              </span>

              <span className="text-lg font-black text-brand">
                {formatPrice(product.price)}
              </span>
            </div>
          </section>

          {/* Order Status */}
          <section className="card p-4 sm:p-5">
            <div className="mb-5">
              <h2 className="text-base font-bold">
                {t("orderConfirmation.currentStatus")}
              </h2>

              <p className="mt-1 text-xs text-muted">
                Your preorder is awaiting payment verification.
              </p>
            </div>

            <div className="relative space-y-5">
              {/* First Status */}
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                  <Clock size={19} />
                </div>

                <div className="min-w-0 flex-1 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold">
                      {t("orderConfirmation.pendingVerification")}
                    </p>

                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                      Pending
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {t("orderConfirmation.pendingVerificationDescription")}
                  </p>
                </div>
              </div>

              <div className="ml-5 h-5 border-l-2 border-dashed border-border" />

              {/* Second Status */}
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-secondary text-muted">
                  <Gem size={19} />
                </div>

                <div className="min-w-0 flex-1 pt-1">
                  <p className="text-sm font-bold">
                    {t("orderConfirmation.notProcessing")}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {t("orderConfirmation.notProcessingDescription")}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Navigation */}
          <div className="space-y-3 pt-2">
            <Link
              to="/track-order"
              state={{
                orderNumber: order.orderNumber,
                trackingCode: order.trackingCode,
              }}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold"
            >
              {t("orderConfirmation.trackOrder")}
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/"
              className="flex w-full items-center justify-center rounded-xl border border-border px-6 py-3.5 text-sm font-bold transition hover:border-brand hover:bg-surface-secondary"
            >
              {t("orderConfirmation.backToHome")}
            </Link>
          </div>

          {/* Important Reminder */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center dark:border-amber-500/20 dark:bg-amber-500/5">
            <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300">
              {t("orderConfirmation.saveCodesNotice")}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default OrderConfirmation;
