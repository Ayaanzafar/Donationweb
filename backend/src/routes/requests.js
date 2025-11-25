import express from 'express';
import DonationRequest from '../models/DonationRequest.js';
import DonationListing from '../models/DonationListing.js';
import Delivery from '../models/Delivery.js';
import { authenticate } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roles.js';
import { store } from '../data/store.js';
import { createNotification } from '../services/notificationService.js';
import { emitToUser } from '../services/socketService.js';
import crypto from 'node:crypto';

const router = express.Router();
const USE_MONGODB = process.env.USE_MONGODB === 'true';

/**
 * UC-12, UC-18: Request donation
 * POST /requests
 */
router.post('/', authenticate, requireRoles('recipient', 'charity'), async (req, res) => {
  try {
    const { listingId, message, requestedQuantity } = req.body;

    if (!listingId) {
      return res.status(400).json({ message: 'Listing ID required' });
    }

    if (USE_MONGODB) {
      const listing = await DonationListing.findById(listingId);
      if (!listing || listing.status !== 'active') {
        return res.status(404).json({ message: 'Listing not available' });
      }

      const request = await DonationRequest.create({
        listingId,
        requesterId: req.user.id,
        message,
        requestedQuantity,
        timeline: [{ label: 'requested', timestamp: new Date() }],
      });

      await createNotification({
        userId: listing.donorId.toString(),
        type: 'request_created',
        title: 'New Request',
        message: `${req.user.email} requested ${listing.title}`,
        data: { requestId: request._id.toString(), listingId },
      });

      emitToUser(listing.donorId.toString(), 'new_request', request);

      return res.status(201).json(request);
    } else {
      const listing = store.donationListings.find((l) => l.id === listingId);
      if (!listing || listing.status !== 'active') {
        return res.status(404).json({ message: 'Listing not available' });
      }

      const request = {
        id: crypto.randomUUID(),
        listingId,
        requesterId: req.user.id,
        status: 'requested',
        message,
        requestedQuantity,
        timeline: [{ label: 'requested', timestamp: new Date().toISOString() }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.donationRequests.push(request);
      return res.status(201).json(request);
    }
  } catch (error) {
    console.error('Create request error:', error);
    return res.status(500).json({ message: 'Failed to create request' });
  }
});

/**
 * UC-07: View incoming requests (for donors)
 * GET /requests/incoming
 */
router.get('/incoming', authenticate, requireRoles('donor', 'charity'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const myListings = await DonationListing.find({ donorId: req.user.id }).select('_id');
      const listingIds = myListings.map((l) => l._id);

      const requests = await DonationRequest.find({ listingId: { $in: listingIds } })
        .populate('requesterId', 'name email organizationName')
        .populate('listingId', 'title quantity unit')
        .sort({ createdAt: -1 });

      return res.json(requests);
    } else {
      const myListingIds = store.donationListings
        .filter((l) => l.donorId === req.user.id)
        .map((l) => l.id);

      const requests = store.donationRequests.filter((r) => myListingIds.includes(r.listingId));
      return res.json(requests);
    }
  } catch (error) {
    console.error('Get incoming requests error:', error);
    return res.status(500).json({ message: 'Failed to fetch requests' });
  }
});

/**
 * UC-19: View outgoing requests (for recipients)
 * GET /requests/outgoing
 */
router.get('/outgoing', authenticate, requireRoles('recipient', 'charity'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const requests = await DonationRequest.find({ requesterId: req.user.id })
        .populate('listingId', 'title quantity unit location donorId')
        .sort({ createdAt: -1 });

      return res.json(requests);
    } else {
      const requests = store.donationRequests.filter((r) => r.requesterId === req.user.id);
      return res.json(requests);
    }
  } catch (error) {
    console.error('Get outgoing requests error:', error);
    return res.status(500).json({ message: 'Failed to fetch requests' });
  }
});

/**
 * UC-08: Approve donation request
 * POST /requests/:id/approve
 */
