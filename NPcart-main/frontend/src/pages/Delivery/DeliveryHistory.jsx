import { useEffect, useState } from "react";
import api from "../../api/client.js";
import OrderCard from "../../components/OrderCard.jsx";
import PageShell from "../../components/PageShell.jsx";

export default function DeliveryHistory() {
  const [data, setData] = useState({ orders: [], earnings: 0 });

  useEffect(() => {
    api.get("/delivery/history").then((res) => setData(res.data));
  }, []);

  return (
    <PageShell title="Delivery history" subtitle={`Estimated earnings: INR ${data.earnings}`}>
      <div className="space-y-4">
        {data.orders.map((order) => <OrderCard order={order} key={order._id} />)}
      </div>
    </PageShell>
  );
}
