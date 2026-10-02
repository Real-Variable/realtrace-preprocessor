import { model, Schema, Document } from 'mongoose';

const masterEventsSchema: Schema = new Schema(
  {
    eventName: { type: String },
    eventMapping: { type: String },
    eventGroup: { type: String },
  },
  {
    timestamps: true,
  },
);

//three parameters:(the name you want to use as camel, schema, the actual name)
const masterEventsModel: any = model('masterevents', masterEventsSchema);

export default masterEventsModel;
