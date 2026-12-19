import { User, Mail, CalendarDays, Save } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function ProfileSection({activeSection, handleSave, displayName, setDisplayName, setSuccessMessage, user, createdAt, errorMessage, successMessage, saving}) {
  const { t } = useTranslation();
  return (
    <>
      {activeSection === "profile" && (
              <div className="rounded-3xl border border-theme bg-surface p-6 shadow-sm sm:p-8">
                <div className="mb-7 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    <User size={23} />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold">{t("account.personalInfo")}</h3>

                    <p className="text-sm text-muted">
                      {t("account.updateProfile")}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSave} className="space-y-6">
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      {t("account.displayName")}
                    </label>

                    <input
                      type="text"
                      value={displayName}
                      onChange={(event) => {
                        setDisplayName(event.target.value);
                        setSuccessMessage("");
                      }}
                      maxLength={60}
                      required
                      className="w-full rounded-xl border border-theme bg-background px-4 py-3 text-sm outline-none transition focus:border-brand"
                      placeholder={t("account.enterDisplayName")}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      {t("auth.email")}
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-theme bg-surface-secondary px-4 py-3">
                      <Mail size={18} className="shrink-0 text-muted" />

                      <span className="break-all text-sm text-muted">
                        {user.email}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-muted">
                      {t("account.emailUnchangeable")}
                    </p>
                  </div>

                  {createdAt && (
                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        {t("account.memberSince")}
                      </label>

                      <div className="flex items-center gap-3 rounded-xl border border-theme bg-surface-secondary px-4 py-3">
                        <CalendarDays size={18} className="text-muted" />

                        <span className="text-sm text-muted">
                          {new Date(createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  )}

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
                    disabled={saving}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-sm font-bold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-8"
                  >
                    <Save size={17} />
                    {saving ? t("common.saving") : t("common.saveChanges")}
                  </button>
                </form>
              </div>
            )}
    </>
  );
}
