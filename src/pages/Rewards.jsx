import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Gift, Clock, Award, ChevronRight } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

function Rewards() {
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [pointsBalance, setPointsBalance] = useState(0);
  const [availableRewards, setAvailableRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [redeemingRewardId, setRedeemingRewardId] = useState(null);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadRewardsPage = async () => {
    if (!user?.id) return;

    setPageLoading(true);
    setErrorMessage("");

    try {
      const [transactionsResult, rewardsResult, redemptionsResult] =
        await Promise.all([
          supabase
            .from("loyalty_transactions")
            .select("id, transaction_type, points")
            .eq("user_id", user.id),
          supabase
            .from("rewards")
            .select("id, name, description, points_cost, product_id")
            .eq("is_active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("reward_redemptions")
            .select(
              "id, reward_name, points_spent, status, created_at, completed_at",
            )
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
        ]);

      if (transactionsResult.error) throw transactionsResult.error;
      if (rewardsResult.error) throw rewardsResult.error;
      if (redemptionsResult.error) throw redemptionsResult.error;

      const balance = (transactionsResult.data || []).reduce(
        (total, transaction) => {
          const points = Number(transaction.points || 0);
          if (transaction.transaction_type === "earn") return total + points;
          if (transaction.transaction_type === "redeem") return total - points;
          // Reversals and adjustments are stored as signed values.
          return total + points;
        },
        0,
      );

      setPointsBalance(balance);
      setAvailableRewards(rewardsResult.data || []);
      setRedemptions(redemptionsResult.data || []);
    } catch (error) {
      console.error("Unable to load rewards page:", error);
      setErrorMessage(error.message || t("rewardsPage.loadFailure"));
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/log-in", { replace: true });
      return;
    }
    loadRewardsPage();
  }, [user, authLoading, navigate]);

  const handleRedeemReward = async (reward) => {
    setMessage("");
    setErrorMessage("");

    if (pointsBalance < Number(reward.points_cost)) {
      setErrorMessage(t("rewardsPage.notEnoughError"));
      return;
    }

    const confirmed = window.confirm(
      t("rewardsPage.confirm", {
        name: reward.name,
        points: Number(reward.points_cost).toLocaleString(),
      }),
    );
    if (!confirmed) return;

    try {
      setRedeemingRewardId(reward.id);
      const requestId = crypto.randomUUID();
      const { data, error } = await supabase.rpc("redeem_reward_secure", {
        p_reward_id: reward.id,
        p_request_id: requestId,
      });

      if (error) throw error;

      const result = Array.isArray(data) ? data[0] : data;
      if (!result?.redemption_id) {
        throw new Error(
          "The redemption could not be confirmed. Please refresh and check your redemption history.",
        );
      }

      setMessage(
        result.was_reused
          ? t("rewardsPage.reused", { id: result.redemption_id })
          : t("rewardsPage.success", {
              name: result.reward_name,
              points: Number(result.points_spent).toLocaleString(),
            }),
      );
      await loadRewardsPage();
    } catch (error) {
      console.error("Reward redemption failed:", error);
      setErrorMessage(
        error.message || t("rewardsPage.failure"),
      );
    } finally {
      setRedeemingRewardId(null);
    }
  };

  if (authLoading || (user && pageLoading)) {
    return (
      <div className="min-h-screen bg-theme text-content">
        <Navbar />
        <main className="mx-auto max-w-6xl px-5 py-32">
          <div className="animate-pulse space-y-5">
            <div className="h-8 w-56 rounded-lg bg-surface-secondary" />
            <div className="h-40 rounded-3xl bg-surface-secondary" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-56 rounded-3xl bg-surface-secondary" />
              <div className="h-56 rounded-3xl bg-surface-secondary" />
              <div className="h-56 rounded-3xl bg-surface-secondary" />
            </div>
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
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <Link
          to="/my-account"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-brand"
        >
          <ArrowLeft size={17} /> {t("rewardsPage.backToAccount")}
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">{t("rewardsPage.title")}</h1>
        </div>

        <div className="mb-8 rounded-3xl border border-brand/30 bg-brand/5 p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-brand">
                <Award size={21} />
                <span className="text-sm font-bold uppercase tracking-wider">
                  {t("rewardsPage.pointsBalance")}
                </span>
              </div>
              <p className="mt-3 text-4xl font-bold text-brand">
                {pointsBalance.toLocaleString()}{" "}
                <span className="text-lg">pts</span>
              </p>
            </div>
            <Link
              to="/my-account"
              className="inline-flex items-center gap-2 rounded-full border border-theme bg-surface px-5 py-3 text-sm font-bold transition hover:border-brand"
            >
              {t("rewardsPage.viewHistory")} <ChevronRight size={17} />
            </Link>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {errorMessage}
          </div>
        )}
        {message && (
          <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-600">
            {message}
          </div>
        )}

        <section className="mb-12">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Gift size={21} />
            </div>
            <div>
              <h2 className="text-xl font-bold">{t("rewardsPage.available")}</h2>
            </div>
          </div>

          {availableRewards.length === 0 ? (
            <div className="rounded-3xl border border-theme bg-surface px-5 py-12 text-center">
              <Gift size={32} className="mx-auto text-muted" />
              <p className="mt-3 font-semibold">{t("rewardsPage.empty")}</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {availableRewards.map((reward) => {
                const canAfford = pointsBalance >= Number(reward.points_cost);
                const isRedeeming = redeemingRewardId === reward.id;
                return (
                  <article
                    key={reward.id}
                    className="flex flex-col rounded-3xl border border-theme bg-surface p-6 shadow-sm"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                      <Gift size={23} />
                    </div>
                    <h3 className="mt-5 text-lg font-bold">{reward.name}</h3>
                    <p className="mt-2 min-h-10 flex-1 text-sm leading-6 text-muted">
                      {reward.description ||
                        t("rewardsPage.fallbackDescription")}
                    </p>
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <span className="text-sm text-muted">
                        {t("rewardsPage.pointsRequired")}
                      </span>
                      <span className="rounded-full bg-brand/10 px-3 py-1.5 text-sm font-bold text-brand">
                        {Number(reward.points_cost).toLocaleString()} pts
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRedeemReward(reward)}
                      disabled={!canAfford || redeemingRewardId !== null}
                      className="mt-5 w-full rounded-full bg-brand px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isRedeeming
                        ? t("rewardsPage.processing")
                        : canAfford
                          ? t("rewardsPage.redeem")
                          : t("rewardsPage.notEnoughPoints")}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-theme bg-surface p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <Clock size={21} className="text-brand" />
            <div>
              <h2 className="text-xl font-bold">{t("rewardsPage.history")}</h2>
              <p className="text-sm text-muted">
                {t("rewardsPage.historyDescription")}
              </p>
            </div>
          </div>

          {redemptions.length === 0 ? (
            <p className="rounded-xl bg-surface-secondary p-5 text-center text-sm text-muted">
              {t("rewardsPage.emptyHistory")}
            </p>
          ) : (
            <div className="divide-y divide-theme">
              {redemptions.map((redemption) => (
                <div
                  key={redemption.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">{redemption.reward_name}</p>
                    <p className="mt-1 text-xs text-muted">
                      {new Date(redemption.created_at).toLocaleString()}
                    </p>
                    <p className="mt-1 break-all text-xs text-muted">
                      {t("account.redemptionReference")}: {redemption.id}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-orange-500">
                      -{Number(redemption.points_spent).toLocaleString()} pts
                    </p>
                    <span
                      className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        redemption.status === "completed"
                          ? "bg-green-500/10 text-green-600"
                          : redemption.status === "rejected" ||
                              redemption.status === "cancelled"
                            ? "bg-red-500/10 text-red-500"
                            : "bg-orange-500/10 text-orange-500"
                      }`}
                    >
                      {redemption.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default Rewards;
