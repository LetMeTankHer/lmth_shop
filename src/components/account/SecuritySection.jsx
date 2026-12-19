import { LockKeyhole, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function SecuritySection({activeSection, handlePasswordChange, showNewPassword, setShowNewPassword, newPassword, setNewPassword, setPasswordError, setPasswordSuccess, showConfirmPassword, setShowConfirmPassword, confirmPassword, setConfirmPassword, passwordError, passwordSuccess, passwordLoading}) {
  const { t } = useTranslation();
  return (
    <>
      {activeSection === "security" && (
              <div className="space-y-6">
                <div className="rounded-3xl border border-theme bg-surface p-6 shadow-sm sm:p-8">
                  <div className="mb-7 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                      <LockKeyhole size={23} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold">{t("auth.changePassword")}</h3>

                      <p className="text-sm text-muted">
                        {t("account.passwordHint")}
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handlePasswordChange} className="space-y-6">
                    {/* New password */}
                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        {t("auth.newPassword")}
                      </label>

                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          value={newPassword}
                          onChange={(event) => {
                            setNewPassword(event.target.value);
                            setPasswordError("");
                            setPasswordSuccess("");
                          }}
                          minLength={8}
                          maxLength={72}
                          required
                          autoComplete="new-password"
                          placeholder={t("auth.newPasswordPlaceholder")}
                          className="w-full rounded-xl border border-theme bg-background px-4 py-3 pr-12 text-sm outline-none transition focus:border-brand"
                        />

                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-content"
                          aria-label={
                            showNewPassword ? t("auth.hidePassword") : t("auth.showPassword")
                          }
                        >
                          {showNewPassword ? (
                            <EyeOff size={19} />
                          ) : (
                            <Eye size={19} />
                          )}
                        </button>
                      </div>

                      <p className="mt-2 text-xs text-muted">
                        {t("auth.passwordMinLength")}
                      </p>
                    </div>

                    {/* Confirm password */}
                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        {t("auth.confirmNewPassword")}
                      </label>

                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(event) => {
                            setConfirmPassword(event.target.value);
                            setPasswordError("");
                            setPasswordSuccess("");
                          }}
                          minLength={8}
                          maxLength={72}
                          required
                          autoComplete="new-password"
                          placeholder={t("auth.confirmPasswordPlaceholder")}
                          className="w-full rounded-xl border border-theme bg-background px-4 py-3 pr-12 text-sm outline-none transition focus:border-brand"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-content"
                          aria-label={
                            showConfirmPassword
                              ? t("auth.hidePassword")
                              : t("auth.showPassword")
                          }
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={19} />
                          ) : (
                            <Eye size={19} />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Password error */}
                    {passwordError && (
                      <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                        {passwordError}
                      </div>
                    )}

                    {/* Password success */}
                    {passwordSuccess && (
                      <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-600">
                        {passwordSuccess}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-sm font-bold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-8"
                    >
                      <ShieldCheck size={18} />

                      {passwordLoading
                        ? t("auth.updatingPassword")
                        : t("auth.changePassword")}
                    </button>
                  </form>
                </div>
              </div>
            )}
    </>
  );
}
