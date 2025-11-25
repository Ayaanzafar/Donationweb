import express from 'express';
import User from '../models/User.js';
import Report from '../models/Report.js';
import DonationListing from '../models/DonationListing.js';
import DonationRequest from '../models/DonationRequest.js';
import Delivery from '../models/Delivery.js';
import { authenticate } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roles.js';
import { store } from '../data/store.js';
import crypto from 'node:crypto';

const router = express.Router();
const USE_MONGODB = process.env.USE_MONGODB === 'true';

/**
 * UC-29: View all users
 * GET /admin/users
 */
router.get('/users', authenticate, requireRoles('admin'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const users = await User.find().select('-password').sort({ createdAt: -1 });
      return res.json(users);
    } else {
      const users = store.users.map(({ password, ...safe }) => safe);
      return res.json(users);
    }
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({ message: 'Failed to fetch users' });
  }
});

/**
 * Update user role or status (admin only)
 * PUT /admin/users/:id
 */
router.put('/users/:id', authenticate, requireRoles('admin'), async (req, res) => {
  try {
    const { role, verified } = req.body;

    if (USE_MONGODB) {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (role) user.role = role;
      if (typeof verified === 'boolean') user.verified = verified;

      await user.save();
      return res.json(user.toJSON());
    } else {
      const user = store.users.find((u) => u.id === req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (role) user.role = role;
      if (typeof verified === 'boolean') user.verified = verified;
      user.updatedAt = new Date().toISOString();

      const { password, ...safeUser } = user;
      return res.json(safeUser);
    }
  } catch (error) {
    console.error('Update user error:', error);
    return res.status(500).json({ message: 'Failed to update user' });
  }
});

/**
 * Create report/complaint
 * POST /admin/reports
 */
router.post('/reports', authenticate, async (req, res) => {
  try {
    const { category, subject, message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message required' });
    }

    if (USE_MONGODB) {
      const report = await Report.create({
        reporterId: req.user.id,
        category: category || 'other',
        subject,
        message,
      });

      return res.status(201).json(report);
    } else {
      const report = {
        id: crypto.randomUUID(),
        reporterId: req.user.id,
        category: category || 'other',
        subject,
        message,
        status: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.reports.push(report);
      return res.status(201).json(report);
    }
  } catch (error) {
    console.error('Create report error:', error);
    return res.status(500).json({ message: 'Failed to create report' });
  }
});

/**
 * UC-30: View all reports/complaints
 * GET /admin/reports
 */
router.get('/reports', authenticate, requireRoles('admin'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const reports = await Report.find()
        .populate('reporterId', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 });

      return res.json(reports);
    } else {
      return res.json(store.reports);
    }
  } catch (error) {
    console.error('Get reports error:', error);
    return res.status(500).json({ message: 'Failed to fetch reports' });
  }
});

/**
 * Update report status
 * PUT /admin/reports/:id
 */
router.put('/reports/:id', authenticate, requireRoles('admin'), async (req, res) => {
  try {
    const { status, assignedTo, resolution } = req.body;

    if (USE_MONGODB) {
      const report = await Report.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ message: 'Report not found' });
      }

      if (status) report.status = status;
      if (assignedTo) report.assignedTo = assignedTo;
      if (resolution) report.resolution = resolution;

      await report.save();
      return res.json(report);
    } else {
      const report = store.reports.find((r) => r.id === req.params.id);
      if (!report) {
        return res.status(404).json({ message: 'Report not found' });
      }

      if (status) report.status = status;
      if (assignedTo) report.assignedTo = assignedTo;
      if (resolution) report.resolution = resolution;
      report.updatedAt = new Date().toISOString();

      return res.json(report);
    }
  } catch (error) {
    console.error('Update report error:', error);
    return res.status(500).json({ message: 'Failed to update report' });
  }
});

/**
 * UC-31: View system statistics
 * GET /admin/stats
 */
router.get('/stats', authenticate, requireRoles('admin'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const [
        totalUsers,
        totalDonations,
        activeDonations,
        completedRequests,
        pendingRequests,
        totalDeliveries,
        completedDeliveries,
      ] = await Promise.all([
        User.countDocuments(),
        DonationListing.countDocuments(),
        DonationListing.countDocuments({ status: 'active' }),
        DonationRequest.countDocuments({ status: 'completed' }),
        DonationRequest.countDocuments({ status: 'requested' }),
        Delivery.countDocuments(),
        Delivery.countDocuments({ status: 'delivered' }),
      ]);

      const usersByRole = await User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]);

      const stats = {
        totalUsers,
        usersByRole: usersByRole.reduce((acc, { _id, count }) => {
          acc[_id] = count;
          return acc;
        }, {}),
        totalDonations,
        activeDonations,
        completedRequests,
        pendingRequests,
        totalDeliveries,
        completedDeliveries,
        timestamp: new Date().toISOString(),
      };

      return res.json(stats);
    } else {
      const stats = {
        totalUsers: store.users.length,
        usersByRole: store.users.reduce((acc, user) => {
          acc[user.role] = (acc[user.role] || 0) + 1;
          return acc;
        }, {}),
        totalDonations: store.donationListings.length,
        activeDonations: store.donationListings.filter((d) => d.status === 'active').length,
        completedRequests: store.donationRequests.filter((r) => r.status === 'completed').length,
        pendingRequests: store.donationRequests.filter((r) => r.status === 'requested').length,
        totalDeliveries: store.deliveries.length,
        completedDeliveries: store.deliveries.filter((d) => d.status === 'delivered').length,
        timestamp: new Date().toISOString(),
      };

      return res.json(stats);
    }
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({ message: 'Failed to fetch statistics' });
  }
});

/**
 * Get analytics data
 * GET /admin/analytics
 */
router.get('/analytics', authenticate, requireRoles('admin'), async (req, res) => {
  try {
    const { period = '7d' } = req.query;

    // Calculate date range
    const now = new Date();
    const daysAgo = period === '30d' ? 30 : period === '90d' ? 90 : 7;
    const startDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    if (USE_MONGODB) {
      const [donationsOverTime, requestsOverTime] = await Promise.all([
        DonationListing.aggregate([
          { $match: { createdAt: { $gte: startDate } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        DonationRequest.aggregate([
          { $match: { createdAt: { $gte: startDate } } },
          {
            $group: {
              _id: {
                date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                status: '$status',
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { '_id.date': 1 } },
        ]),
      ]);

      return res.json({
        donationsOverTime,
        requestsOverTime,
        period,
      });
    } else {
      // Simple in-memory analytics
      const analytics = {
        donationsOverTime: [],
        requestsOverTime: [],
        period,
      };

      return res.json(analytics);
    }
  } catch (error) {
    console.error('Get analytics error:', error);
    return res.status(500).json({ message: 'Failed to fetch analytics' });
  }
});

export default router;

