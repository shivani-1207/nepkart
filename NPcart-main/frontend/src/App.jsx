import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminDashboard from "./pages/Admin/Dashboard.jsx";
import ManageCoupons from "./pages/Admin/ManageCoupons.jsx";
import ManageOrders from "./pages/Admin/ManageOrders.jsx";
import ManageShops from "./pages/Admin/ManageShops.jsx";
import ManageUsers from "./pages/Admin/ManageUsers.jsx";
import Transactions from "./pages/Admin/Transactions.jsx";
import Login from "./pages/Auth/Login.jsx";
import ForgotPassword from "./pages/Auth/ForgotPassword.jsx";
import OTPVerify from "./pages/Auth/OTPVerify.jsx";
import Register from "./pages/Auth/Register.jsx";
import AssignedOrders from "./pages/Delivery/AssignedOrders.jsx";
import DeliveryDashboard from "./pages/Delivery/Dashboard.jsx";
import DeliveryHistory from "./pages/Delivery/DeliveryHistory.jsx";
import Cart from "./pages/Customer/Cart.jsx";
import Checkout from "./pages/Customer/Checkout.jsx";
import Home from "./pages/Customer/Home.jsx";
import OrderHistory from "./pages/Customer/OrderHistory.jsx";
import ProductPage from "./pages/Customer/ProductPage.jsx";
import Profile from "./pages/Customer/Profile.jsx";
import ShopPage from "./pages/Customer/ShopPage.jsx";
import Wishlist from "./pages/Customer/Wishlist.jsx";
import PaymentFailed from "./pages/Payment/PaymentFailed.jsx";
import PaymentSuccess from "./pages/Payment/PaymentSuccess.jsx";
import Notifications from "./pages/Notifications.jsx";
import ShopkeeperDashboard from "./pages/Shopkeeper/Dashboard.jsx";
import ShopkeeperOrders from "./pages/Shopkeeper/ManageOrders.jsx";
import ManageProducts from "./pages/Shopkeeper/ManageProducts.jsx";
import ShopProfile from "./pages/Shopkeeper/ShopProfile.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/shops/:id" element={<ShopPage />} />
      <Route path="/products/:id" element={<ProductPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/register" element={<Register />} />
      <Route path="/otp" element={<OTPVerify />} />
      <Route path="/payment/success" element={<PaymentSuccess />} />
      <Route path="/payment/failed" element={<PaymentFailed />} />

      <Route element={<ProtectedRoute roles={["customer"]} />}>
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<OrderHistory />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/shops" element={<ManageShops />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/orders" element={<ManageOrders />} />
        <Route path="/admin/coupons" element={<ManageCoupons />} />
        <Route path="/admin/transactions" element={<Transactions />} />
      </Route>

      <Route element={<ProtectedRoute roles={["shopkeeper"]} />}>
        <Route path="/shopkeeper" element={<ShopkeeperDashboard />} />
        <Route path="/shopkeeper/products" element={<ManageProducts />} />
        <Route path="/shopkeeper/orders" element={<ShopkeeperOrders />} />
        <Route path="/shopkeeper/profile" element={<ShopProfile />} />
      </Route>

      <Route element={<ProtectedRoute roles={["delivery"]} />}>
        <Route path="/delivery" element={<DeliveryDashboard />} />
        <Route path="/delivery/orders" element={<AssignedOrders />} />
        <Route path="/delivery/history" element={<DeliveryHistory />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/notifications" element={<Notifications />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
