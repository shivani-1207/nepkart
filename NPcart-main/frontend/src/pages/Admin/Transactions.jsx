import { useEffect, useState } from "react";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/transactions")
      .then((res) => setTransactions(res.data.transactions))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageShell title="Transactions" subtitle="All Razorpay and COD payment records in one place.">
      {loading && <div className="panel animate-pulse text-slate-500">Loading transactions...</div>}
      {error && <div className="rounded-lg border border-rose-100 bg-rose-50 p-4 text-rose-700">{error}</div>}
      {!loading && !error && transactions.length === 0 && (
        <div className="panel text-slate-500">No transactions yet. Online and COD orders will appear here.</div>
      )}
      {!loading && !error && transactions.length > 0 && (
      <div className="panel overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr><th className="p-3">Order</th><th className="p-3">User</th><th className="p-3">Method</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3">Razorpay</th></tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr className="border-t" key={tx._id}>
                <td className="p-3">{tx.orderId?._id?.slice(-8)}</td>
                <td className="p-3">{tx.userId?.phone || tx.userId?.email || "-"}</td>
                <td className="p-3">{tx.orderId?.paymentMethod || "-"}</td>
                <td className="p-3">INR {tx.amount}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-bold ${
                    tx.status === "Paid" ? "bg-emerald-50 text-emerald-700" : tx.status === "Failed" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"
                  }`}>
                    {tx.status}
                  </span>
                </td>
                <td className="p-3">{tx.razorpayId || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </PageShell>
  );
}
