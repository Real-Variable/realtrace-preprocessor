import mongoose from 'mongoose';

const SpotQuotationSchema = new mongoose.Schema({
  generatedId: { type: String, required: true },
   bookingId: { type: String },
  externalQuotationId: { type: String },
  forwarderName: { type: String, required: true },
  incoterms: { type: String, required: true },
  quotationAmount: { type: Number },
  currency: { type: String, required: true },
  transitTimeDays: { type: Number, required: true },
  validUntil: { type: Date },
  remarks: { type: String },
  contactPerson: { type: String },
  contactEmail: { type: String },
  mblNumber: { type: String },
  containerNumber: { type: String },
  carrier: { type: String },
  weightKg: { type: Number },
  volumeCbm: { type: Number },
  status: { type: String, enum: ['pending', 'Accepted', 'Rejected'], default: 'pending' },
  forwarderOrganisationName: { type: [String], default: [] },
  shipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'ShipmentBooking' },
  rank: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('SpotQuotationResponse', SpotQuotationSchema);