import mongoose, { Schema, Document } from "mongoose";

export interface IStockDetails extends Document {
  clientId: string;
  containerNumber: string;
  shipmentId: string;
  packageDimensions: string;
  packageType: string;
  numberOfPackages: number;
  batchNumber: string;
  itemName: string;
  itemDescription: string;
  commodityType: string;
  consigneeName: string;
  consigneeLocation: string;
  consigneeDeliveryDate: Date;
  warehouseGateInDate: Date;
  packageWeight: number;
  createdAt: Date;
  updatedAt: Date;
}

const StockDetailsSchema: Schema = new Schema(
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
    packageDimensions: {
      type: String,
      required: false
    },
    packageType: {
      type: String,
      required: false
    },
    numberOfPackages: {
      type: Number,
      required: false
    },
    consigneeName: {
      type: String,
      required: false
    },
    consigneeLocation: {
      type: String,
      required: false
    },
    consigneeDeliveryDate: {
      type: Date,
      required: false
    },
    batchNumber: {
      type: String,
      required: false
    },
    itemName: {
      type: String,
      required: false
    },
    itemDescription: {
      type: String,
      required: false
    },
    commodityType: {
      type: String,
      required: false
    },
    warehouseGateInDate: {
      type: Date,
      required: true
    },
    packageWeight: {
      type: Number,
      required: false
    }
  },
  { timestamps: true }
);

export const StockDetailsModel = mongoose.model<IStockDetails>(
  "StockDetails",
  StockDetailsSchema
);