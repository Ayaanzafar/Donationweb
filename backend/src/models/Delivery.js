import mongoose from 'mongoose';

const deliverySchema = new mongoose.Schema(
  {
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DonationRequest',
      required: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    pickupLocation: {
      type: String,
      required: true,
    },
    pickupCoordinates: {
      lat: Number,
      lng: Number,
    },
    dropoffLocation: {
      type: String,
      required: true,
    },
    dropoffCoordinates: {
      lat: Number,
      lng: Number,
    },
    status: {
      type: String,
      enum: ['pending_assignment', 'assigned', 'picked_up', 'on_the_way', 'delivered', 'cancelled'],
      default: 'pending_assignment',
    },
    estimatedTime: Date,
    actualTime: Date,
    history: [
      {
        label: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
        coordinates: {
          lat: Number,
          lng: Number,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for driver queries
deliverySchema.index({ driverId: 1, status: 1 });
deliverySchema.index({ status: 1 });

export default mongoose.model('Delivery', deliverySchema);

