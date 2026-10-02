import { model, Schema, Document } from 'mongoose';
import { PurchaseOrder } from '@interfaces/purchaseOrder.interface';

const purchaseOrderLines: Schema = new Schema(
  {
    uuid: { type: String },
    qrImage: { type: String },
    number: { type: String },
    shipmentNumber: { type: String },
    partType: { type: String },
    category: { type: String },
    partId: { type: String },
    partDescription: { type: String },
    quantity: { type: String },
    primaryUom: { type: String },
    secondaryUom: { type: String },
    needByDate: { type: Date },
    poID: { type: String },
    purchaseOrderNumber: { type: String },
    activeStatus: { type: String },
    createdBy: { type: String },
    createdByName: { type: String },
    createdDate: { type: Date },
    updatedBy: { type: String },
    updatedByName: { type: String },
    updatedDate: { type: Date },
    poLineStatus: { type: String },
  },
  {
    timestamps: true,
  },
);
//three parameters:(the name you want to use as camel, schema, the actual name)
const purchaseOrderLinesModel = model<PurchaseOrder & Document>('purchaseorderlines', purchaseOrderLines, 'purchaseOrderLines');

export default purchaseOrderLinesModel;
