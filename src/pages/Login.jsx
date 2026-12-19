import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";
import LanguageToggle from "../components/LanguageToggle";

function Login() {
  const { t } = useTranslation();
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (!captchaToken) {
      setErrorMessage(t("auth.captchaRequired"));
      return;
    }

    try {
      setLoading(true);

      const { error } = await signIn({
        email: email.trim(),
        password,
        captchaToken,
      });

      if (error) throw error;

      navigate("/my-account", { replace: true });
    } catch (error) {
      console.error("Login failed:", error);
      setErrorMessage(
        error.message || t("auth.loginFailed"),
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
              <LogIn size={27} />
            </div>

            <h1 className="text-2xl font-bold">{t("auth.welcomeBack")}</h1>

            <p className="mt-2 text-sm text-muted">
              {t("auth.loginDescription")}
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

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium">{t("auth.password")}</label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={t("auth.enterPassword")}
                  required
                  autoComplete="current-password"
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

            <button
              type="submit"
              disabled={loading || !siteKey}
              className="w-full rounded-full bg-brand py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? t("auth.loggingIn") : t("auth.logIn")}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted">
            {t("auth.dontHaveAccount")}{" "}
            <Link
              to="/sign-up"
              className="font-semibold text-brand hover:underline"
            >
              {t("auth.signupLink")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
