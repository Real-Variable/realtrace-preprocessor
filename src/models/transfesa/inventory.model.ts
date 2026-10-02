// inventory.model.ts

import mongoose, { Schema, Document } from "mongoose";

export interface IInventory extends Document {
  reportDate: string;
  warehouseId: string;
  productId: string;
  internalProductCode: string;
  productQualityCode: string;
  lineItemNumber: string;

  availableQuantity: string;
  notAvailableQuantity: string;
  committedQuantity: string;
  pendingQuantity: string;
  totalQuantity: string;
  warehouse: string;

  fileName: string;
  fileType: string;
  filePath: string;

  rawData: any;
}

const InventorySchema: Schema = new Schema(
  {
    reportDate: { type: String },

    warehouseId: { type: String },

    productId: { type: String },

    internalProductCode: { type: String },

    productQualityCode: { type: String },

    lineItemNumber: { type: String },

    availableQuantity: { type: String },

    notAvailableQuantity: { type: String },

    committedQuantity: { type: String },

    pendingQuantity: { type: String },

    totalQuantity: { type: String },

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

export default mongoose.model<IInventory>(
  "InventoryTransfessa",
  InventorySchema
);