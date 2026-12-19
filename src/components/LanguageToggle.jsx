import { useTranslation } from "react-i18next";

export default function LanguageToggle({ className }) {
  const { i18n, t } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;

  return (
    <div
      className={className || "fixed right-4 top-4 z-50 flex items-center gap-1 rounded-full border border-theme bg-surface p-1 shadow-sm"}
      role="group"
      aria-label={t("navbar.language")}
    >
      <button
        type="button"
        onClick={() => i18n.changeLanguage("en")}
        aria-pressed={language === "en"}
        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
          language === "en" ? "bg-brand/10 text-brand" : "text-muted"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => i18n.changeLanguage("my")}
        aria-pressed={language === "my"}
        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
          language === "my" ? "bg-brand/10 text-brand" : "text-muted"
        }`}
      >
        မြန်မာ
      </button>
    </div>
  );
}
