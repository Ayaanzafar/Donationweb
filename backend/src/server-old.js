import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'node:crypto';

import { store, addNotification } from './data/store.js';
import { authenticate, loginUser, registerUser } from './middleware/auth.js';
import { requireRoles } from './middleware/roles.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

const listingById = (id) => store.donationListings.find((listing) => listing.id === id);
const requestById = (id) => store.donationRequests.find((request) => request.id === id);
const deliveryById = (id) => store.deliveries.find((delivery) => delivery.id === id);

const ensureOwner = (resourceOwnerId, requestUser) => {
  if (requestUser.role === 'admin') return true;
  return resourceOwnerId === requestUser.id;
};

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/auth/signup', (req, res) => {
  try {
    const safeUser = registerUser(req.body);
    const { token } = loginUser(req.body.email, req.body.password);
    res.status(201).json({ token, user: safeUser });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  const result = loginUser(email, password);
  if (!result) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  return res.json(result);
});

app.post('/auth/logout', authenticate, (_req, res) => {
  res.json({ message: 'Logged out' });
});

app.get('/auth/me', authenticate, (req, res) => {
  const user = store.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const { password, ...safeUser } = user;
  return res.json(safeUser);
});

app.get('/donations', authenticate, (req, res) => {
  const { status, role, location, q } = req.query;
  let results = [...store.donationListings];

  if (status) {
    results = results.filter((listing) => listing.status === status);
  }
  if (role === 'donor') {
    results = results.filter((listing) => listing.donorId === req.user.id);
  }
  if (location) {
    results = results.filter((listing) => listing.location.toLowerCase().includes(location.toLowerCase()));
  }
  if (q) {
    results = results.filter(
      (listing) =>
        listing.title.toLowerCase().includes(q.toLowerCase()) ||
        listing.description.toLowerCase().includes(q.toLowerCase()),
    );
  }
  res.json(results);
});

app.post('/donations', authenticate, requireRoles('donor', 'charity'), (req, res) => {
  const listing = {
    id: crypto.randomUUID(),
    donorId: req.user.id,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...req.body,
  };
  store.donationListings.push(listing);
  addNotification({
    type: 'listing_created',
    userId: req.user.id,
    message: `Listing "${listing.title}" created.`,
  });
  res.status(201).json(listing);
});

app.put('/donations/:id', authenticate, requireRoles('donor', 'charity'), (req, res) => {
  const listing = listingById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (!ensureOwner(listing.donorId, req.user)) {
    return res.status(403).json({ message: 'Cannot modify this listing' });
  }
  Object.assign(listing, req.body, { updatedAt: new Date().toISOString() });
  res.json(listing);
});

app.post('/donations/:id/pause', authenticate, requireRoles('donor', 'charity'), (req, res) => {
  const listing = listingById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (!ensureOwner(listing.donorId, req.user)) {
    return res.status(403).json({ message: 'Cannot modify this listing' });
  }
  listing.status = listing.status === 'paused' ? 'active' : 'paused';
  listing.updatedAt = new Date().toISOString();
  res.json(listing);
});

