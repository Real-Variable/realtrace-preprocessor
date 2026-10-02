import mongoose from 'mongoose';

const ContractResponseSchema = new mongoose.Schema({
  shipmentId: { type: String, required: true, unique: true },
  carrierName: String,
  carrierBookingNumber: { type: String, required: true },
  vesselName: { type: String, required: true },
  gateOutDate: { type: Date, required: true },
  vgmCutOffDate: { type: Date, required: true },
  containerNumber: {type: String},
  mblNumber: {type: String},
}, {
  timestamps: true,
});

export const ContractResponse = mongoose.model('ContractResponse', ContractResponseSchema);