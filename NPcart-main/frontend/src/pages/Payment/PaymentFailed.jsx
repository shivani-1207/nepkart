import { AlertCircle, RotateCcw } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import PageShell from "../../components/PageShell.jsx";

export default function PaymentFailed() {
  const { state } = useLocation();

  return (
    <PageShell title="Payment failed" subtitle="Your online payment was not confirmed. You can retry checkout or choose COD.">
      <section className="mx-auto max-w-xl rounded-lg border border-rose-100 bg-white p-6 text-center shadow-soft">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-700">
          <AlertCircle size={30} />
        </span>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-950">Payment not completed</h2>
        <p className="mt-2 text-slate-600">
          {state?.message || "Razorpay did not confirm this payment. No successful online payment was recorded."}
        </p>
        {state?.orderId && (
          <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
            Order ID: <span className="font-semibold">{state.orderId}</span>
          </p>
        )}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link className="btn-primary" to="/checkout"><RotateCcw size={18} /> Retry payment</Link>
          <Link className="btn-secondary" to="/cart">Back to cart</Link>
        </div>
      </section>
    </PageShell>
  );
}