router.post('/:id/approve', authenticate, requireRoles('donor', 'charity'), async (req, res) => {
  try {
    const { dropoffLocation, dropoffCoordinates } = req.body;

    if (USE_MONGODB) {
      const request = await DonationRequest.findById(req.params.id).populate('listingId');
      if (!request) {
        return res.status(404).json({ message: 'Request not found' });
      }

      if (request.listingId.donorId.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot approve this request' });
      }

      request.status = 'approved';
      request.timeline.push({ label: 'approved', timestamp: new Date() });
      await request.save();

      // Create delivery task
      const delivery = await Delivery.create({
        requestId: request._id,
        pickupLocation: request.listingId.location,
        pickupCoordinates: request.listingId.coordinates?.coordinates
          ? {
              lat: request.listingId.coordinates.coordinates[1],
              lng: request.listingId.coordinates.coordinates[0],
            }
          : undefined,
        dropoffLocation: dropoffLocation || 'TBD',
        dropoffCoordinates,
        history: [{ label: 'pending_assignment', timestamp: new Date() }],
      });

      await createNotification({
        userId: request.requesterId.toString(),
        type: 'request_approved',
        title: 'Request Approved',
        message: `Your request has been approved!`,
        data: { requestId: request._id.toString(), deliveryId: delivery._id.toString() },
      });

      emitToUser(request.requesterId.toString(), 'request_approved', { request, delivery });

      return res.json({ request, delivery });
    } else {
      const request = store.donationRequests.find((r) => r.id === req.params.id);
      if (!request) {
        return res.status(404).json({ message: 'Request not found' });
      }

      const listing = store.donationListings.find((l) => l.id === request.listingId);
      if (listing.donorId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot approve this request' });
      }

      request.status = 'approved';
      request.timeline.push({ label: 'approved', timestamp: new Date().toISOString() });

      const delivery = {
        id: crypto.randomUUID(),
        requestId: request.id,
        driverId: null,
        pickupLocation: listing.location,
        pickupCoordinates: listing.coordinates,
        dropoffLocation: dropoffLocation || 'TBD',
        dropoffCoordinates,
        status: 'pending_assignment',
        history: [{ label: 'pending_assignment', timestamp: new Date().toISOString() }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.deliveries.push(delivery);
      return res.json({ request, delivery });
    }
  } catch (error) {
    console.error('Approve request error:', error);
    return res.status(500).json({ message: 'Failed to approve request' });
  }
});

/**
 * UC-09: Reject donation request
 * POST /requests/:id/reject
 */
router.post('/:id/reject', authenticate, requireRoles('donor', 'charity'), async (req, res) => {
  try {
    const { reason } = req.body;

    if (USE_MONGODB) {
      const request = await DonationRequest.findById(req.params.id).populate('listingId');
      if (!request) {
        return res.status(404).json({ message: 'Request not found' });
      }

      if (request.listingId.donorId.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot reject this request' });
      }

      request.status = 'rejected';
      request.timeline.push({ label: 'rejected', timestamp: new Date(), note: reason });
      await request.save();

      await createNotification({
        userId: request.requesterId.toString(),
        type: 'request_rejected',
        title: 'Request Declined',
        message: reason || 'Your request was declined.',
        data: { requestId: request._id.toString() },
      });

      return res.json(request);
    } else {
      const request = store.donationRequests.find((r) => r.id === req.params.id);
      if (!request) {
        return res.status(404).json({ message: 'Request not found' });
      }

      const listing = store.donationListings.find((l) => l.id === request.listingId);
      if (listing.donorId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot reject this request' });
      }

      request.status = 'rejected';
      request.timeline.push({ label: 'rejected', timestamp: new Date().toISOString(), note: reason });
      return res.json(request);
    }
  } catch (error) {
    console.error('Reject request error:', error);
    return res.status(500).json({ message: 'Failed to reject request' });
  }
});

/**
 * UC-13, UC-20: Confirm received donation
 * POST /requests/:id/confirm
 */
router.post('/:id/confirm', authenticate, requireRoles('recipient', 'charity'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const request = await DonationRequest.findById(req.params.id);
      if (!request) {
        return res.status(404).json({ message: 'Request not found' });
      }

      if (request.requesterId.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot confirm this request' });
      }

      request.status = 'completed';
      request.timeline.push({ label: 'completed', timestamp: new Date() });
      await request.save();

      return res.json(request);
    } else {
      const request = store.donationRequests.find((r) => r.id === req.params.id);
      if (!request) {
        return res.status(404).json({ message: 'Request not found' });
      }

      if (request.requesterId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot confirm this request' });
      }

      request.status = 'completed';
      request.timeline.push({ label: 'completed', timestamp: new Date().toISOString() });
      return res.json(request);
    }
  } catch (error) {
    console.error('Confirm request error:', error);
    return res.status(500).json({ message: 'Failed to confirm request' });
  }
});

/**
 * UC-10: View completed donations history
 * GET /requests/history
 */
router.get('/history', authenticate, async (req, res) => {
  try {
    if (USE_MONGODB) {
      let query = { status: 'completed' };

      if (req.user.role === 'donor' || req.user.role === 'charity') {
        const myListings = await DonationListing.find({ donorId: req.user.id }).select('_id');
        const listingIds = myListings.map((l) => l._id);
        query.listingId = { $in: listingIds };
      } else if (req.user.role === 'recipient') {
        query.requesterId = req.user.id;
      }

      const history = await DonationRequest.find(query)
        .populate('listingId', 'title quantity unit')
        .populate('requesterId', 'name email')
        .sort({ updatedAt: -1 })
        .limit(100);

      return res.json(history);
    } else {
      let history = store.donationRequests.filter((r) => r.status === 'completed');

      if (req.user.role === 'donor' || req.user.role === 'charity') {
        const myListingIds = store.donationListings
          .filter((l) => l.donorId === req.user.id)
          .map((l) => l.id);
        history = history.filter((r) => myListingIds.includes(r.listingId));
      } else if (req.user.role === 'recipient') {
        history = history.filter((r) => r.requesterId === req.user.id);
      }

      return res.json(history);
    }
  } catch (error) {
    console.error('Get history error:', error);
    return res.status(500).json({ message: 'Failed to fetch history' });
  }
});

export default router;

