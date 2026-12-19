import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useTranslation } from "react-i18next";
import AdminSidebar from "../components/AdminSidebar";
import AdminHeader from "../components/AdminHeader";

function AdminLayout() {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = {
    "/admin": t("admin.nav.dashboard"),
    "/admin/orders": t("admin.nav.orders"),
    "/admin/products": t("admin.nav.products"),
    "/admin/payment-methods": t("admin.nav.paymentMethods"),
    "/admin/redemptions": t("admin.nav.redemptions"),
    "/admin/rewards": t("admin.nav.rewards"),
    "/admin/loyalty-transactions": t("admin.nav.loyaltyTransactions"),
  }[location.pathname] || t("admin.administration");

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      alert(t("admin.signOutError"));
      return;
    }

    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-theme text-content">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="min-h-screen lg:pl-72">
        <AdminHeader
          title={pageTitle}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
