import mongoose from 'mongoose';

const donationRequestSchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DonationListing',
      required: true,
    },
    requesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['requested', 'approved', 'rejected', 'completed', 'cancelled'],
      default: 'requested',
    },
    message: String,
    requestedQuantity: Number,
    timeline: [
      {
        label: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
        note: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
donationRequestSchema.index({ listingId: 1, status: 1 });
donationRequestSchema.index({ requesterId: 1, status: 1 });

export default mongoose.model('DonationRequest', donationRequestSchema);

