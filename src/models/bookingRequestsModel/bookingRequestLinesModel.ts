import { model, Schema, Document } from 'mongoose';

const bookingRequestLines: Schema = new Schema(
  {
    uuid: { type: String },
    forwarderBookingReference: { type: String },
    commodityType: { type: String },
    invoiceNumber: { type: String },
    docReference: { type: String },
    itemName: { type: String },
    itemDescription: { type: String },
    hscode: { type: String },
    hscodeDescription: { type: String },
    batchNumber: { type: String },
    lotNumber: { type: String },
    serialNumber: { type: String },
    packageDetails: {
      numberofPackages: { type: String },
      type: { type: String },
      weight: { type: String },
      length: { type: String },
      height: { type: String },
      width: { type: String },
      specialInstructions: { type: String },
    },
    hazardousGoods: { type: String },
    shipmentDate: { type: Date },
    shipmentDescription: { type: String },
    createdBy: { type: String },
    createdDate: { type: Date },
    modifiedBy: { type: String },
    modifiedDate: { type: Date },
    qrImage: { type: String },
    forwarderID: { type: String },
    forwarderName: { type: String },
    brStatus: { type: String },
    hblNumber: { type: String },
    createdByName: { type: String },
    modifiedByName: { type: String },
    requestedDateOfDelivery: { type: Date },
    incoTerms: { type: String },
  },
  {
    timestamps: true,
  },
);
//three parameters:(the name you want to use as camel, schema, the actual name)
const bookingRequestLinesModel = model('bookingrequestlines', bookingRequestLines, 'bookingRequestLines');

export default bookingRequestLinesModel;
