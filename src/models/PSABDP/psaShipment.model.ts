import mongoose, { Schema, Document } from 'mongoose';

export interface IPsaShipment extends Document {
  shipmentId: mongoose.Types.ObjectId;
  clientId: string;

  carrierName: string;
  carrierBookingNumber: string;
  vesselName: string;
  incoterms: string;
  gateOutDate: Date;
  vgmCutOffDate: Date;
  containerNumber: string;
  mblNumber: string;

  shipperName: string;
  originPort: string;
  consigneeName: string;
  warehouseName: string;
  forwarderName: string;
}

const PsaShipmentSchema = new Schema(
  {
    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: 'ShipmentBooking',
      required: true,
      index: true,
    },

    clientId: {
      type: String,
      required: true,
      index: true,
    },

    carrierName: String,
    carrierBookingNumber: String,
    vesselName: String,
    incoterms: String,
    gateOutDate: Date,
    vgmCutOffDate: Date,
    containerNumber: String,
    mblNumber: String,

    shipperName: String,
    originPort: String,
    consigneeName: String,
    warehouseName: String,
    forwarderName: String,
  },
  { timestamps: true }
);

PsaShipmentSchema.index(
  { shipmentId: 1, clientId: 1 },
  { unique: true }
);

export default mongoose.model<IPsaShipment>(
  'PsaShipment',
  PsaShipmentSchema
);