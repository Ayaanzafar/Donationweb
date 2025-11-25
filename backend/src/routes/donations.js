import express from 'express';
import DonationListing from '../models/DonationListing.js';
import { authenticate } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roles.js';
import { store } from '../data/store.js';
import { createNotification } from '../services/notificationService.js';
import crypto from 'node:crypto';

const router = express.Router();
const USE_MONGODB = process.env.USE_MONGODB === 'true';

/**
 * UC-11, UC-16: Browse available donations
 * GET /donations
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, role, location, q, lat, lng, maxDistance } = req.query;

    if (USE_MONGODB) {
      let query = {};

      if (status) query.status = status;
      if (role === 'donor') query.donorId = req.user.id;

      // Geospatial query if coordinates provided
      if (lat && lng && maxDistance) {
        query.coordinates = {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)],
            },
            $maxDistance: parseInt(maxDistance) * 1000, // Convert km to meters
          },
        };
      }

      if (location) {
        query.location = { $regex: location, $options: 'i' };
      }

      if (q) {
        query.$or = [
          { title: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
        ];
      }

      const listings = await DonationListing.find(query)
        .populate('donorId', 'name organizationName email')
        .sort({ createdAt: -1 })
        .limit(100);

      return res.json(listings);
    } else {
      // In-memory fallback
      let results = [...store.donationListings];

      if (status) {
        results = results.filter((listing) => listing.status === status);
      }
      if (role === 'donor') {
        results = results.filter((listing) => listing.donorId === req.user.id);
      }
      if (location) {
        results = results.filter((listing) =>
          listing.location.toLowerCase().includes(location.toLowerCase())
        );
      }
      if (q) {
        results = results.filter(
          (listing) =>
            listing.title.toLowerCase().includes(q.toLowerCase()) ||
            listing.description.toLowerCase().includes(q.toLowerCase())
        );
      }

      return res.json(results);
    }
  } catch (error) {
    console.error('Browse donations error:', error);
    return res.status(500).json({ message: 'Failed to fetch donations' });
  }
});

/**
 * UC-03, UC-14: Create donation listing
 * POST /donations
 */
router.post('/', authenticate, requireRoles('donor', 'charity'), async (req, res) => {
  try {
    const {
      title,
      description,
      foodType,
      quantity,
      unit,
      location,
      coordinates,
      pickupInstructions,
      expiresAt,
      images,
    } = req.body;

    if (!title || !description || !quantity || !location || !expiresAt) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (USE_MONGODB) {
      const listing = await DonationListing.create({
        donorId: req.user.id,
        title,
        description,
        foodType: foodType || 'general',
        quantity,
        unit: unit || 'meals',
        location,
        coordinates: coordinates
          ? {
              type: 'Point',
              coordinates: [coordinates.lng, coordinates.lat],
            }
          : undefined,
        pickupInstructions,
        expiresAt: new Date(expiresAt),
        images: images || [],
      });

      await createNotification({
        userId: req.user.id,
        type: 'listing_created',
        title: 'Listing Created',
        message: `Your listing "${title}" has been published.`,
        data: { listingId: listing._id.toString() },
      });

      return res.status(201).json(listing);
    } else {
      // In-memory fallback
      const listing = {
        id: crypto.randomUUID(),
        donorId: req.user.id,
        title,
        description,
        foodType: foodType || 'general',
        quantity,
        unit: unit || 'meals',
        location,
        coordinates,
        pickupInstructions,
        expiresAt,
        status: 'active',
        images: images || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.donationListings.push(listing);
      return res.status(201).json(listing);
    }
  } catch (error) {
    console.error('Create listing error:', error);
    return res.status(500).json({ message: 'Failed to create listing' });
  }
});

/**
 * UC-04: Edit donation listing
 * PUT /donations/:id
 */
router.put('/:id', authenticate, requireRoles('donor', 'charity'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const listing = await DonationListing.findById(req.params.id);
      if (!listing) {
        return res.status(404).json({ message: 'Listing not found' });
      }

      if (listing.donorId.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot modify this listing' });
      }

      Object.assign(listing, req.body);
      await listing.save();

      return res.json(listing);
    } else {
      // In-memory fallback
      const listing = store.donationListings.find((l) => l.id === req.params.id);
      if (!listing) {
        return res.status(404).json({ message: 'Listing not found' });
      }

      if (listing.donorId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot modify this listing' });
      }

      Object.assign(listing, req.body, { updatedAt: new Date().toISOString() });
      return res.json(listing);
    }
  } catch (error) {
    console.error('Update listing error:', error);
    return res.status(500).json({ message: 'Failed to update listing' });
  }
});

/**
 * UC-05: Pause/Resume donation listing
 * POST /donations/:id/toggle
 */
router.post('/:id/toggle', authenticate, requireRoles('donor', 'charity'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const listing = await DonationListing.findById(req.params.id);
      if (!listing) {
        return res.status(404).json({ message: 'Listing not found' });
      }

      if (listing.donorId.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot modify this listing' });
      }

      listing.status = listing.status === 'paused' ? 'active' : 'paused';
      await listing.save();

      return res.json(listing);
    } else {
      // In-memory fallback
      const listing = store.donationListings.find((l) => l.id === req.params.id);
      if (!listing) {
        return res.status(404).json({ message: 'Listing not found' });
      }

      if (listing.donorId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot modify this listing' });
      }

      listing.status = listing.status === 'paused' ? 'active' : 'paused';
      listing.updatedAt = new Date().toISOString();
      return res.json(listing);
    }
  } catch (error) {
    console.error('Toggle listing error:', error);
    return res.status(500).json({ message: 'Failed to toggle listing' });
  }
});

/**
 * UC-06: Delete donation listing
 * DELETE /donations/:id
 */
router.delete('/:id', authenticate, requireRoles('donor', 'charity', 'admin'), async (req, res) => {
  try {
    if (USE_MONGODB) {
      const listing = await DonationListing.findById(req.params.id);
      if (!listing) {
        return res.status(404).json({ message: 'Listing not found' });
      }

      if (listing.donorId.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot delete this listing' });
      }

      await listing.deleteOne();
      return res.json({ message: 'Listing deleted successfully' });
    } else {
      // In-memory fallback
      const index = store.donationListings.findIndex((l) => l.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ message: 'Listing not found' });
      }

      const listing = store.donationListings[index];
      if (listing.donorId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Cannot delete this listing' });
      }

      store.donationListings.splice(index, 1);
      return res.json({ message: 'Listing deleted successfully' });
    }
  } catch (error) {
    console.error('Delete listing error:', error);
    return res.status(500).json({ message: 'Failed to delete listing' });
  }
});

export default router;

