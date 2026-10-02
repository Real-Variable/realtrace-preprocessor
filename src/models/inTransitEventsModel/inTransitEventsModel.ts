import { model, Schema, Document } from 'mongoose';
import { inTransitEvents } from '../../interfaces/inTransitEvents.interface';

const inTransitEventsSchema: Schema = new Schema(
  {
    bookingReferenceId: { type: String },
    carrierReferenceId: { type: String },
    carrierID: { type: String },
    carrierName: { type: String },
    forwarderID: { type: String },
    forwarderName: { type: String },
    containerId: { type: String },
    invoiceId: { type: String },
    HBLId: { type: String },
    MBLId: { type: String },
    vesselID: { type: String },
    vesselName: { type: String },
    voyageId: { type: String },
    shipperID: { type: String },
    shipperName: { type: String },
    consigneeID: { type: String },
    consigneeName: { type: String },
    shipmentEventName: { type: String },
    uploadedBy: { type: String },
    source: { type: String },
    eventType: { type: String },
    hscode: { type: String },
    eventMapping: { type: String },
    eventGroup: { type: String },
    country: { type: String },
    createdBy: { type: String },
    shipmentEventDate: { type: Date },
    shipmentReference: { type: String },
    awbNumber: { type: String },
    shipmentMode: { type: String }
  },
  {
    timestamps: true,
  },
);

//three parameters:(the name you want to use as camel, schema, the actual name)
const inTransitEventsModel: any = model<inTransitEvents & Document>('intransitevents', inTransitEventsSchema, 'intransitEvents');

export default inTransitEventsModel;
