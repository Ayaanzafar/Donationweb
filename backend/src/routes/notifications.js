import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { getUserNotifications, getUnreadCount, markAsRead } from '../services/notificationService.js';
import { store } from '../data/store.js';

const router = express.Router();
const USE_MONGODB = process.env.USE_MONGODB === 'true';

/**
 * Get user notifications
 * GET /notifications
 */
router.get('/', authenticate, async (req, res) => {
  try {
    if (USE_MONGODB) {
      const notifications = await getUserNotifications(req.user.id);
      return res.json(notifications);
    } else {
      const notifications = store.notifications.filter(
        (n) => n.userId === req.user.id || req.user.role === 'admin'
      );
      return res.json(notifications);
    }
  } catch (error) {
    console.error('Get notifications error:', error);
    return res.status(500).json({ message: 'Failed to fetch notifications' });
  }
});

/**
 * Get unread count
 * GET /notifications/unread-count
 */
router.get('/unread-count', authenticate, async (req, res) => {
  try {
    if (USE_MONGODB) {
      const count = await getUnreadCount(req.user.id);
      return res.json({ count });
    } else {
      const count = store.notifications.filter(
        (n) => n.userId === req.user.id && !n.read
      ).length;
      return res.json({ count });
    }
  } catch (error) {
    console.error('Get unread count error:', error);
    return res.status(500).json({ message: 'Failed to fetch unread count' });
  }
});

/**
 * Mark notification as read
 * PUT /notifications/:id/read
 */
router.put('/:id/read', authenticate, async (req, res) => {
  try {
    if (USE_MONGODB) {
      const notification = await markAsRead(req.params.id, req.user.id);
      if (!notification) {
        return res.status(404).json({ message: 'Notification not found' });
      }
      return res.json(notification);
    } else {
      const notification = store.notifications.find(
        (n) => n.id === req.params.id && n.userId === req.user.id
      );
      if (!notification) {
        return res.status(404).json({ message: 'Notification not found' });
      }
      notification.read = true;
      return res.json(notification);
    }
  } catch (error) {
    console.error('Mark as read error:', error);
    return res.status(500).json({ message: 'Failed to mark notification as read' });
  }
});

/**
 * Mark all notifications as read
 * PUT /notifications/read-all
 */
router.put('/read-all', authenticate, async (req, res) => {
  try {
    if (USE_MONGODB) {
      const Notification = (await import('../models/Notification.js')).default;
      await Notification.updateMany(
        { userId: req.user.id, read: false },
        { read: true }
      );
      return res.json({ message: 'All notifications marked as read' });
    } else {
      store.notifications
        .filter((n) => n.userId === req.user.id && !n.read)
        .forEach((n) => (n.read = true));
      return res.json({ message: 'All notifications marked as read' });
    }
  } catch (error) {
    console.error('Mark all as read error:', error);
    return res.status(500).json({ message: 'Failed to mark all notifications as read' });
  }
});

export default router;

