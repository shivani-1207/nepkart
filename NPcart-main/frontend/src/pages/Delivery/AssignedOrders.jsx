import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/client.js";
import OrderCard from "../../components/OrderCard.jsx";
import PageShell from "../../components/PageShell.jsx";

const statuses = ["Picked Up", "Out for Delivery", "Delivered", "Rejected"];

export default function AssignedOrders() {
  const [orders, setOrders] = useState([]);

  async function load() {
    const { data } = await api.get("/delivery/orders");
    setOrders(data.orders);
  }

  async function update(order, status) {
    await api.patch(`/delivery/orders/${order._id}/status`, { status });
    toast.success(`Delivery marked ${status}`);
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <PageShell title="Assigned orders" subtitle="Update pickup and delivery progress for customer tracking.">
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
