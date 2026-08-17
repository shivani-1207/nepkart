import { ArrowLeft, CreditCard, ShoppingCart, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import PageShell from "../../components/PageShell.jsx";
import { useCart } from "../../context/CartContext.jsx";

export default function Cart() {
  const { items, remove, total } = useCart();

  return (
    <PageShell title="Your cart" subtitle="Nepkart orders are shop-wise. Keep items from one shop in one checkout.">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {!items.length && (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
              <ShoppingCart className="mx-auto text-slate-400" size={42} />
              <h2 className="mt-4 text-xl font-extrabold text-slate-950">Your cart is empty</h2>
              <p className="mt-2 text-sm text-slate-500">Add products from nearby approved shops to start checkout.</p>
              <Link className="btn-primary mt-5" to="/"><ArrowLeft size={17} /> Browse shops</Link>
            </div>
          )}

          {items.map((item) => (
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft" key={item.product}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <img
                    src={item.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80"}
                    alt={item.name}
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="line-clamp-1 font-extrabold text-slate-950">{item.name}</h3>
                    <p className="text-sm text-slate-500">Qty {item.quantity} | INR {item.price} each</p>
                    <p className="text-xs font-semibold text-teal-700">{item.shop?.name || "Local seller"}</p>
                  </div>
                </div>
                <button className="btn-secondary px-3" onClick={() => remove(item.product)} title="Remove">
                  <Trash2 size={17} />
                </button>
              </div>
              <div className="mt-3 flex justify-between rounded-md bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700">
                <span>Item total</span>
                <span>INR {item.price * item.quantity}</span>
              </div>
            </div>
          ))}
        </div>
        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-950">Order summary</h2>
            <span className="badge-soft bg-teal-50 text-teal-800">{items.length} items</span>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><strong>INR {total}</strong></div>
            <div className="flex justify-between"><span className="text-slate-500">Delivery fee</span><strong className="text-emerald-700">FREE</strong></div>
            <div className="flex justify-between"><span className="text-slate-500">Coupon discount</span><strong>INR 0</strong></div>
            <div className="border-t border-slate-200 pt-3 text-lg">
              <div className="flex justify-between"><span>Total</span><strong>INR {total}</strong></div>
            </div>
          </div>
          <Link className={`btn-primary mt-5 w-full ${!items.length ? "pointer-events-none opacity-50" : ""}`} to="/checkout">
            <CreditCard size={18} /> Proceed to checkout
          </Link>
          <Link className="btn-secondary mt-3 w-full" to="/">
            <ArrowLeft size={17} /> Continue shopping
          </Link>
          <p className="mt-4 text-center text-xs text-slate-500">COD and Razorpay options are available at checkout.</p>
        </aside>
      </div>
    </PageShell>
  );
}
