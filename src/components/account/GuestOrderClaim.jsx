import { Gift } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function GuestOrderClaim({
  activeSection,
  handleClaimRewards,
  orderNumber,
  setOrderNumber,
  trackingCode,
  setTrackingCode,
  claimError,
  claimMessage,
  claimLoading,
}) {
  const { t } = useTranslation();
  if (activeSection !== "claim") return null;

  return (
    <div className="mt-6 rounded-3xl border border-theme bg-surface p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Gift size={21} />
        </div>

        <div>
          <h3 className="text-lg font-bold">{t("account.claimTitle")}</h3>
          <p className="text-sm text-muted">
            {t("account.claimSubtitle")}
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-6 text-muted">
        {t("account.claimDescription")}
      </p>

      <form onSubmit={handleClaimRewards} className="mt-6 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium">{t("trackOrder.orderNumberLabel")}</label>

          <input
            type="text"
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            maxLength={60}
            required
            placeholder={t("account.enterOrderNumber")}
            className="w-full rounded-xl border border-theme bg-background px-4 py-3 text-sm outline-none transition focus:border-brand"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            {t("trackOrder.trackingCodeLabel")}
          </label>

          <input
            type="password"
            value={trackingCode}
            onChange={(event) => setTrackingCode(event.target.value)}
            maxLength={64}
            required
            placeholder={t("trackOrder.trackingCodePlaceholder")}
            className="w-full rounded-xl border border-theme bg-background px-4 py-3 text-sm outline-none transition focus:border-brand"
          />

          <p className="mt-2 text-xs text-muted">
            {t("account.claimTrackingHint")}
          </p>
        </div>

        {claimError && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {claimError}
          </div>
        )}

        {claimMessage && (
          <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-600">
            {claimMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={claimLoading}
          className="flex w-full items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {claimLoading ? t("account.claiming") : t("account.claimButton")}
        </button>
      </form>
    </div>
  );
}
