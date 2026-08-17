import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";

export default function ManageCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({ code: "", discountType: "flat", discountValue: "", minOrderAmount: 0, expiryDate: "", usageLimit: 1 });

  async function load() {
    const { data } = await api.get("/admin/coupons");
    setCoupons(data.coupons);
  }

  async function create(e) {
    e.preventDefault();
    await api.post("/admin/coupons", form);
    toast.success("Coupon created");
    setForm({ ...form, code: "", discountValue: "" });
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <PageShell title="Manage coupons" subtitle="Create platform coupons or shop-specific offers.">
      <form onSubmit={create} className="panel mb-6 grid gap-3 p-4 md:grid-cols-6">
        <input className="field" placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
        <select className="field" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}><option value="flat">Flat</option><option value="percent">Percent</option></select>
        <input className="field" type="number" placeholder="Value" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} />
        <input className="field" type="number" placeholder="Min order" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })} />
        <input className="field" type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
        <button className="btn-primary">Create</button>
      </form>
      <div className="grid gap-4 md:grid-cols-3">
        {coupons.map((coupon) => (
          <article className="panel p-4" key={coupon._id}>
            <h3 className="font-bold">{coupon.code}</h3>
            <p className="text-sm text-slate-500">{coupon.discountType} | {coupon.discountValue}</p>
            <p className="text-sm text-slate-500">Used {coupon.usedCount}/{coupon.usageLimit}</p>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
