import { CheckCircle2, ReceiptText } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import PageShell from "../../components/PageShell.jsx";

export default function PaymentSuccess() {
  const { state } = useLocation();

  return (
    <PageShell title="Order placed successfully" subtitle="Your order receipt and live status are available in order history.">
      <section className="mx-auto max-w-xl rounded-lg border border-emerald-100 bg-white p-6 text-center shadow-soft">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 size={30} />
        </span>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-950">Payment Successful</h2>
        <p className="mt-2 text-slate-600">
          {state?.method === "COD" ? "Your COD order has been placed." : "Your Razorpay payment has been verified successfully."}
        </p>
        <div className="mt-5 rounded-lg bg-slate-50 p-4 text-left text-sm text-slate-600">
          <p className="flex items-center gap-2 font-bold text-slate-900"><ReceiptText size={18} /> Receipt details</p>
          <p className="mt-2">Order ID: <span className="font-semibold">{state?.orderId || "Available in order history"}</span></p>
          {state?.paymentId && <p>Razorpay Payment ID: <span className="font-semibold">{state.paymentId}</span></p>}
          {state?.amount !== undefined && <p>Total Amount: <span className="font-semibold">INR {state.amount}</span></p>}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link className="btn-secondary" to="/">Continue Shopping</Link>
          <Link className="btn-primary" to="/orders">View Orders</Link>
        </div>
      </section>
    </PageShell>
  );
}
