import { useNotifications } from "../context/NotificationContext.jsx";
import PageShell from "../components/PageShell.jsx";

export default function Notifications() {
  const { notifications, unreadCount } = useNotifications();

  return (
    <PageShell title="Notifications" subtitle={`${unreadCount} unread notifications`}>
      <div className="space-y-3">
        {notifications.map((item) => (
          <article className="panel p-4" key={item._id}>
            <div className="flex items-center justify-between">
              <p className="font-semibold">{item.type}</p>
              <span className="text-xs text-slate-500">{item.isRead ? "Read" : "Unread"}</span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{item.message}</p>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
