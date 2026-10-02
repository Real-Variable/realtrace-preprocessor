import mongoose, { Schema } from "mongoose";

const ShipmentContainerDetailsSchema = new Schema({
  shipmentId: { type: Schema.Types.ObjectId, ref: "ShipmentBooking", required: false },

  containerNumber: { type: String, required: true },
  billOfLadingNumber: { type: String, required: true },
  carrier: { type: String, required: true },

  filledByName: { type: String, required: false },   
  operationType: { type: String, enum: ["Shipper", "Forwarder"], required: false },

  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("ShipmentContainerDetails", ShipmentContainerDetailsSchema);
