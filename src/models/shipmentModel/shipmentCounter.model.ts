import mongoose, { Schema } from "mongoose";

const ShipmentCounterSchema = new Schema({
  organizationId: { type: String, required: true },
  yearMonth: { type: String, required: true },
  sequence: { type: Number, default: 0 }
});

ShipmentCounterSchema.index({ organizationId: 1, yearMonth: 1 }, { unique: true });

export default mongoose.model("ShipmentCounter", ShipmentCounterSchema);
