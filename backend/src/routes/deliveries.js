import express from 'express';
import Delivery from '../models/Delivery.js';
import { authenticate } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roles.js';
import { store } from '../data/store.js';
import { createNotification } from '../services/notificationService.js';
import { emitToUser } from '../services/socketService.js';

const router = express.Router();
const USE_MONGODB = process.env.USE_MONGODB === 'true';

/**
 * UC-21: View assigned delivery tasks (for drivers)
 * GET /deliveries
 */
router.get('/', authenticate, async (req, res) => {
  try {
    if (USE_MONGODB) {
      let query = {};

      if (req.user.role === 'driver') {
        query.driverId = req.user.id;
      } else if (req.user.role === 'donor' || req.user.role === 'charity') {
        // Show deliveries related to their listings
        const DonationListing = (await import('../models/DonationListing.js')).default;
        const DonationRequest = (await import('../models/DonationRequest.js')).default;
        
        const myListings = await DonationListing.find({ donorId: req.user.id }).select('_id');
        const listingIds = myListings.map((l) => l._id);
        const myRequests = await DonationRequest.find({ listingId: { $in: listingIds } }).select('_id');
        const requestIds = myRequests.map((r) => r._id);
        
        query.requestId = { $in: requestIds };
      } else if (req.user.role === 'recipient') {
        const DonationRequest = (await import('../models/DonationRequest.js')).default;
        const myRequests = await DonationRequest.find({ requesterId: req.user.id }).select('_id');
        const requestIds = myRequests.map((r) => r._id);
        
        query.requestId = { $in: requestIds };
      }

      const deliveries = await Delivery.find(query)
        .populate('driverId', 'name phone')
        .populate({
          path: 'requestId',
          populate: { path: 'listingId', select: 'title quantity unit' },
        })
        .sort({ createdAt: -1 });

      return res.json(deliveries);
    } else {
      let deliveries = [...store.deliveries];

      if (req.user.role === 'driver') {
        deliveries = deliveries.filter((d) => d.driverId === req.user.id);
      }

      return res.json(deliveries);
    }
  } catch (error) {
    console.error('Get deliveries error:', error);
    return res.status(500).json({ message: 'Failed to fetch deliveries' });
  }
});

/**
 * Assign driver to delivery (admin only)
 * POST /deliveries/:id/assign
 */
router.post('/:id/assign', authenticate, requireRoles('admin'), async (req, res) => {
  try {
    const { driverId } = req.body;

    if (!driverId) {
      return res.status(400).json({ message: 'Driver ID required' });
    }

    if (USE_MONGODB) {
      const delivery = await Delivery.findById(req.params.id);
      if (!delivery) {
        return res.status(404).json({ message: 'Delivery not found' });
      }

      delivery.driverId = driverId;
      delivery.status = 'assigned';
      delivery.history.push({ label: 'assigned', timestamp: new Date() });
      await delivery.save();

      await createNotification({
        userId: driverId,
        type: 'delivery_assigned',
        title: 'New Delivery',
        message: 'You have been assigned a new delivery task.',
        data: { deliveryId: delivery._id.toString() },
      });

      emitToUser(driverId, 'delivery_assigned', delivery);

      return res.json(delivery);
    } else {
      const delivery = store.deliveries.find((d) => d.id === req.params.id);
      if (!delivery) {
        return res.status(404).json({ message: 'Delivery not found' });
      }

      delivery.driverId = driverId;
      delivery.status = 'assigned';
      delivery.history.push({ label: 'assigned', timestamp: new Date().toISOString() });
      return res.json(delivery);
    }
  } catch (error) {
    console.error('Assign delivery error:', error);
    return res.status(500).json({ message: 'Failed to assign delivery' });
  }
});

/**
 * UC-22, UC-23, UC-24: Update delivery status
 * POST /deliveries/:id/status
 */
router.post('/:id/status', authenticate, requireRoles('driver', 'admin'), async (req, res) => {
  try {
    const { status, coordinates } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status required' });
    }

    const validStatuses = ['picked_up', 'on_the_way', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    if (USE_MONGODB) {
      const delivery = await Delivery.findById(req.params.id).populate('requestId');
      if (!delivery) {
        return res.status(404).json({ message: 'Delivery not found' });
      }

      if (delivery.driverId?.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot update this delivery' });
      }

      delivery.status = status;
      delivery.history.push({
        label: status,
        timestamp: new Date(),
        coordinates,
      });

      if (status === 'delivered') {
        delivery.actualTime = new Date();
      }

      await delivery.save();

      // Notify recipient
      if (delivery.requestId?.requesterId) {
        await createNotification({
          userId: delivery.requestId.requesterId.toString(),
          type: 'delivery_status_update',
          title: 'Delivery Update',
          message: `Your delivery is now: ${status.replace('_', ' ')}`,
          data: { deliveryId: delivery._id.toString(), status },
        });

        emitToUser(delivery.requestId.requesterId.toString(), 'delivery_update', delivery);
      }

      return res.json(delivery);
    } else {
      const delivery = store.deliveries.find((d) => d.id === req.params.id);
      if (!delivery) {
        return res.status(404).json({ message: 'Delivery not found' });
      }

      if (delivery.driverId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot update this delivery' });
      }

      delivery.status = status;
      delivery.history.push({
        label: status,
        timestamp: new Date().toISOString(),
        coordinates,
      });

      if (status === 'delivered') {
        delivery.actualTime = new Date().toISOString();
      }

      return res.json(delivery);
    }
  } catch (error) {
    console.error('Update delivery status error:', error);
    return res.status(500).json({ message: 'Failed to update delivery status' });
  }
});

/**
 * UC-25: View delivery history (for drivers)
 * GET /deliveries/history
 */
router.get('/history', authenticate, requireRoles('driver'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const deliveries = await Delivery.find({
        driverId: req.user.id,
        status: 'delivered',
      })
        .populate({
          path: 'requestId',
          populate: { path: 'listingId', select: 'title quantity unit' },
        })
        .sort({ actualTime: -1 })
        .limit(100);

      return res.json(deliveries);
    } else {
      const deliveries = store.deliveries.filter(
        (d) => d.driverId === req.user.id && d.status === 'delivered'
      );
      return res.json(deliveries);
    }
  } catch (error) {
    console.error('Get delivery history error:', error);
    return res.status(500).json({ message: 'Failed to fetch delivery history' });
  }
});

export default router;

