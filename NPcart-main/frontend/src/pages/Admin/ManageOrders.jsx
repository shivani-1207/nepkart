import { useEffect, useState } from "react";
import api from "../../api/client.js";
import OrderCard from "../../components/OrderCard.jsx";
import PageShell from "../../components/PageShell.jsx";

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/admin/orders").then((res) => setOrders(res.data.orders));
  }, []);

  return (
    <PageShell title="All platform orders" subtitle="Admin can monitor every order across all shops.">
      <div className="space-y-4">
        {orders.map((order) => <OrderCard order={order} key={order._id} />)}
      </div>
    </PageShell>
  );
}
