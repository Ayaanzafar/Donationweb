/**
 * Shared TypeScript types for FoodShare platform
 * Used across frontend and backend for type safety
 */

export type UserRole = 'donor' | 'charity' | 'recipient' | 'driver' | 'admin';

export interface User {
  id: string;
  email: string;
  password?: string; // Only on backend
  role: UserRole;
  name: string;
  phone?: string;
  organizationName?: string;
  location?: {
    address: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DonationStatus = 'active' | 'paused' | 'completed' | 'expired';

export interface DonationListing {
  id: string;
  donorId: string;
  title: string;
  description: string;
  foodType: string;
  quantity: number;
  unit: string;
  location: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  pickupInstructions?: string;
  expiresAt: string;
  status: DonationStatus;
  images?: string[];
  createdAt: string;
  updatedAt: string;
}

export type RequestStatus = 'requested' | 'approved' | 'rejected' | 'completed' | 'cancelled';

export interface DonationRequest {
  id: string;
  listingId: string;
  requesterId: string;
  status: RequestStatus;
  message?: string;
  requestedQuantity?: number;
  timeline: Array<{
    label: string;
    timestamp: string;
    note?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export type DeliveryStatus = 
  | 'pending_assignment' 
  | 'assigned' 
  | 'picked_up' 
  | 'on_the_way' 
  | 'delivered' 
  | 'cancelled';

export interface Delivery {
  id: string;
  requestId: string;
  driverId: string | null;
  pickupLocation: string;
  pickupCoordinates?: {
    lat: number;
    lng: number;
  };
  dropoffLocation: string;
  dropoffCoordinates?: {
    lat: number;
    lng: number;
  };
  status: DeliveryStatus;
  estimatedTime?: string;
  actualTime?: string;
  history: Array<{
    label: string;
    timestamp: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  data?: Record<string, any>;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  category: 'bug' | 'complaint' | 'suggestion' | 'other';
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedTo?: string;
  resolution?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SystemMetrics {
  totalDonations: number;
  completedDonations: number;
  activeDonors: number;
  activeRecipients: number;
  activeDrivers: number;
  totalMealsDistributed: number;
  averageDeliveryTime: number;
  timestamp: string;
}

export interface AuthResponse {
  token: string;
  user: Omit<User, 'password'>;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

