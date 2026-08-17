import { Check, Clock3, RotateCcw, Store, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";

function statusOf(shop) {
  if (shop.approvalStatus) return shop.approvalStatus;
  return shop.isApproved ? "approved" : "pending";
}

export default function ManageShops() {
  const [shops, setShops] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/shops");
      setShops(data.shops);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateApproval(shop, approvalStatus) {
    try {
      await api.patch(`/admin/shops/${shop._id}/approval`, { approvalStatus });
      toast.success(
        approvalStatus === "approved"
          ? "Shop approved and live"
          : approvalStatus === "rejected"
            ? "Shop registration rejected"
            : "Shop moved back to pending"
      );
      await load();
    } catch (error) {
      toast.error(error.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(
    () => ({
      all: shops.length,
      pending: shops.filter((shop) => statusOf(shop) === "pending").length,
      approved: shops.filter((shop) => statusOf(shop) === "approved").length,
      rejected: shops.filter((shop) => statusOf(shop) === "rejected").length
    }),
    [shops]
  );

  const visibleShops = filter === "all" ? shops : shops.filter((shop) => statusOf(shop) === filter);

  return (
    <PageShell title="Shop approvals" subtitle="Only you, as an admin, can make a registered shop live on Nepkart.">
      <div className="mb-5 flex flex-wrap gap-2">
        {["pending", "approved", "rejected", "all"].map((status) => (
          <button
            className={filter === status ? "btn-primary" : "btn-secondary"}
            key={status}
            onClick={() => setFilter(status)}
            type="button"
          >
            {status === "pending" && <Clock3 size={16} />}
            {status.charAt(0).toUpperCase() + status.slice(1)} ({counts[status]})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="panel p-5 text-sm text-slate-600">Loading shop requests...</div>
      ) : visibleShops.length === 0 ? (
        <div className="panel p-6 text-center">
          <Store className="mx-auto text-slate-400" size={30} />
          <p className="mt-2 font-semibold">No {filter} shops</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleShops.map((shop) => {
            const status = statusOf(shop);
            return (
              <article className="panel p-4" key={shop._id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-500">{shop.category}</p>
                    <h3 className="text-lg font-bold">{shop.name}</h3>
                  </div>
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-semibold ${
                      status === "approved"
                        ? "bg-emerald-50 text-emerald-800"
                        : status === "rejected"
                          ? "bg-rose-50 text-rose-800"
                          : "bg-amber-50 text-amber-900"
                    }`}
                  >
                    {status}
                  </span>
                </div>
                <div className="mt-3 space-y-1 text-sm text-slate-600">
                  <p><strong>Owner:</strong> {shop.owner?.name}</p>
                  <p><strong>Email:</strong> {shop.owner?.email || "Not provided"}</p>
                  <p><strong>Phone:</strong> {shop.phone}</p>
                  <p><strong>Address:</strong> {shop.address?.line1}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {status !== "approved" && (
                    <button className="btn-primary" onClick={() => updateApproval(shop, "approved")}>
                      <Check size={16} /> Approve
                    </button>
                  )}
                  {status !== "rejected" && (
                    <button className="btn-secondary" onClick={() => updateApproval(shop, "rejected")}>
                      <X size={16} /> Reject
                    </button>
                  )}
                  {status !== "pending" && (
                    <button className="btn-secondary" onClick={() => updateApproval(shop, "pending")}>
                      <RotateCcw size={16} /> Reopen
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}
