// src/models/shipmentModel/carrierbookings.ts

import mongoose from 'mongoose';

const carrierBookingSchema = new mongoose.Schema({
  bookingNumber: {
    type: String,
    required: true,
    unique: true,
  },
  carrier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Carrier',
    required: true,
  },
});

export default mongoose.model('CarrierBooking', carrierBookingSchema);
