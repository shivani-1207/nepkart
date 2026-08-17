import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/client.js";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  async function refresh() {
    if (!localStorage.getItem("nepkartToken")) return;
    const { data } = await api.get("/notifications");
    setNotifications(data.notifications);
    setUnreadCount(data.unreadCount);
  }

  useEffect(() => {
    refresh().catch(() => {});
  }, []);

  const value = useMemo(() => ({ notifications, unreadCount, refresh }), [notifications, unreadCount]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  return useContext(NotificationContext);
}
