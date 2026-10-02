import mongoose, { Schema, Document } from "mongoose";

export interface IOutbound extends Document {
  shipmentId: string;
  documentStatus: string;
  actionCode: string;
  shipFrom: string;
  shipTo: string;
  plannedDeliveryDate: string;
  plannedDeliveryTime: string;
  plannedDispatchDate: string;
  actualDispatchDate: string;
  actualDeliveryDate: string;
  productId: string;
  productCode: string;
  productDescription: string;
  productType: string;
  lineItemNumber: string;
  plannedQuantity: string;
  shippedQuantity: string;
  sscc: string;
  containerNumber: string;
  totalPackageQuantity: string;
  totalWeight: string;
  totalVolume: string;
  shipmentStatus: string;

  fileName: string;
  fileType: string;
  filePath: string;
  warehouse: string;
  rawData: any;
}

const OutboundSchema: Schema = new Schema(
  {
    shipmentId: { type: String, required: true },
    documentStatus: { type: String },
    actionCode: { type: String },
    shipFrom: { type: String },
    shipTo: { type: String },
    plannedDeliveryDate: { type: String },
    plannedDeliveryTime: { type: String },
    plannedDispatchDate: { type: String },
    actualDispatchDate: { type: String },
    actualDeliveryDate: { type: String },
    productId: { type: String },
    productCode: { type: String },
    productDescription: { type: String },
    productType: { type: String },
    lineItemNumber: { type: String },
    plannedQuantity: { type: String },
    shippedQuantity: { type: String },
    sscc: { type: String },
    containerNumber: { type: String },
    totalPackageQuantity: { type: String },
    totalWeight: { type: String },
    totalVolume: { type: String },
    shipmentStatus: { type: String },
    warehouse: {
      type: String,
      default: "Transfesa"
    },

    fileName: { type: String },
    fileType: { type: String },
    filePath: { type: String },

    rawData: { type: Schema.Types.Mixed }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IOutbound>("Outbound", OutboundSchema);