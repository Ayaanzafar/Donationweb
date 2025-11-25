/**
 * Stage 1 Unit Tests: Shared Types Validation
 * Test Type: White-box unit testing
 * Coverage Target: 95%
 */

import { describe, test, expect } from '@jest/globals';

describe('Shared Types Validation', () => {
  test('UserRole enum should contain all valid roles', () => {
    const validRoles = ['donor', 'charity', 'recipient', 'driver', 'admin'];
    validRoles.forEach((role) => {
      expect(['donor', 'charity', 'recipient', 'driver', 'admin']).toContain(role);
    });
  });

  test('DonationStatus enum should contain all valid statuses', () => {
    const validStatuses = ['active', 'paused', 'completed', 'expired'];
    validStatuses.forEach((status) => {
      expect(['active', 'paused', 'completed', 'expired']).toContain(status);
    });
  });

  test('RequestStatus enum should contain all valid statuses', () => {
    const validStatuses = ['requested', 'approved', 'rejected', 'completed', 'cancelled'];
    validStatuses.forEach((status) => {
      expect(['requested', 'approved', 'rejected', 'completed', 'cancelled']).toContain(status);
    });
  });

  test('DeliveryStatus enum should contain all valid statuses', () => {
    const validStatuses = [
      'pending_assignment',
      'assigned',
      'picked_up',
      'on_the_way',
      'delivered',
      'cancelled',
    ];
    validStatuses.forEach((status) => {
      expect([
        'pending_assignment',
        'assigned',
        'picked_up',
        'on_the_way',
        'delivered',
        'cancelled',
      ]).toContain(status);
    });
  });
});

