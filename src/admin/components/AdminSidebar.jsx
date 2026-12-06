import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  CreditCard,
  Store,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "Orders",
    path: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    name: "Products",
    path: "/admin/products",
    icon: Package,
  },
  {
    name: "Payment Methods",
    path: "/admin/payment-methods",
    icon: CreditCard,
  },
];

function AdminSidebar({ isOpen, onClose, onLogout }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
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
              <p className="text-xs font-medium text-muted">Administration</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-muted hover:bg-surface-secondary lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-muted">
            Main Menu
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
                  <span>{item.name}</span>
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
              <p className="text-sm font-bold">Administrator</p>
              <p className="text-xs text-muted">Secure Access</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/10"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
