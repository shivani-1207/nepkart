import { useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client.js";

export default function CouponInput({ shop, totalAmount, onApplied }) {
  const [code, setCode] = useState("");

  async function apply() {
    const { data } = await api.post("/coupons/apply", { code, shop, totalAmount });
    onApplied(data);
    toast.success(`Coupon applied: INR ${data.discountAmount} off`);
  }

  return (
    <div className="mt-5 flex gap-2 rounded-lg bg-slate-50 p-3">
      <input className="field" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
      <button className="btn-secondary" onClick={apply} type="button">Apply</button>
    </div>
  );
}
