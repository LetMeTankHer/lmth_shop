import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  CreditCard,
  Gift,
  Award,
  History,
  Store,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  {
    key: "dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    key: "orders",
    path: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    key: "products",
    path: "/admin/products",
    icon: Package,
  },
  {
    key: "paymentMethods",
    path: "/admin/payment-methods",
    icon: CreditCard,
  },
  {
    key: "redemptions",
    path: "/admin/redemptions",
    icon: Gift,
  },
  {
    key: "rewards",
    path: "/admin/rewards",
    icon: Award,
  },
  {
    key: "loyaltyTransactions",
    path: "/admin/loyalty-transactions",
    icon: History,
  },
];

function AdminSidebar({ isOpen, onClose, onLogout }) {
  const { t } = useTranslation();
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label={t("admin.closeSidebar")}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-72 flex-col
          border-r border-border
          bg-surface
          transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Store size={22} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                LMTH SHOP
              </h1>
              <p className="text-xs font-medium text-muted">{t("admin.administration")}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-muted hover:bg-surface-secondary lg:hidden"
            aria-label={t("admin.closeMenu")}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-muted">
            {t("admin.mainMenu")}
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) => `
                    flex items-center gap-3 rounded-xl
                    px-3 py-3 text-sm font-semibold
                    transition-colors
                    ${
                      isActive
                        ? "bg-brand/10 text-brand"
                        : "text-muted hover:bg-surface-secondary hover:text-content"
                    }
                  `}
                >
                  <Icon size={19} />
                  <span>{t(`admin.nav.${item.key}`)}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom section */}
        <div className="border-t border-border p-4">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-surface-secondary p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand">
              <ShieldCheck size={19} />
            </div>

            <div>
              <p className="text-sm font-bold">{t("admin.administrator")}</p>
              <p className="text-xs text-muted">{t("admin.secureAccess")}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/10"
          >
            <LogOut size={19} />
            {t("admin.signOut")}
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
