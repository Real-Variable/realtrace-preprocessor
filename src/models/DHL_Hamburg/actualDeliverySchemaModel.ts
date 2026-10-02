import mongoose, { Schema, Document } from "mongoose";

export interface IActualDelivery extends Document {
  clientId: string;
  shipmentId: string;
  containerNumber: string;
  deliveryDate: Date;
  createdAt: Date;
  updatedAt: Date;
  truckPlateNumber: string;
  driverName: string;
  driverContactNumber: string;
  truckDriverLicenseNumber: string;
  consigneeName: string;
  consigneeLocation: string;
  gateOutTime: Date;

}

const ActualDeliverySchema: Schema = new Schema(
  {
    clientId: {
      type: String,
      required: true,
      enum: ["DHL_HAMBURG"]
    },
    shipmentId: {
      type: String,
      required: true
    },  
    containerNumber: {
      type: String,
      required: true,
      index: true
    },
    deliveryDate: {
      type: Date,
      required: true
    },
    truckPlateNumber: {
      type: String,
      required: false
    },
       consigneeName: {
      type: String
    },
    consigneeLocation: {
      type: String,
      required: false
    },
    driverName: {
      type: String,
      required: false
    },
    driverContactNumber: {
      type: String,
      required: false
    },
    truckDriverLicenseNumber: {
      type: String,
      required: false
    },
    gateOutTime: {
      type: Date,
      required: true
    }
  },
  { timestamps: true }
);

export const ActualDeliveryModel = mongoose.model<IActualDelivery>(
  "ActualDelivery",
  ActualDeliverySchema
);