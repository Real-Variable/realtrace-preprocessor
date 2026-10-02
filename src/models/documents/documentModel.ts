import { model, Schema, Document } from 'mongoose';

const documentsSchema: Schema = new Schema(
  {
    id: { type: String },
    documentAgainstId: { type: Schema.Types.ObjectId, ref: 'masterdocumentAgainst' },
    documentTypeId: { type: Schema.Types.ObjectId, ref: 'masterdocumentType' },
    documentReference: { type: String }, //invoice id or po id
    docHash: { type: String },
    docSize: { type: Number },
    originalName: { type: String },
    docPath: { type: String },
    docExtension: { type: String },
    uploadedBy: { type: String },
    uploadedUserRole: { type: String },
    uploadedDate: { type: Date },
  },
  {
    timestamps: true,
  },
);

//three parameters:(the name you want to use as camel, schema, the actual name)
const documentsModel: any = model('documents', documentsSchema);

export default documentsModel;
