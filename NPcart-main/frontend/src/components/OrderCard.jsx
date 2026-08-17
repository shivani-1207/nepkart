import { Check, Clock3, Truck } from "lucide-react";

const steps = ["Placed", "Confirmed", "Packed", "Picked Up", "Out for Delivery", "Delivered"];

export default function OrderCard({ order, action }) {
  const activeIndex = steps.indexOf(order.status);

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex flex-col justify-between gap-3 md:flex-row">
        <div>
          <p className="text-sm text-slate-500">Order #{order._id?.slice(-8)}</p>
          <h3 className="text-lg font-extrabold text-slate-950">{order.shop?.name || "Shop order"}</h3>
          <p className="text-sm text-slate-600">{order.products?.length || 0} items | INR {order.finalAmount}</p>
        </div>
        <div className="text-sm md:text-right">
          <p className="badge-soft bg-teal-50 text-teal-800">{order.status}</p>
          <p className="text-slate-500">{order.paymentMethod} | {order.paymentStatus}</p>
        </div>
      </div>
      <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        {steps.map((step, index) => {
          const done = index < activeIndex;
          const active = index === activeIndex;

          return (
            <div
              key={step}
              className={`rounded-lg border px-3 py-3 text-center ${
                done
                  ? "border-teal-200 bg-teal-50 text-teal-800"
                  : active
                    ? "border-amber-200 bg-amber-50 text-amber-800"
                    : "border-slate-200 bg-slate-50 text-slate-500"
              }`}
            >
              <div className="mx-auto mb-2 grid h-7 w-7 place-items-center rounded-full bg-white shadow-sm">
                {done ? <Check size={15} /> : active ? <Truck size={15} /> : <Clock3 size={15} />}
              </div>
              <p className="text-xs font-bold">{step}</p>
          </div>
          );
        })}
      </div>
      {action && <div className="mt-4">{action}</div>}
    </article>
  );
}
