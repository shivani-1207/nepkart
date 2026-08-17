import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";
import StatGrid from "../../components/StatGrid.jsx";

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/dashboard").then((res) => setStats(res.data));
  }, []);

  return (
    <PageShell title="Admin dashboard" subtitle="Platform overview for users, shops, orders, revenue, and commission.">
      <StatGrid
        stats={[
          { label: "Orders", value: stats?.totalOrders || 0 },
          { label: "Users", value: stats?.totalUsers || 0 },
          { label: "Shops", value: stats?.totalShops || 0 },
          { label: "Pending approvals", value: stats?.pendingApprovals || 0 }
        ]}
      />
      {(stats?.pendingApprovals || 0) > 0 && (
        <div className="mt-5 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {stats.pendingShops || 0} shop requests and {stats.pendingDeliveryAgents || 0} delivery-agent requests need review.
        </div>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-5">
        {[
          ["Users", "/admin/users"],
          ["Shops", "/admin/shops"],
          ["Orders", "/admin/orders"],
          ["Coupons", "/admin/coupons"],
          ["Transactions", "/admin/transactions"]
        ].map(([label, to]) => <Link className="btn-secondary" key={to} to={to}>{label}</Link>)}
      </div>
    </PageShell>
  );
}
