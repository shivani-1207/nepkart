import { Bell } from "lucide-react";
import { useNotifications } from "../context/NotificationContext.jsx";

export default function NotificationBell() {
  const { unreadCount } = useNotifications();

  return (
    <span className="relative inline-flex">
      <Bell size={20} />
      {unreadCount > 0 && (
        <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-xs font-bold text-white">
          {unreadCount}
        </span>
      )}
    </span>
  );
}
