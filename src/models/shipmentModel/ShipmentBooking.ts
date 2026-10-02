import mongoose, { Schema } from 'mongoose';

 export const ContractResponseSchema = new Schema(
  {
    carrierName: String,
    carrierBookingNumber: String,
    vesselName: String,
    gateOutDate: Date,
    vgmCutOffDate: Date,
    containerNumber: { type: String },
    mblNumber: { type: String },
    mblPresent: { type: Boolean, default: false },
    shipmentId: { type: Schema.Types.ObjectId, ref: 'ShipmentBooking' },
    forwarderReference: { type: String },
  },
  { _id: false },
);

 export const IncotermSchema = new Schema(
  {
    terms: {
      type: [String],
      required: true,
    },
  },
  { _id: false },
);

 export const SpotQuotationSchema = new Schema({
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
  weightKg: { type: Number },
  volumeCbm: { type: Number },
  shipmentId: { type: Schema.Types.ObjectId, ref: 'ShipmentBooking' },
  mblNumber: { type: String },
  containerNumber: { type: String },
  carrier: { type: String },
  status: { type: String, enum: ['pending', 'Accepted', 'Rejected'], default: 'pending' },
  forwarderOrganisationName: { type: [String], default: [] },
  rank: { type: Number, default: 0 },
  shipmentReferance: { type: String },
  cargoesTriggered: {type: Boolean, default: false},
});

 export const StatusSchema = new Schema(
  {
    name: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' },
    byForwarder: { type: Boolean, default: false },
    //  byShipper: {type: Boolean, default: true},
  },
  { _id: false },
);

const ShipmentBookingSchema = new Schema({
  fromName: { type: String, required: true },
  to: { type: String, required: true },
  shipper: String,
  bookingType: { type: String, enum: ['spot', 'contract'] },
  status: [StatusSchema],
  forwarderOrg: [String],
  uploadedByUser: { type: String },
  organizationId: { type: String },
  forwarderOrganizationId: { type: String },
  forwarderOrganisationName: { type: [String], default: [] },
  forwarderAccepted: {type: Boolean, default: false},
  incoterms: { type: String, required: true },
  invoiceNumber: { type: String },
  NoOfContainers: { type: Number },
  packlistPath: String,
  invoicePath: String,
  uploadedBy: String,
  contractStart: Date,
  contractEnd: Date,
  NeedByDate: Date,
  totalPackages: { type: Number, default: null },
  totalGrossWeight: { type: Number, default: null },
  totalNetWeight: { type: Number, default: null },
  volume: { type: String, default: null },
  forwarderContractResponses: [ContractResponseSchema],
  forwarderSpotResponses: [SpotQuotationSchema],
  consignee: { type: String, required: false },
  wareHouse: { type: String, required: false },
  wareHouseBookingNumber: { type: String, required: false },
  shipmentReference
: { type: String, required: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('ShipmentBooking', ShipmentBookingSchema);
