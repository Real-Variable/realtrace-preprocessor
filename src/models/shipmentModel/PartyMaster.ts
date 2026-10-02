import mongoose, { Document, Model } from "mongoose";


export interface TradeLane {
  fromName: string;
  toName: string;
  status: "active" | "inactive";
}

export interface PartyMasterDoc extends Document {
  organizationId: string;
  organizationName: string;
  contractStartDate: Date;
  contractEndDate: Date;
  tradeLanes?: TradeLane[];
  isContract?: boolean;
  isActive?: boolean;
  activeStatus?: "active" | "inactive";
  incoterms?: string[];
}

const partyMasterSchema = new mongoose.Schema(
  {},
  { strict: false, timestamps: true }
);
const PartyMaster: Model<PartyMasterDoc> =
  mongoose.models.PartyMaster ||
  mongoose.model<PartyMasterDoc>("PartyMaster", partyMasterSchema, "partyMaster");

export default PartyMaster;
