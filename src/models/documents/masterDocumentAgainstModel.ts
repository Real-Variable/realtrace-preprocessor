import { model, Schema, Document } from 'mongoose';

const documentAgainstSchema: Schema = new Schema(
  {
    name: { type: String },
  },
  {
    timestamps: true,
  },
);

//three parameters:(the name you want to use as camel, schema, the actual name)
const documentAgainstModel: any = model('masterdocumentAgainst', documentAgainstSchema);

export default documentAgainstModel;
