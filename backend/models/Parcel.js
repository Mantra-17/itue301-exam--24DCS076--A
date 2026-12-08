const mongoose = require('mongoose');

// Order in which a parcel moves forward. Used by the agent status update.
const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Origin hub is required'],
    },
    destinationCity: {
      type: String,
      required: [true, 'Destination city is required'],
      trim: true,
    },
    weightKg: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot be more than 30 kg'],
    },
    serviceType: {
      type: String,
      enum: ['standard', 'express'],
      default: 'standard',
    },
    charge: {
      type: Number,
      min: 0,
    },
    status: {
      type: String,
      enum: [...STATUS_FLOW, 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true }
);

// "My parcels" query filters by customer and sorts newest first, so index exactly that
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
module.exports.STATUS_FLOW = STATUS_FLOW;
