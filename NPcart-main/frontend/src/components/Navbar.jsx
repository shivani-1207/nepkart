import { Bell, LogOut, Menu, ShoppingCart, Store, X } from "lucide-react";
import SearchBar from "./SearchBar.jsx";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useNotifications } from "../context/NotificationContext.jsx";

const roleHome = {
  admin: "/admin",
  shopkeeper: "/shopkeeper",
  customer: "/",
  delivery: "/delivery"
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const { unreadCount } = useNotifications();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: "Shops", show: true },
    { to: "/admin", label: "Admin", show: user?.role === "admin" },
    { to: "/shopkeeper", label: "Shopkeeper", show: user?.role === "shopkeeper" },
    { to: "/delivery", label: "Delivery", show: user?.role === "delivery" },
    { to: "/orders", label: "Orders", show: user?.role === "customer" },
    { to: "/wishlist", label: "Wishlist", show: user?.role === "customer" },
    { to: "/profile", label: "Profile", show: user?.role === "customer" }
  ].filter((link) => link.show);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to={user ? roleHome[user.role] : "/"} className="flex items-center gap-3 font-extrabold text-slate-950">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-teal-600 to-teal-800 text-white shadow-sm">
            <Store size={20} />
          </span>
          <span className="text-lg">Nepkart</span>
        </Link>

        <div className="hidden md:flex md:flex-1 md:items-center md:justify-center">
          <SearchBar />
        </div>

        <nav className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <NavLink
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-semibold transition ${
                  isActive ? "bg-teal-50 text-teal-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                }`
              }
              to={link.to}
              key={link.to}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user?.role === "customer" && (
            <Link to="/cart" className="relative btn-secondary px-3" title="Cart">
              <ShoppingCart size={18} />
              {items.length > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-teal-700 px-1 text-xs font-bold text-white">
                  {items.length}
                </span>
              )}
            </Link>
          )}
          {user && (
            <Link to="/notifications" className="relative btn-secondary px-3" title="Notifications">
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-amber-500 px-1 text-xs font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}
          {user ? (
            <button className="btn-secondary" onClick={logout} title="Logout">
              <LogOut size={18} />
            </button>
          ) : (
            <Link className="btn-primary" to="/login">Login</Link>
          )}
          <button className="btn-secondary px-3 md:hidden" title="Menu" onClick={() => setOpen((value) => !value)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="mx-auto grid max-w-7xl gap-2">
            {links.map((link) => (
              <NavLink
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-semibold ${
                    isActive ? "bg-teal-50 text-teal-800" : "text-slate-700"
                  }`
                }
                to={link.to}
                key={link.to}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
