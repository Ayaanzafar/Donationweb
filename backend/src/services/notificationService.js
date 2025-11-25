import Notification from '../models/Notification.js';
import { emitToUser } from './socketService.js';

export const createNotification = async ({ userId, type, title, message, data = {} }) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      data,
    });

    // Emit real-time notification via Socket.IO
    emitToUser(userId, 'notification', notification);

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

export const markAsRead = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { read: true },
      { new: true }
    );
    return notification;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return null;
  }
};

export const getUserNotifications = async (userId, limit = 50) => {
  try {
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit);
    return notifications;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
};

export const getUnreadCount = async (userId) => {
  try {
    const count = await Notification.countDocuments({ userId, read: false });
    return count;
  } catch (error) {
    console.error('Error counting unread notifications:', error);
    return 0;
  }
};

