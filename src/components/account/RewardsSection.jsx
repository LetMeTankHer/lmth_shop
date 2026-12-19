import { Link } from "react-router-dom";
import { Award, Gift, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function RewardsSection({
  activeSection,
  availablePoints,
  totalEarned,
  totalRedeemed,
  loyaltyLoading,
}) {
  const { t } = useTranslation();
  if (activeSection !== "rewards") return null;

  return (
    <div className="rounded-3xl border border-theme bg-surface p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-2 text-brand">
        <Award size={21} />
        <span className="text-sm font-bold uppercase tracking-wider">
          {t("account.loyaltyRewards")}
        </span>
      </div>

      <h3 className="mt-3 text-2xl font-bold">{t("account.rewardPoints")}</h3>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-theme bg-background p-5">
          <p className="text-sm font-medium text-muted">{t("account.totalEarned")}</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {loyaltyLoading ? "..." : totalEarned.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted">{t("account.pointsCollected")}</p>
        </div>

        <div className="rounded-2xl border border-theme bg-background p-5">
          <p className="text-sm font-medium text-muted">{t("account.totalRedeemed")}</p>
          <p className="mt-2 text-3xl font-bold text-orange-500">
            {loyaltyLoading ? "..." : totalRedeemed.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted">{t("account.pointsSpent")}</p>
        </div>

        <div className="rounded-2xl border border-brand/30 bg-brand/5 p-5">
          <p className="text-sm font-medium text-muted">{t("account.availablePoints")}</p>
          <p className="mt-2 text-3xl font-bold text-brand">
            {loyaltyLoading ? "..." : availablePoints.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted">{t("account.currentBalance")}</p>
        </div>
      </div>

      <Link
        to="/rewards"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-hover"
      >
        <Gift size={17} /> {t("account.redeemPoints")} <ChevronRight size={17} />
      </Link>
    </div>
  );
}
