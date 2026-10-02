import { model, Schema, Document } from 'mongoose';

const masterCarrierListSchema: Schema = new Schema(
  {
    carrierName: { type: String },
    supportsTrackByMbl: { type: Boolean },
    supportsTrackByBookingNumber: { type: Boolean },
    requiresMbl: { type: Boolean },
    shipmentType: { type: String },
    carrierScac: { type: String },
  },
  {
    timestamps: true,
  },
);

//three parameters:(the name you want to use as camel, schema, the actual name)
const masterCarrierListModel: any = model('masterCarrierList', masterCarrierListSchema,'cargoesCarriers');

export default masterCarrierListModel;
