import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";
import LanguageToggle from "../components/LanguageToggle";

function SignUp() {
  const { t } = useTranslation();
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [captchaToken, setCaptchaToken] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (password.length < 8) {
      setErrorMessage(t("auth.passwordTooShort"));
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage(t("auth.passwordMismatch"));
      return;
    }

    if (!captchaToken) {
      setErrorMessage(t("auth.captchaRequired"));
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await signUp({
        email: email.trim(),
        password,
        displayName: displayName.trim(),
        captchaToken,
      });

      if (error) throw error;

      setCaptchaToken("");

      if (data?.session) {
        navigate("/my-account", { replace: true });
      } else {
        setSuccessMessage(
          t("auth.accountCreated"),
        );
      }
    } catch (error) {
      console.error("Sign up failed:", error);
      setErrorMessage(
        error.message || t("auth.signupFailed"),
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
              <UserPlus size={27} />
            </div>

            <h1 className="text-2xl font-bold">{t("auth.createAccount")}</h1>

            <p className="mt-2 text-sm text-muted">
              {t("auth.signupDescription")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                {t("account.displayName")}
              </label>

              <input
                type="text"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder={t("auth.enterName")}
                required
                maxLength={60}
                autoComplete="name"
                className="w-full rounded-xl border border-theme bg-background px-4 py-3 text-sm outline-none transition focus:border-brand"
              />
            </div>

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

            <div>
              <label className="mb-2 block text-sm font-medium">{t("auth.password")}</label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={t("auth.newPasswordPlaceholder")}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-theme bg-background px-4 py-3 pr-12 text-sm outline-none transition focus:border-brand"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-brand"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                {t("auth.confirmPassword")}
              </label>

              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder={t("auth.confirmPasswordPlaceholder")}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-theme bg-background px-4 py-3 pr-12 text-sm outline-none transition focus:border-brand"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword ? t("auth.hidePassword") : t("auth.showPassword")
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-brand"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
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
              {loading ? t("auth.creatingAccount") : t("auth.signupButton")}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted">
            {t("auth.alreadyHaveAccount")}{" "}
            <Link
              to="/log-in"
              className="font-semibold text-brand hover:underline"
            >
              {t("auth.logIn")}
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          {t("auth.responsibleUse")}
        </p>
      </div>
    </div>
  );
}

export default SignUp;
