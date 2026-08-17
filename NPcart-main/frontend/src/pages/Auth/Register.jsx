import { Bike, ShoppingBag, Store, UserRound } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageShell from "../../components/PageShell.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    role: "customer",
    vehicleType: "",
    shopName: "",
    shopCategory: "Grocery",
    shopAddress: ""
  });
  const [loading, setLoading] = useState(false);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    const payload = {
      name: form.name,
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      password: form.password,
      role: form.role,
      vehicleType: form.role === "delivery" ? form.vehicleType : undefined,
      shop:
        form.role === "shopkeeper"
          ? {
              name: form.shopName,
              category: form.shopCategory,
              phone: form.phone,
              address: { line1: form.shopAddress }
            }
          : undefined
    };

    try {
      const data = await register(payload);
      if (form.role === "customer") {
        navigate(data.user?.isProfileComplete ? "/" : "/profile");
      } else {
        navigate(`/${form.role === "delivery" ? "delivery" : "shopkeeper"}`);
      }
    } finally {
      setLoading(false);
    }
  }

  const roleCards = [
    { value: "customer", label: "Customer", icon: UserRound, note: "Order from nearby sellers" },
    { value: "shopkeeper", label: "Shopkeeper", icon: Store, note: "Needs admin approval" },
    { value: "delivery", label: "Delivery", icon: Bike, note: "Needs admin approval" }
  ];

  return (
    <PageShell title="Create your Nepkart account" subtitle="Customers can start quickly. Shopkeepers and delivery partners are reviewed by admin first.">
      <form onSubmit={submit} className="mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
        <div className="mb-6 grid gap-3 md:grid-cols-3">
          {roleCards.map(({ value, label, icon: Icon, note }) => (
            <button
              className={`rounded-lg border p-4 text-left transition ${
                form.role === value ? "border-teal-500 bg-teal-50 ring-4 ring-teal-100" : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
              key={value}
              type="button"
              onClick={() => update("role", value)}
            >
              <Icon className="mb-3 text-teal-700" size={24} />
              <p className="font-extrabold text-slate-950">{label}</p>
              <p className="text-sm text-slate-500">{note}</p>
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label htmlFor="fullname" className="relative block">
            <span className="sr-only">Full name</span>
            <input id="fullname" className="field" required placeholder="Full name" aria-label="Full name" value={form.name} onChange={(e) => update("name", e.target.value)} />
          </label>
          <label htmlFor="phone" className="relative block">
            <span className="sr-only">Phone number</span>
            <input id="phone" className="field" required placeholder="Phone number" aria-label="Phone number" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
          </label>
          <label htmlFor="email" className="relative block">
            <span className="sr-only">Email address</span>
            <input id="email" className="field" placeholder="Email optional" aria-label="Email address" value={form.email} onChange={(e) => update("email", e.target.value)} />
          </label>
          <label htmlFor="password" className="relative block">
            <span className="sr-only">Password</span>
            <input id="password" className="field" required type="password" placeholder="Password" aria-label="Password" value={form.password} onChange={(e) => update("password", e.target.value)} />
          </label>

          {form.role === "delivery" && <label htmlFor="vehicleType" className="relative block md:col-span-2"><span className="sr-only">Vehicle type</span><input id="vehicleType" className="field" placeholder="Vehicle type, for example Bike" aria-label="Vehicle type" value={form.vehicleType} onChange={(e) => update("vehicleType", e.target.value)} /></label>}
          {form.role === "shopkeeper" && (
            <>
              <div className="md:col-span-2 mt-2 flex items-center gap-2 rounded-lg bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-800">
                <ShoppingBag size={18} /> Shop details for admin review
              </div>
              <label htmlFor="shopname" className="relative block">
                <span className="sr-only">Shop name</span>
                <input id="shopname" className="field" required placeholder="Shop name" aria-label="Shop name" value={form.shopName} onChange={(e) => update("shopName", e.target.value)} />
              </label>
              <label htmlFor="shopcategory" className="relative block">
                <span className="sr-only">Shop category</span>
                <select id="shopcategory" className="field" value={form.shopCategory} aria-label="Shop category" onChange={(e) => update("shopCategory", e.target.value)}>
                  <option>Grocery</option>
                  <option>Medical</option>
                  <option>General</option>
                  <option>Stationery</option>
                </select>
              </label>
              <label htmlFor="shopaddress" className="relative block md:col-span-2">
                <span className="sr-only">Shop address</span>
                <textarea id="shopaddress" className="field" required placeholder="Shop address" aria-label="Shop address" value={form.shopAddress} onChange={(e) => update("shopAddress", e.target.value)} />
              </label>
            </>
          )}
        </div>

        <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Creating account..." : "Register"}</button>
        {form.role !== "customer" && (
          <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-center text-sm text-amber-900">
            After registration, admin gets an approval notification. You can use the panel after approval.
          </p>
        )}
      </form>
    </PageShell>
  );
}
