import { model, Schema, Document } from 'mongoose';

const documentTypeSchema: Schema = new Schema(
  {
    name: { type: String },
    documentAgainstId: { type: Schema.Types.ObjectId, ref: 'masterdocumentAgainst' },
  },
  {
    timestamps: true,
  },
);

//three parameters:(the name you want to use as camel, schema, the actual name)
const documentTypeModel: any = model('masterdocumentType', documentTypeSchema);

export default documentTypeModel;
