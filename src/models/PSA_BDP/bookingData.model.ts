import mongoose, { Schema } from 'mongoose';

const BookingDataSchema = new Schema(
  {
    shipmentBookingId: {
      type: Schema.Types.ObjectId,
      ref: 'ShipmentBooking',
      required: true,
      unique: true,
    },

    shipmentReference: {
      type: String,
      required: true,
    },

    shipmentDate: {
      type: Date,
      default: Date.now,
    },

    shippingMode: {
      type: String,
      enum: ['spot', 'contract'],
    },

    shipperName: {
      type: String,
    },

    originPort: {
      type: String,
      required: true,
    },

    containerNumber: {
      type: String,
      default: '',
    },

    forwarderName: {
      type: [String],
      default: [],
    },

    consigneeName: {
      type: String,
      default: '',
    },

    incoterms: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('BookingData', BookingDataSchema);