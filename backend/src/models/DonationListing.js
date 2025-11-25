import mongoose from 'mongoose';

const donationListingSchema = new mongoose.Schema(
  {
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    foodType: {
      type: String,
      default: 'general',
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      default: 'meals',
    },
    location: {
      type: String,
      required: true,
    },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        index: '2dsphere',
      },
    },
    pickupInstructions: String,
    expiresAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'completed', 'expired'],
      default: 'active',
    },
    images: [String],
  },
  {
    timestamps: true,
  }
);

// Index for geospatial queries
donationListingSchema.index({ coordinates: '2dsphere' });

// Index for status and expiry queries
donationListingSchema.index({ status: 1, expiresAt: 1 });

export default mongoose.model('DonationListing', donationListingSchema);

