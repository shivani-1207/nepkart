import { Link } from "react-router-dom";
import PageShell from "../../components/PageShell.jsx";

export default function Dashboard() {
  return (
    <PageShell title="Delivery dashboard" subtitle="View assigned orders, update delivery status, and track earnings.">
      <div className="grid gap-4 md:grid-cols-2">
        <Link className="panel p-5 transition hover:border-teal-400" to="/delivery/orders">
          <h3 className="font-bold">Assigned orders</h3>
          <p className="mt-2 text-sm text-slate-600">Accept, pick up, and deliver orders assigned by shopkeepers.</p>
        </Link>
        <Link className="panel p-5 transition hover:border-teal-400" to="/delivery/history">
          <h3 className="font-bold">Delivery history</h3>
          <p className="mt-2 text-sm text-slate-600">See completed deliveries and estimated earnings.</p>
        </Link>
      </div>
    </PageShell>
  );
}
