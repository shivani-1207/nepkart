import Notification from "../models/Notification.js";

export async function myNotifications(req, res) {
  const notifications = await Notification.find({ user: req.user._id }).sort("-createdAt").limit(100);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  res.json({ notifications, unreadCount });
}

export async function markRead(req, res) {
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { isRead: true });
  res.json({ message: "Notification marked as read." });
}

export async function markAllRead(req, res) {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: "All notifications marked as read." });
}
