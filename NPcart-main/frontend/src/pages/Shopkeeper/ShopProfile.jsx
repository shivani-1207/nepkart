import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";

export default function ShopProfile() {
  const [form, setForm] = useState({ name: "", category: "Grocery", phone: "", address: { line1: "" } });

  useEffect(() => {
    api.get("/shopkeeper/shop").then((res) => {
      if (res.data.shop) setForm(res.data.shop);
    });
  }, []);

  async function save(e) {
    e.preventDefault();
    const method = form._id ? "put" : "post";
    await api[method]("/shopkeeper/shop", form);
    toast.success("Shop profile saved");
  }

  return (
    <PageShell title="Shop profile" subtitle="Shop details go live only after admin approval.">
      <form onSubmit={save} className="panel mx-auto max-w-2xl space-y-4 p-5">
        <input className="field" required placeholder="Shop name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Grocery</option><option>Medical</option><option>General</option><option>Stationery</option></select>
        <input className="field" required placeholder="Shop phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <textarea className="field" required placeholder="Shop address" value={form.address?.line1 || ""} onChange={(e) => setForm({ ...form, address: { ...form.address, line1: e.target.value } })} />
        <button className="btn-primary">Save shop</button>
      </form>
    </PageShell>
  );
}
