import mongoose from "mongoose";

const TradelaneSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  country_code: { type: String, required: true },
  zone_code: { type: String, required: true },
  latitude: Number,
  longitude: Number,
});

export default mongoose.model("TradeLanes", TradelaneSchema, "TradeLanes");
