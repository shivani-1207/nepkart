import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/client.js";
import OrderCard from "../../components/OrderCard.jsx";
import PageShell from "../../components/PageShell.jsx";

const statuses = ["Confirmed", "Packed", "Out for Delivery", "Delivered", "Rejected"];

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);

  async function load() {
    const { data } = await api.get("/shopkeeper/orders");
    setOrders(data.orders);
  }

  async function update(order, status) {
    await api.patch(`/shopkeeper/orders/${order._id}`, { status });
    toast.success(`Order marked ${status}`);
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <PageShell title="Incoming orders" subtitle="Accept, reject, pack, and hand orders over for delivery.">
      <div className="space-y-4">
        {orders.map((order) => (
          <OrderCard
            key={order._id}
            order={order}
            action={<div className="flex flex-wrap gap-2">{statuses.map((status) => <button className="btn-secondary" key={status} onClick={() => update(order, status)}>{status}</button>)}</div>}
          />
        ))}
      </div>
    </PageShell>
  );
}
