import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { CreditCard, Home, Loader2, MapPin, PackageCheck, Wallet } from "lucide-react";
import api from "../../api/client.js";
import CouponInput from "../../components/CouponInput.jsx";
import PageShell from "../../components/PageShell.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useCart } from "../../context/CartContext.jsx";

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, total, clear } = useCart();
  const savedAddresses = user?.addresses || [];
  const defaultAddress = savedAddresses.find((item) => item.isDefault) || savedAddresses[0];
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [coupon, setCoupon] = useState(null);
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?._id || "manual");
  const [address, setAddress] = useState(defaultAddress || { line1: "", line2: "", landmark: "", city: "Siddhartha Nagar", state: "Uttar Pradesh", pincode: "" });
  const [placing, setPlacing] = useState(false);
  const shop = items[0]?.shop;
  const finalAmount = useMemo(() => Math.max(total - (coupon?.discountAmount || 0), 0), [total, coupon]);

  function chooseAddress(value) {
    setSelectedAddressId(value);
    if (value === "manual") {
      setAddress({ line1: "", line2: "", landmark: "", city: "Siddhartha Nagar", state: "Uttar Pradesh", pincode: "" });
      return;
    }

    const selected = savedAddresses.find((item) => item._id === value);
    if (selected) setAddress(selected);
  }

  async function loadRazorpay() {
    if (window.Razorpay) return true;
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function recordPaymentFailure(orderId, reason) {
    if (!orderId) return;

    try {
      await api.post("/payment/failed", { orderId, reason });
    } catch {
      // UI already shows the failure; this best-effort call only keeps backend status synced.
    }
  }

  async function placeOrder() {
    if (placing) return;
    if (!items.length) {
      toast.error("Your cart is empty.");
      return;
    }
    if (!address.line1) {
      toast.error("Add delivery address before placing order.");
      return;
    }

    setPlacing(true);
    let createdOrderId = "";

    try {
      const { data } = await api.post("/orders", {
        shop,
        items: items.map((item) => ({ product: item.product, quantity: item.quantity })),
        couponCode: coupon?.code,
        paymentMethod,
        deliveryAddress: address
      });
      createdOrderId = data.order._id;

      if (paymentMethod === "COD") {
        clear();
        navigate("/payment/success", { state: { orderId: createdOrderId, method: "COD", amount: data.order.finalAmount } });
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded) {
        await recordPaymentFailure(createdOrderId, "Razorpay checkout could not load.");
        toast.error("Could not load Razorpay checkout.");
        navigate("/payment/failed", { state: { orderId: createdOrderId, message: "Razorpay checkout could not load." } });
        return;
      }

      const payment = await api.post("/payment/create-order", { orderId: createdOrderId });
      const options = {
        key: payment.data.key,
        amount: payment.data.razorpayOrder.amount,
        currency: "INR",
        name: "Nepkart",
        description: "Local order payment",
        order_id: payment.data.razorpayOrder.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || ""
        },
        notes: {
          orderId: createdOrderId,
          shopId: shop
        },
        theme: {
          color: "#0f766e"
        },
        handler: async (response) => {
          try {
            await api.post("/payment/verify", {
              orderId: createdOrderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });
            clear();
            navigate("/payment/success", {
              state: {
                orderId: createdOrderId,
                method: "Online",
                paymentId: response.razorpay_payment_id,
                amount: data.order.finalAmount
              }
            });
          } catch (error) {
            await recordPaymentFailure(createdOrderId, error.message);
            toast.error(error.message);
            navigate("/payment/failed", { state: { orderId: createdOrderId, message: error.message } });
          }
        },
        modal: {
          ondismiss: async () => {
            await recordPaymentFailure(createdOrderId, "Payment window was closed before completion.");
            toast.error("Payment was cancelled.");
            navigate("/payment/failed", { state: { orderId: createdOrderId, message: "Payment window was closed before completion." } });
          }
        }
      };

      new window.Razorpay(options).open();
    } catch (error) {
      await recordPaymentFailure(createdOrderId, error.message);
      toast.error(error.message);
      if (createdOrderId) {
        navigate("/payment/failed", { state: { orderId: createdOrderId, message: error.message } });
      }
    } finally {
      setPlacing(false);
    }
  }

  return (
    <PageShell title="Checkout" subtitle="Coupon discount is validated by backend before COD or online payment.">
      <div className="grid gap-6 lg:grid-cols-[1fr_370px]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-teal-50 text-teal-700"><MapPin size={20} /></span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">Delivery address</h2>
              <p className="text-sm text-slate-500">Use saved profile address or enter a new one.</p>
            </div>
          </div>
          <div className="space-y-4">
          {savedAddresses.length > 0 && (
            <select className="field" value={selectedAddressId} onChange={(e) => chooseAddress(e.target.value)}>
              {savedAddresses.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.label || "Address"} {item.isDefault ? "(Default)" : ""} - {item.line1}
                </option>
              ))}
              <option value="manual">Enter a new address manually</option>
            </select>
          )}
          <textarea className="field" placeholder="House, street, landmark" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
          <div className="grid gap-3 md:grid-cols-2">
            <input className="field" placeholder="Nearby landmark" value={address.landmark || ""} onChange={(e) => setAddress({ ...address, landmark: e.target.value })} />
            <input className="field" placeholder="Line 2 optional" value={address.line2 || ""} onChange={(e) => setAddress({ ...address, line2: e.target.value })} />
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <input className="field" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
            <input className="field" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
            <input className="field" placeholder="Pincode" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} />
          </div>
          {!savedAddresses.length && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Tip: save your address in Profile once, then checkout will auto-fill it.
            </p>
          )}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-50 text-slate-700"><Wallet size={20} /></span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-950">Payment method</h2>
                <p className="text-sm text-slate-500">Choose COD now or Razorpay for online payment.</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["COD", "Cash on Delivery", Home],
                ["Online", "Online Payment", CreditCard]
              ].map(([value, label, Icon]) => (
                <button
                  className={`rounded-lg border p-4 text-left transition ${
                    paymentMethod === value ? "border-teal-500 bg-teal-50 ring-4 ring-teal-100" : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                  key={value}
                  type="button"
                  onClick={() => setPaymentMethod(value)}
                >
                  <Icon className="mb-3 text-teal-700" size={22} />
                  <p className="font-extrabold text-slate-950">{label}</p>
                  <p className="text-sm text-slate-500">{value === "COD" ? "Pay when delivered" : "UPI, card, net banking"}</p>
                </button>
              ))}
            </div>
          </div>
          <CouponInput shop={shop} totalAmount={total} onApplied={setCoupon} />
        </section>
        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-teal-50 text-teal-700"><PackageCheck size={20} /></span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">Order summary</h2>
              <p className="text-sm text-slate-500">{items.length} cart items</p>
            </div>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><strong>INR {total}</strong></div>
            <div className="flex justify-between"><span className="text-slate-500">Discount</span><strong className="text-teal-700">INR {coupon?.discountAmount || 0}</strong></div>
            <div className="flex justify-between"><span className="text-slate-500">Payment</span><strong>{paymentMethod}</strong></div>
            <div className="border-t border-slate-200 pt-3 text-xl">
              <div className="flex justify-between"><span>Total</span><strong>INR {finalAmount}</strong></div>
            </div>
          </div>
          <button className="btn-primary mt-5 w-full" onClick={placeOrder} disabled={!items.length || !address.line1 || placing}>
            {placing ? <Loader2 className="animate-spin" size={18} /> : <CreditCard size={18} />}
            {placing ? "Processing..." : paymentMethod === "Online" ? "Pay with Razorpay" : "Place COD order"}
          </button>
          {!address.line1 && <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">Add delivery address before placing order.</p>}
        </aside>
      </div>
    </PageShell>
  );
}
