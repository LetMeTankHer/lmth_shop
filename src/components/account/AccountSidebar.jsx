import { Link } from "react-router-dom";
import { User, LogOut, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function AccountSidebar({
  menuItems,
  displayName,
  user,
  activeSection,
  setActiveSection,
  setErrorMessage,
  setSuccessMessage,
  handleLogout,
  loggingOut,
}) {
  const { t } = useTranslation();
  return (
    <aside className="overflow-hidden rounded-3xl border border-theme bg-surface shadow-sm">
      {/* User summary */}
      <div className="border-b border-theme p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <User size={23} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-bold">{displayName || t("account.title")}</p>

            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-3">
        <p className="mb-3 px-3 pt-2 text-xs font-bold uppercase tracking-wider text-muted">
          {t("account.menu")}
        </p>

        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            if (item.type === "link") {
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className="group flex items-center gap-3 rounded-xl px-3 py-3 text-muted transition hover:bg-surface-secondary hover:text-content"
                >
                  <Icon size={19} className="shrink-0" />

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-content">
                      {item.label}
                    </span>

                    <span className="mt-0.5 block text-xs text-muted">
                      {item.description}
                    </span>
                  </span>

                  <ChevronRight
                    size={16}
                    className="shrink-0 opacity-50 transition group-hover:translate-x-1"
                  />
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                  isActive
                    ? "bg-brand/10 text-brand"
                    : "text-muted hover:bg-surface-secondary hover:text-content"
                }`}
              >
                <Icon size={19} className="shrink-0" />

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">
                    {item.label}
                  </span>

                  <span
                    className={`mt-0.5 block text-xs ${
                      isActive ? "text-brand/80" : "text-muted"
                    }`}
                  >
                    {item.description}
                  </span>
                </span>

                {isActive && <ChevronRight size={17} className="shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="my-4 border-t border-theme" />

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
        >
          <LogOut size={19} />

          <span className="flex-1 text-left text-sm font-semibold">
            {loggingOut ? t("navbar.loggingOut") : t("navbar.logOut")}
          </span>
        </button>
      </nav>
    </aside>
  );
}
