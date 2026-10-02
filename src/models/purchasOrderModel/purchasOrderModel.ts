import { model, Schema, Document } from 'mongoose';
import { PurchaseOrder } from '@interfaces/purchaseOrder.interface';

const purchaseOrder: Schema = new Schema(
  {
    uuid: { type: String },
    qrImage: { type: String, required: true },
    poID: { type: String, required: true },
    purchaseOrderNumber: { type: String, required: true },
    purchaseOrderDate: { type: Date, required: true },
    supplierId: { type: String, required: true },
    supplierName: { type: String, required: true },
    customerId: { type: String, required: true },
    customerName: { type: String, required: true },
    shipToAddress: { type: String, required: true },
    purchaseOrderVersion: { type: String, required: true },
    createdBy: { type: String, required: true },
    createdDate: { type: Date, required: true },
    updatedBy: { type: String, required: true },
    updatedDate: { type: Date, required: true },
    activeStatus: { type: String, required: true },
    currentPoStatus: { type: String, required: true },
    shippedBySelf: { type: String, required: true },
  },
  {
    timestamps: true,
  },
);
//three parameters:(the name you want to use as camel, schema, the actual name)
const purchaseOrderModel = model<PurchaseOrder & Document>('purchaseorders', purchaseOrder, 'purchaseOrder');

export default purchaseOrderModel;
