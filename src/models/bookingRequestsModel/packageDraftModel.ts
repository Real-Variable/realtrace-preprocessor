import { model, Schema, Document } from 'mongoose';

const packageDraftSchema: Schema = new Schema(
  {
    poLineReference: { type: Schema.Types.ObjectId, ref: 'bookingrequestlines' },
    uuid: { type: String },
    purchaseOrderNumber: { type: String },
    invoiceNo: { type: String },
    noOfPackages: { type: String },
    packageType: { type: String },
    packageWeight: { type: String },
    hzCode: { type: String },
    length: { type: String },
    width: { type: String },
    height: { type: String },
    specialInstructions: { type: String },
    hscode: { type: String },
    hscodeDescription: { type: String },
    batchNumber: { type: String },
    lotNumber: { type: String },
    createdBy: { type: String },
    createFBRselected: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);

const packageDraftsModel: any = model('packagedrafts', packageDraftSchema);

export default packageDraftsModel;
