import mongoose, { Schema, Document } from 'mongoose';

export interface IDsvShipment extends Document {
  shipmentId: mongoose.Types.ObjectId;
  clientId: string;

  carrierName: string;
  carrierBookingNumber: string;
  vesselName: string;
  gateOutDate: Date;
  vgmCutOffDate: Date;

  containerNumber: string;

  mblNumber: string;
  mblPresent: boolean;

  shipperName: string;
  originPort: string;
  consigneeName: string;
  warehouseName: string;
  forwarderName: string;
}

const dsvShipmentSchema = new Schema(
  {
    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: 'ShipmentBooking',
      required: true,
    },

    clientId: {
      type: String,
      required: true,
      default: 'DSV',
    },

    carrierName: String,
    carrierBookingNumber: String,
    vesselName: String,

    gateOutDate: Date,
    vgmCutOffDate: Date,

    containerNumber: String,

    mblNumber: String,
    mblPresent: {
      type: Boolean,
      default: false,
    },

    shipperName: String,
    originPort: String,
    consigneeName: String,
    warehouseName: String,
    forwarderName: String,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IDsvShipment>(
  'dsvShipment',
  dsvShipmentSchema
);