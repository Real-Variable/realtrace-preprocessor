import mongoose from "mongoose";

const forwarderOrgSchema = new mongoose.Schema({
  org: { type: String, required: true },
  tradelaneStatus: { type: String, enum: ["active", "inactive"], default: "inactive" },
});

const portSchema = new mongoose.Schema(
  {
    fromName: { type: String, required: true, trim: true },
    toName: { type: String, required: true, trim: true },
    forwarderOrg: { type: [forwarderOrgSchema], required: true },
    forwarders: [String],
    bookingType: { type: String, enum: ["spot", "contract"], required: true },
    Status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    statusComment: { type: String },
    incoterms: { type: [String], required: true },
    noOfContainers: { type: Number, required: true },
    usedContainers: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Port", portSchema);
