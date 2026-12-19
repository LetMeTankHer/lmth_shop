import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { User, Gift, Package, ShieldCheck } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

import AccountSidebar from "../components/account/AccountSidebar";
import ProfileSection from "../components/account/ProfileSection";
import RewardsSection from "../components/account/RewardsSection";
import GuestOrderClaim from "../components/account/GuestOrderClaim";
import PointsHistory from "../components/account/PointsHistory";
import SecuritySection from "../components/account/SecuritySection";

function MyAccount() {
  const { t } = useTranslation();
  const { user, loading: authLoading, signOut, updatePassword } = useAuth();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("profile");

  // Profile
  const [displayName, setDisplayName] = useState("");
  const [createdAt, setCreatedAt] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Rewards
  const [pointsBalance, setPointsBalance] = useState(0);
  const [loyaltyTransactions, setLoyaltyTransactions] = useState([]);
  const [loyaltyLoading, setLoyaltyLoading] = useState(true);

  // Guest reward claim
  const [orderNumber, setOrderNumber] = useState("");
  const [trackingCode, setTrackingCode] = useState("");
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimMessage, setClaimMessage] = useState("");
  const [claimError, setClaimError] = useState("");

  // Security
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Logout
  const [loggingOut, setLoggingOut] = useState(false);

  const totalEarned = loyaltyTransactions
    .filter((t) => t.transaction_type === "earn")
    .reduce((total, t) => total + Math.abs(Number(t.points)), 0);

  const totalRedeemed = Math.max(
    0,
    loyaltyTransactions.reduce((total, t) => {
      const points = Math.abs(Number(t.points || 0));

      if (t.transaction_type === "redeem") return total + points;

      if (t.transaction_type === "reversal" && t.redemption_id) {
        return total - points;
      }

      return total;
    }, 0),
  );

  const availablePoints = pointsBalance;

  // Load loyalty data
  const loadLoyaltyData = async () => {
    if (!user?.id) return;

    setLoyaltyLoading(true);

    try {
      const { data, error } = await supabase
        .from("loyalty_transactions")
        .select(
          `
          id,
          transaction_type,
          points,
          description,
          created_at,
          order_id,
          redemption_id,
          orders (
            order_number
          )
        `,
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const transactions = data || [];

      setLoyaltyTransactions(transactions);

      const balance = transactions.reduce((total, transaction) => {
        const points = Number(transaction.points || 0);

        if (transaction.transaction_type === "earn") return total + points;
        if (transaction.transaction_type === "redeem") return total - points;

        return total + points;
      }, 0);

      setPointsBalance(balance);
    } catch (error) {
      console.error("Unable to load loyalty data:", error);
    } finally {
      setLoyaltyLoading(false);
    }
  };

  // Load profile and account data
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate("/log-in", { replace: true });
      return;
    }

    const loadProfile = async () => {
      setPageLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("profiles")
        .select("display_name, created_at")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Unable to load profile:", error);
        setErrorMessage(t("account.loadProfileError"));
      } else {
        setDisplayName(data.display_name || "");
        setCreatedAt(data.created_at);
      }

      setPageLoading(false);
    };

    loadProfile();
    loadLoyaltyData();
  }, [user, authLoading, navigate]);

  // Save profile
  const handleSave = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const trimmedName = displayName.trim();

    if (!trimmedName) {
      setErrorMessage(t("account.displayNameRequired"));
      return;
    }

    try {
      setSaving(true);

      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: trimmedName,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;

      setDisplayName(trimmedName);
      setSuccessMessage(t("account.profileUpdated"));
    } catch (error) {
      console.error("Profile update failed:", error);
      setErrorMessage(t("account.profileUpdateError"));
    } finally {
      setSaving(false);
    }
  };

  // Claim guest order rewards
  const handleClaimRewards = async (event) => {
    event.preventDefault();

    setClaimMessage("");
    setClaimError("");

    const cleanOrderNumber = orderNumber.trim().toUpperCase();
    const cleanTrackingCode = trackingCode.trim();

    if (!cleanOrderNumber || !cleanTrackingCode) {
      setClaimError(t("account.claimFieldsRequired"));
      return;
    }

    try {
      setClaimLoading(true);

      const { data, error } = await supabase.functions.invoke(
        "claim-guest-rewards",
        {
          body: {
            orderNumber: cleanOrderNumber,
            trackingCode: cleanTrackingCode,
          },
        },
      );

      if (error) {
        let message = t("account.claimError");

        if (error.context) {
          try {
            const responseData = await error.context.json();

            if (responseData?.message) {
              message = responseData.message;
            }
          } catch {
            // Use fallback message
          }
        }

        throw new Error(message);
      }

      if (!data?.success) {
      throw new Error(data?.message || t("account.claimError"));
      }

      setClaimMessage(
        t("account.claimSuccess", { points: data.pointsCredited }),
      );

      setOrderNumber("");
      setTrackingCode("");

      await loadLoyaltyData();
    } catch (error) {
      console.error("Guest reward claim failed:", error);

      setClaimError(
        error.message || t("account.claimError"),
      );
    } finally {
      setClaimLoading(false);
    }
  };

  // Change password
  const handlePasswordChange = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (!newPassword || !confirmPassword) {
      setPasswordError(t("account.passwordFieldsRequired"));
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(t("auth.passwordTooShort"));
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(t("auth.passwordMismatch"));
      return;
    }

    try {
      setPasswordLoading(true);

      const { error } = await updatePassword(newPassword);

      if (error) throw error;

      setPasswordSuccess(t("account.passwordChanged"));

      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Password update failed:", error);

      setPasswordError(
        error.message || t("account.passwordChangeError"),
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      const { error } = await signOut();

      if (error) throw error;

      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setErrorMessage(t("account.logoutError"));
      setLoggingOut(false);
    }
  };
  const menuItems = [
    {
      id: "profile",
      label: t("account.profile"),
      icon: User,
      type: "section",
    },
    {
      id: "rewards",
      label: t("account.points"),
      icon: Gift,
      type: "section",
    },
    {
      id: "claim",
      label: t("account.claimOrder"),
      icon: Gift,
      type: "section",
    },
    {
      id: "orders",
      label: t("navbar.myOrders"),
      icon: Package,
      type: "link",
      to: "/my-orders",
    },
    {
      id: "security",
      label: t("account.security"),
      icon: ShieldCheck,
      type: "section",
    },
  ];

  const getTransactionLabel = (type) => {
    const labels = {
      earn: t("account.pointsEarned"),
      redeem: t("account.pointsRedeemed"),
      reversal: t("account.pointsReversed"),
      adjustment: t("account.pointsAdjustment"),
    };

    return labels[type] || type;
  };

  if (authLoading || pageLoading) {
    return (
      <div className="min-h-screen bg-theme text-content">
        <Navbar />

        <div className="mx-auto max-w-[1600px] px-5 py-28">
          <div className="animate-pulse space-y-5">
            <div className="h-8 w-48 rounded-lg bg-surface-secondary" />

            <div className="grid gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
              <div className="h-96 rounded-3xl bg-surface-secondary" />
              <div className="h-96 rounded-3xl bg-surface-secondary" />
            </div>
          </div>
        </div>

        <Footer />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-theme text-content transition-colors duration-300">
      <Navbar />

      <main className="mx-auto w-full max-w-[1600px] px-4 pb-16 pt-24 sm:px-6 sm:pt-28 lg:px-10 2xl:px-12">
        <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] xl:gap-8">
          <AccountSidebar
            {...{
              menuItems,
              displayName,
              user,
              activeSection,
              setActiveSection,
              setErrorMessage,
              setSuccessMessage,
              handleLogout,
              loggingOut,
            }}
          />

          <section className="min-w-0">
            <ProfileSection
              {...{
                activeSection,
                handleSave,
                displayName,
                setDisplayName,
                setSuccessMessage,
                user,
                createdAt,
                errorMessage,
                successMessage,
                saving,
              }}
            />

            <RewardsSection
              {...{
                activeSection,
                availablePoints,
                totalEarned,
                totalRedeemed,
                loyaltyLoading,
              }}
            />

            <GuestOrderClaim
              {...{
                activeSection,
                handleClaimRewards,
                orderNumber,
                setOrderNumber,
                trackingCode,
                setTrackingCode,
                claimError,
                claimMessage,
                claimLoading,
              }}
            />

            <PointsHistory
              {...{
                activeSection,
                loyaltyLoading,
                loyaltyTransactions,
                getTransactionLabel,
              }}
            />

            <SecuritySection
              {...{
                activeSection,
                handlePasswordChange,
                showNewPassword,
                setShowNewPassword,
                newPassword,
                setNewPassword,
                setPasswordError,
                setPasswordSuccess,
                showConfirmPassword,
                setShowConfirmPassword,
                confirmPassword,
                setConfirmPassword,
                passwordError,
                passwordSuccess,
                passwordLoading,
              }}
            />
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default MyAccount;
