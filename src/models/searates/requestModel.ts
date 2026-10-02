import { model, Schema, Document } from 'mongoose';

const requestSchema = new Schema(
  {
    uuid: { type: String },
    product: { type: String },
    phoneNumber: { type: String },
    name: { type: String },
    email: { type: String },
    description: { type: String },
    transportationBy: { type: String },
    originOfShipment: { type: String },
    destinationOfShipment: { type: String },
    readyToLoad: { type: Date },
    typeOfShipment: { type: String },
    typeOfContainer: { type: String },
    weight: { type: String },
    volume: { type: String },
    weightUnits: { type: String },
    volumeUnits: { type: String },
    messageId: { type: String },
    requestedDate: { type: Date, required: true },
    deleted: { type: Boolean, required: true, default: false },
  },
  { timestamps: true },
);

const seaRatesRequestsModel: any = model('seaRatesRequests', requestSchema);

export default seaRatesRequestsModel;
