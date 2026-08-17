import { Check, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";

function statusOf(user) {
  if (user.approvalStatus) return user.approvalStatus;
  return user.isApproved ? "approved" : "pending";
}

export default function ManageUsers() {
  const [role, setRole] = useState("delivery");
  const [users, setUsers] = useState([]);

  async function load() {
    try {
      const { data } = await api.get(`/admin/users${role ? `?role=${role}` : ""}`);
      setUsers(data.users);
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function update(user, payload) {
    try {
      await api.patch(`/admin/users/${user._id}/status`, payload);
      toast.success("User updated");
      await load();
    } catch (error) {
      toast.error(error.message);
    }
  }

  useEffect(() => {
    load();
  }, [role]);

  return (
    <PageShell
      title="Manage users"
      subtitle="Approve delivery agents and block abusive accounts. Shopkeepers are approved from Shop Approvals."
      actions={
        <select className="field w-48" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="delivery">Delivery agents</option>
          <option value="shopkeeper">Shopkeepers</option>
          <option value="customer">Customers</option>
          <option value="">All non-admin users</option>
        </select>
      }
    >
      <div className="space-y-3">
        {users.filter((user) => user.role !== "admin").map((user) => {
          const status = statusOf(user);
          return (
            <div className="panel flex flex-col justify-between gap-3 p-4 md:flex-row md:items-center" key={user._id}>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{user.name}</h3>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold">{status}</span>
                  {user.isBlocked && <span className="rounded-md bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-800">blocked</span>}
                </div>
                <p className="mt-1 text-sm text-slate-500">{user.role} | {user.phone || "no phone"} | {user.email || "no email"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {user.role === "delivery" && status !== "approved" && (
                  <button className="btn-primary" onClick={() => update(user, { approvalStatus: "approved" })}>
                    <Check size={16} /> Approve
                  </button>
                )}
                {user.role === "delivery" && status !== "rejected" && (
                  <button className="btn-secondary" onClick={() => update(user, { approvalStatus: "rejected" })}>
                    <X size={16} /> Reject
                  </button>
                )}
                <button className="btn-secondary" onClick={() => update(user, { isBlocked: !user.isBlocked })}>
                  <ShieldCheck size={16} /> {user.isBlocked ? "Unblock" : "Block"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}
