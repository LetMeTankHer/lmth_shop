import { Gift, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function PointsHistory({
  activeSection,
  loyaltyLoading,
  loyaltyTransactions,
  getTransactionLabel,
}) {
  const { t } = useTranslation();
  if (activeSection !== "rewards") return null;

  return (
    <div className="mt-6 rounded-3xl border border-theme bg-surface p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Clock size={21} />
        </div>

        <div>
          <h3 className="text-lg font-bold">{t("account.pointsHistory")}</h3>
          <p className="text-sm text-muted">{t("account.pointsHistoryDescription")}</p>
        </div>
      </div>

      {loyaltyLoading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-16 rounded-xl bg-surface-secondary" />
          <div className="h-16 rounded-xl bg-surface-secondary" />
        </div>
      ) : loyaltyTransactions.length === 0 ? (
        <div className="rounded-2xl bg-surface-secondary px-5 py-10 text-center">
          <Gift size={30} className="mx-auto text-muted" />

          <p className="mt-3 font-semibold">{t("account.noPointsHistory")}</p>

          <p className="mt-2 text-sm text-muted">
            {t("account.noPointsHistoryDescription")}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-theme">
          {loyaltyTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="font-semibold">
                  {getTransactionLabel(transaction.transaction_type)}
                </p>

                <p className="mt-1 text-sm text-muted">
                  {transaction.description || t("account.pointsTransaction")}
                </p>

                {transaction.orders?.order_number && (
                  <p className="mt-1 text-xs font-medium text-brand">
                    {t("trackOrder.orderNumberLabel")}: {transaction.orders.order_number}
                  </p>
                )}

                {transaction.redemption_id && (
                  <p className="mt-1 text-xs font-medium text-brand">
                    {t("account.redemptionReference")}: {transaction.redemption_id}
                  </p>
                )}

                <p className="mt-1 text-xs text-muted">
                  {new Date(transaction.created_at).toLocaleString()}
                </p>
              </div>

              <span
                className={`shrink-0 text-lg font-bold ${
                  transaction.points > 0 ? "text-green-600" : "text-red-500"
                }`}
              >
                {transaction.points > 0 ? "+" : ""}
                {transaction.points.toLocaleString()} pts
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
