import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

const hash = (value) => bcrypt.hashSync(value, 10);

const now = () => new Date().toISOString();

const seedUsers = [
  {
    id: uuid(),
    email: 'donor@example.com',
    password: hash('password123'),
    role: 'donor',
    name: 'Community Kitchen',
    organization: 'Community Kitchen',
  },
  {
    id: uuid(),
    email: 'charity@example.com',
    password: hash('password123'),
    role: 'charity',
    name: 'Helping Hands Charity',
    organization: 'Helping Hands',
  },
  {
    id: uuid(),
    email: 'recipient@example.com',
    password: hash('password123'),
    role: 'recipient',
    name: 'Neighborhood Pantry',
    organization: 'Neighborhood Pantry',
  },
  {
    id: uuid(),
    email: 'driver@example.com',
    password: hash('password123'),
    role: 'driver',
    name: 'Jordan Driver',
    organization: 'Volunteer Drivers',
  },
  {
    id: uuid(),
    email: 'admin@example.com',
    password: hash('password123'),
    role: 'admin',
    name: 'Platform Admin',
    organization: 'Platform',
  },
];

const seedListings = [
  {
    id: uuid(),
    title: 'Surplus Sandwiches',
    description: '50 freshly made sandwiches available until 6pm.',
    quantity: 50,
    unit: 'meals',
    status: 'active',
    donorId: seedUsers[0].id,
    location: 'Downtown',
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 6).toISOString(),
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: uuid(),
    title: 'Canned Goods Pallet',
    description: 'Assorted canned vegetables and beans.',
    quantity: 200,
    unit: 'items',
    status: 'paused',
    donorId: seedUsers[0].id,
    location: 'Warehouse District',
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    createdAt: now(),
    updatedAt: now(),
  },
];

const seedRequests = [
  {
    id: uuid(),
    listingId: seedListings[0].id,
    requesterId: seedUsers[2].id,
    status: 'approved',
    message: 'Can pick up within 30 minutes.',
    timeline: [
      { label: 'requested', timestamp: now() },
      { label: 'approved', timestamp: now() },
    ],
  },
];

const seedDeliveries = [
  {
    id: uuid(),
    requestId: seedRequests[0].id,
    driverId: seedUsers[3].id,
    pickupLocation: 'Community Kitchen Hub',
    dropoffLocation: 'Neighborhood Pantry',
    status: 'on_the_way',
    history: [
      { label: 'assigned', timestamp: now() },
      { label: 'picked_up', timestamp: now() },
      { label: 'on_the_way', timestamp: now() },
    ],
  },
];

export const store = {
  users: seedUsers,
  donationListings: seedListings,
  donationRequests: seedRequests,
  deliveries: seedDeliveries,
  notifications: [],
  reports: [],
  metrics: [
    {
      id: uuid(),
      totalDonations: 120,
      mealsServed: 4500,
      charitiesServed: 20,
      driversActive: 12,
      capturedAt: now(),
    },
  ],
};

export const addNotification = (notification) => {
  store.notifications.push({ id: uuid(), createdAt: now(), ...notification });
};

