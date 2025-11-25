export type UserRole = 'donor' | 'charity' | 'recipient' | 'driver' | 'admin';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  organization?: string;
}

export interface DonationListing {
  id: string;
  title: string;
  description: string;
  quantity: number;
  unit: string;
  status: string;
  donorId: string;
  location: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DonationRequest {
  id: string;
  listingId: string;
  requesterId: string;
  status: string;
  message?: string;
  timeline: { label: string; timestamp: string }[];
}

export interface Delivery {
  id: string;
  requestId: string;
  driverId: string | null;
  pickupLocation: string;
  dropoffLocation: string;
  status: string;
  history: { label: string; timestamp: string }[];
}

export interface Notification {
  id: string;
  type: string;
  message: string;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  category: string;
  message: string;
  status: string;
  createdAt: string;
}

