import { useEffect, useState } from "react";
import api from "../../api/client.js";
import OrderCard from "../../components/OrderCard.jsx";
import PageShell from "../../components/PageShell.jsx";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/customer/orders").then((res) => setOrders(res.data.orders));
  }, []);

  return (
    <PageShell title="Order history" subtitle="Track every order from placement to delivery.">
      <div className="space-y-4">
        {orders.map((order) => <OrderCard order={order} key={order._id} />)}
      </div>
    </PageShell>
  );
}
