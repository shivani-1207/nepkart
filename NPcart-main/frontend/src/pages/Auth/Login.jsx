import { KeyRound, Mail, Phone, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageShell from "../../components/PageShell.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ emailOrPhone: "", password: "", role: "customer" });
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form);
      const target = form.role === "customer" ? "/" : `/${form.role === "delivery" ? "delivery" : form.role}`;
      navigate(target);
    } finally {
      setLoading(false);
    }
  }

  const roles = [
    ["customer", "Customer"],
    ["shopkeeper", "Shopkeeper"],
    ["delivery", "Delivery"],
    ["admin", "Admin"]
  ];

  return (
    <PageShell title="Login to Nepkart" subtitle="Use OTP for customers, or password login for shopkeepers, delivery partners, and admin.">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-lg border border-teal-100 bg-teal-50 p-6">
          <p className="badge-soft bg-white text-teal-800"><ShieldCheck size={14} /> Secure local commerce</p>
          <h2 className="mt-5 text-3xl font-black leading-tight text-slate-950">One login, separate panels for every role.</h2>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Customers can use email OTP. Shopkeepers and delivery partners remain pending until admin approval. Admin accounts are created only from backend seed script.
          </p>
          <div className="mt-6 grid gap-3">
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <p className="font-bold text-slate-950">Customer</p>
              <p className="text-sm text-slate-500">Browse shops, cart, wishlist, orders, profile.</p>
            </div>
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <p className="font-bold text-slate-950">Seller and Admin</p>
              <p className="text-sm text-slate-500">Approval, products, order status, and dashboard controls.</p>
            </div>
          </div>
        </section>

        <form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
          <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {roles.map(([value, label]) => (
              <button
                className={`rounded-md border px-3 py-2 text-sm font-bold transition ${
                  form.role === value ? "border-teal-600 bg-teal-50 text-teal-800" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
                type="button"
                key={value}
                onClick={() => setForm({ ...form, role: value })}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <label className="relative block">
              <span className="sr-only">Email or phone number</span>
              <Mail
  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
  size={18}
  aria-hidden="true"
/>
              <input 
                id="emailOrPhone"
                className="field field-with-icon" 
                placeholder="email or phone" 
                aria-label="Email or phone number"
                value={form.emailOrPhone} 
                onChange={(e) => setForm({ ...form, emailOrPhone: e.target.value.trim() })} 
              />
            </label>
            <label className="relative block">
              <span className="sr-only">Password</span>
              <KeyRound
  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
  size={18}
  aria-hidden="true"
/>
              <input 
                id="password"
                className="field field-with-icon" 
                type="password" 
                placeholder="Password" 
                aria-label="Password"
                value={form.password} 
                onChange={(e) => setForm({ ...form, password: e.target.value })} 
              />
            </label>
            <button className="btn-primary w-full" disabled={loading} aria-busy={loading}>{loading ? "Signing in..." : "Login"}</button>
          </div>

          <div className="mt-5 grid gap-2 text-sm sm:grid-cols-3">
            <Link className="rounded-md bg-teal-50 px-3 py-2 text-center font-bold text-teal-800" to="/otp"><Phone size={15} className="inline" /> OTP login</Link>
            <Link className="rounded-md bg-slate-50 px-3 py-2 text-center font-bold text-slate-700" to="/forgot-password">Forgot password</Link>
            <Link className="rounded-md bg-slate-50 px-3 py-2 text-center font-bold text-slate-700" to="/register">Create account</Link>
          </div>
        </form>
      </div>
    </PageShell>
  );
}
