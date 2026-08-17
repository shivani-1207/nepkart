import { Package, ReceiptText, Store } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";
import StatGrid from "../../components/StatGrid.jsx";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const isApproved = Boolean(data?.shop?.isApproved);

  useEffect(() => {
    api.get("/shopkeeper/dashboard").then((res) => setData(res.data));
  }, []);

  return (
    <PageShell title="Shopkeeper dashboard" subtitle={isApproved ? "Your shop is live." : "Your shop is waiting for admin approval."}>
      <StatGrid stats={[
        { label: "Orders", value: data?.orders || 0 },
        { label: "Products", value: data?.products || 0 },
        { label: "Revenue", value: `INR ${data?.revenue || 0}` },
        { label: "Approval", value: isApproved ? "Live" : "Pending" }
      ]} />
      {!isApproved && (
        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          After admin approval, your products and orders become active. For now, please keep your shop profile complete.
        </div>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Link className="btn-secondary" to="/shopkeeper/profile"><Store size={18} /> Shop profile</Link>
        <Link className={`${isApproved ? "btn-secondary" : "btn-secondary pointer-events-none opacity-50"}`} to="/shopkeeper/products"><Package size={18} /> Products</Link>
        <Link className={`${isApproved ? "btn-secondary" : "btn-secondary pointer-events-none opacity-50"}`} to="/shopkeeper/orders"><ReceiptText size={18} /> Orders</Link>
      </div>
    </PageShell>
  );
}
