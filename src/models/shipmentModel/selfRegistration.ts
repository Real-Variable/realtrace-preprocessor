import mongoose, { Document, Model } from "mongoose";



export interface SelfRegistrationDoc extends Document {
  organizationId: string;
  isActive?: boolean;
  incoterms?: string[];
  activeStatus?: "active" | "inactive";
}



const selfRegistrationSchema = new mongoose.Schema(
  {},
  { strict: false, timestamps: true }
);


const SelfRegistration: Model<SelfRegistrationDoc> =
  mongoose.models.selfRegistration ||
  mongoose.model<SelfRegistrationDoc>(
    "selfRegistration",
    selfRegistrationSchema,
    "selfRegistration"
  );

export default SelfRegistration;
