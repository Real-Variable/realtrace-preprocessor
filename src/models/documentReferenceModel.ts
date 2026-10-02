import { model, Schema, Document } from 'mongoose';

export interface IDocumentReference extends Document {
    hblNumber?: string;
    mblNumber?: string;
    invoiceNumber?: string;
    purchaseOrderNumber?: string;
    hawbNumber?: string;
    awbNumber?: string;
    referenceNumber?: string;
    referenceId?: string;
}

const documentReferenceSchema: Schema = new Schema(
    {
        hblNumber: { type: String },
        mblNumber: { type: String },
        invoiceNumber: { type: String },
        purchaseOrderNumber: { type: String },
        hawbNumber: { type: String },
        awbNumber: { type: String },
        referenceNumber: { type: String },
        referenceId: { type: String },
    },
    {
        timestamps: true,
    },
);

//three parameters:(the name you want to use as camel, schema, the actual name)
const documentsReferenceModel: any = model('documentsReference', documentReferenceSchema, 'documentsreferences');

export default documentsReferenceModel;