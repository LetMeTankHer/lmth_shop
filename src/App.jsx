import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Diamonds from "./pages/Diamonds";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";
import OrderConfirmation from "./pages/OrderConfirmation";
import TrackOrder from "./pages/TrackOrder";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

import ScrollToTop from "./components/ScrollToTop";

// Admin
import AdminRoute from "./admin/AdminRoute";
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminOrders from "./admin/pages/AdminOrders";
import AdminOrderDetails from "./admin/pages/AdminOrderDetails";
import AdminProducts from "./admin/pages/AdminProducts";
import AdminPaymentMethods from "./admin/pages/AdminPaymentMethods";
import AdminLayout from "./admin/layouts/AdminLayout";

function AdminPlaceholder() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold">LMTH SHOP Admin</h1>
        <p className="mt-3 text-muted">Your admin dashboard is coming soon.</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        {/* Customer pages */}
        <Route path="/" element={<Home />} />
        <Route path="/diamonds" element={<Diamonds />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="/track-order" element={<TrackOrder />} />
        <Route path="/about" element={<About />} />

        {/* Admin pages */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetails />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="payment-methods" element={<AdminPaymentMethods />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