app.delete('/donations/:id', authenticate, requireRoles('donor', 'charity'), (req, res) => {
  const index = store.donationListings.findIndex((listing) => listing.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Listing not found' });
  const listing = store.donationListings[index];
  if (!ensureOwner(listing.donorId, req.user)) {
    return res.status(403).json({ message: 'Cannot modify this listing' });
  }
  store.donationListings.splice(index, 1);
  res.json({ message: 'Listing deleted' });
});

app.post('/donations/:id/request', authenticate, requireRoles('recipient', 'charity'), (req, res) => {
  const listing = listingById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  const request = {
    id: crypto.randomUUID(),
    listingId: listing.id,
    requesterId: req.user.id,
    status: 'requested',
    message: req.body.message || '',
    timeline: [{ label: 'requested', timestamp: new Date().toISOString() }],
  };
  store.donationRequests.push(request);
  addNotification({
    type: 'request_created',
    userId: listing.donorId,
    message: `${req.user.email} requested ${listing.title}`,
  });
  res.status(201).json(request);
});

app.get('/requests/incoming', authenticate, requireRoles('donor', 'charity'), (req, res) => {
  const myListingIds = store.donationListings.filter((l) => l.donorId === req.user.id).map((l) => l.id);
  const incoming = store.donationRequests.filter((r) => myListingIds.includes(r.listingId));
  res.json(incoming);
});

app.get('/requests/outgoing', authenticate, requireRoles('recipient', 'charity'), (req, res) => {
  const outgoing = store.donationRequests.filter((r) => r.requesterId === req.user.id);
  res.json(outgoing);
});

const transitionRequest = (request, statusLabel) => {
  request.status = statusLabel;
  request.timeline.push({ label: statusLabel, timestamp: new Date().toISOString() });
};

app.post('/requests/:id/approve', authenticate, requireRoles('donor', 'charity'), (req, res) => {
  const request = requestById(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  const listing = listingById(request.listingId);
  if (!ensureOwner(listing.donorId, req.user)) {
    return res.status(403).json({ message: 'Cannot approve this request' });
  }
  transitionRequest(request, 'approved');
  const delivery = {
    id: crypto.randomUUID(),
    requestId: request.id,
    driverId: null,
    pickupLocation: listing.location,
    dropoffLocation: req.body.dropoffLocation || 'TBD',
    status: 'pending_assignment',
    history: [{ label: 'pending_assignment', timestamp: new Date().toISOString() }],
  };
  store.deliveries.push(delivery);
  res.json({ request, delivery });
});

app.post('/requests/:id/reject', authenticate, requireRoles('donor', 'charity'), (req, res) => {
  const request = requestById(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  const listing = listingById(request.listingId);
  if (!ensureOwner(listing.donorId, req.user)) {
    return res.status(403).json({ message: 'Cannot reject this request' });
  }
  transitionRequest(request, 'rejected');
  res.json(request);
});

app.post('/requests/:id/confirm', authenticate, requireRoles('recipient', 'charity'), (req, res) => {
  const request = requestById(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (!ensureOwner(request.requesterId, req.user)) {
    return res.status(403).json({ message: 'Cannot confirm this request' });
  }
  transitionRequest(request, 'completed');
  res.json(request);
});

app.get('/history/donations', authenticate, requireRoles('donor', 'charity'), (req, res) => {
  const myListingIds = store.donationListings.filter((l) => l.donorId === req.user.id).map((l) => l.id);
  const completed = store.donationRequests.filter(
    (r) => myListingIds.includes(r.listingId) && r.status === 'completed',
  );
  res.json(completed);
});

app.get('/deliveries', authenticate, (req, res) => {
  let deliveries = [...store.deliveries];
  if (req.user.role === 'driver') {
    deliveries = deliveries.filter((delivery) => delivery.driverId === req.user.id);
  } else if (req.user.role === 'donor') {
    const myListingIds = store.donationListings.filter((l) => l.donorId === req.user.id).map((l) => l.id);
    const myRequestIds = store.donationRequests.filter((r) => myListingIds.includes(r.listingId)).map((r) => r.id);
    deliveries = deliveries.filter((delivery) => myRequestIds.includes(delivery.requestId));
  }
  res.json(deliveries);
});

app.post('/deliveries/:id/assign', authenticate, requireRoles('admin'), (req, res) => {
  const delivery = deliveryById(req.params.id);
  if (!delivery) return res.status(404).json({ message: 'Delivery not found' });
  delivery.driverId = req.body.driverId;
  delivery.status = 'assigned';
  delivery.history.push({ label: 'assigned', timestamp: new Date().toISOString() });
  res.json(delivery);
});

app.post('/deliveries/:id/status', authenticate, requireRoles('driver'), (req, res) => {
  const delivery = deliveryById(req.params.id);
  if (!delivery) return res.status(404).json({ message: 'Delivery not found' });
  if (!ensureOwner(delivery.driverId, req.user)) {
    return res.status(403).json({ message: 'Cannot update this delivery' });
  }
  const { status } = req.body;
  delivery.status = status;
  delivery.history.push({ label: status, timestamp: new Date().toISOString() });
  res.json(delivery);
});

app.get('/driver/history', authenticate, requireRoles('driver'), (req, res) => {
  const deliveries = store.deliveries.filter(
    (delivery) => delivery.driverId === req.user.id && delivery.status === 'delivered',
  );
  res.json(deliveries);
});

app.get('/notifications', authenticate, (req, res) => {
  const notifications = store.notifications.filter(
    (notification) => notification.userId === req.user.id || req.user.role === 'admin',
  );
  res.json(notifications);
});

app.post('/reports', authenticate, (req, res) => {
  const report = {
    id: crypto.randomUUID(),
    reporterId: req.user.id,
    category: req.body.category || 'general',
    message: req.body.message,
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  store.reports.push(report);
  res.status(201).json(report);
});

app.get('/admin/users', authenticate, requireRoles('admin'), (_req, res) => {
  const users = store.users.map(({ password, ...safe }) => safe);
  res.json(users);
});

app.get('/admin/reports', authenticate, requireRoles('admin'), (_req, res) => {
  res.json(store.reports);
});

app.get('/admin/stats', authenticate, requireRoles('admin'), (_req, res) => {
  const totalListings = store.donationListings.length;
  const completedRequests = store.donationRequests.filter((r) => r.status === 'completed').length;
  const activeDrivers = new Set(store.deliveries.map((d) => d.driverId).filter(Boolean)).size;
  res.json({
    totalListings,
    completedRequests,
    activeDrivers,
    metrics: store.metrics,
  });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API server running on http://localhost:${PORT}`);
});

