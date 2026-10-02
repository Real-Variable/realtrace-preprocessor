import { model, Schema, Document } from 'mongoose';

const bookingRequest: Schema = new Schema(
  {
    uuid: { type: String, required: true },
    purchaseOrderNumber: { type: String, required: true },
    invoiceDate: { type: Date, required: true },
    pickupLocation: { type: String, required: true },
    pickupCountry: { type: String, required: true },
    pickupZipCode: { type: String, required: true },
    pickupDate: { type: String, required: true },
    readyBytime: { type: String, required: true },
    consigneeID: { type: String, required: true },
    consigneeName: { type: String, required: true },
    dropoffLocation: { type: String, required: true },
    dropoffCountry: { type: String, required: true },
    dropoffZipCode: { type: String, required: true },
    consigneeEamilAddress: { type: String, required: true },
    consingneeContactNumber: { type: String, required: true },
    incoTerms: { type: String, required: true },
    modeofShipment: { type: String, required: true },
    forwarderID: { type: String, required: true },
    forwarderName: { type: String, required: true },
    invoiceNumber: { type: String, required: true },
    docReference: { type: String, required: true },
    forwarderBookingReference: { type: String, required: true },
    chaID: { type: String },
    chaName: { type: String },
    activeStatus: { type: String },
    fbrStatus: { type: String },
    qrImage: { type: String },
    createdBy: { type: String },
    createdByName: { type: String },
    createdDate: { type: Date, required: true },
    modifiedBy: { type: String },
    modifiedDate: { type: Date, required: true },
    modifiedByName: { type: String },
  },
  {
    timestamps: true,
  },
);
//three parameters:(the name you want to use as camel, schema, the actual name)
const bookingRequestModel = model('bookingrequestheaders', bookingRequest, 'bookingRequestHeader');

export default bookingRequestModel;
