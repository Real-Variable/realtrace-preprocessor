import mongoose, { Schema, Document, Model } from "mongoose";

export interface IApiClient extends Document {
  clientId: string;
  apiKey: string;
  status: "active" | "inactive";
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ApiClientSchema = new Schema<IApiClient>(
  {
    clientId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    apiKey: {
      type: String,
      required: true,
      unique: true
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },
    permissions: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

const ApiClientModel =
  mongoose.models.ApiClient ||
  mongoose.model<IApiClient>(
    "ApiClient",
    ApiClientSchema,
    "ApiClient"
  );

export default ApiClientModel;