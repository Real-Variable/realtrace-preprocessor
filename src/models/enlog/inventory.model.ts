import mongoose, { Document, Schema } from "mongoose";

export interface IInventory extends Document {
  report_date: string;
  warehouse_name: string;
  buyer: string;
  supplier: string;
  supplier_code: string;
  product_id: string;
  product_description: string;
  opening_quantity: number;
  closing_quantity: number;
  total_transfer_quantity: number;
  total_delivered_quantity: number;
  total_other_quantity: number;
}

const InventorySchema = new Schema(
  {
    report_date: String,
    warehouse_name: String,
    buyer: String,
    supplier: String,
    supplier_code: String,
    product_id: String,
    product_description: String,
    opening_quantity: Number,
    closing_quantity: Number,
    total_transfer_quantity: Number,
    total_delivered_quantity: Number,
    total_other_quantity: Number
  },
  { timestamps: true }
);

InventorySchema.index(
  { report_date: 1, product_id: 1, buyer: 1, supplier_code: 1 },
  { unique: true }
);

export default mongoose.model<IInventory>("inventories", InventorySchema);