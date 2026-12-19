import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";
import LanguageToggle from "../components/LanguageToggle";

function ForgotPassword() {
  const { t } = useTranslation();
  const { resetPassword } = useAuth();

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  const [email, setEmail] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (!captchaToken) {
      setErrorMessage(t("auth.captchaRequired"));
      return;
    }

    try {
      setLoading(true);

      const { error } = await resetPassword(email.trim(), captchaToken);

      if (error) throw error;

      setCaptchaToken("");

      setSuccessMessage(
        t("auth.resetEmailSent"),
      );
    } catch (error) {
      console.error("Password reset request failed:", error);

      setErrorMessage(
        t("auth.resetEmailFailed"),
      );
      setCaptchaToken("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-12 text-content">
      <LanguageToggle />
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 block text-center text-3xl font-black tracking-tight"
        >
          LMTH<span className="text-brand">.</span>
          <span className="ml-1 text-sm font-semibold text-muted">SHOP</span>
        </Link>

        <div className="rounded-3xl border border-theme bg-surface p-7 shadow-xl sm:p-9">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Mail size={27} />
            </div>

            <h1 className="text-2xl font-bold">{t("auth.forgotPassword")}</h1>

            <p className="mt-2 text-sm leading-6 text-muted">
              {t("auth.forgotPasswordDescription")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                {t("auth.email")}
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="w-full rounded-xl border border-theme bg-background px-4 py-3 text-sm outline-none transition focus:border-brand"
              />
            </div>

            {/* Cloudflare Turnstile */}
            <div className="flex justify-center">
              {siteKey ? (
                <Turnstile
                  siteKey={siteKey}
                  onSuccess={setCaptchaToken}
                  onExpire={() => setCaptchaToken("")}
                  onError={() => setCaptchaToken("")}
                />
              ) : (
                <p className="text-sm text-red-500">
                  {t("auth.captchaMissing")}
                </p>
              )}
            </div>

            {errorMessage && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-600">
                {successMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !siteKey}
              className="w-full rounded-full bg-brand py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? t("auth.sending") : t("auth.sendResetLink")}
            </button>
          </form>

          <Link
            to="/log-in"
            className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowLeft size={16} />
            {t("auth.backToLogin")}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
