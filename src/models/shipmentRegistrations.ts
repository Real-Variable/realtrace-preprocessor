import { model, Schema, Document } from 'mongoose';
import { shipmentRegistrations } from '../interfaces/shipmentRegistrations.interface';

const shipementRegistrationsSchema: Schema = new Schema(
    {
        containerNumber: { type: String },
        carrierName: { type: String },
        carrierId: { type: String },
        shipmentReference: { type: String, unique: true },
        invoiceNumber: { type: String },
        mblNumber: { type: String },
        bookingNumber: { type: String },
        shipmentMode: { type: String },
        hblNumber: { type: String },
        incoTerms: { type: String },
        shipperId: { type: String },
        consigneeId: { type: String },
        forwarderId: { type: String },
        shipmentOrigin: { type: String },
        shipmentDestination: { type: String },
        bactualETA: { type: String },      // EXCEL ETA
        scheduledDeliveryDate: { type: String },
        initialWarehouse: { type: String },

        actualETA: { type: String },
        trackingTriggered: { type: Boolean, default: false },
        trackingStatus: { type: String, default: "NOT_STARTED" },
        trackingAttempts: { type: Number, default: 0 },
        lastTrackingAttempt: { type: Date },
        trackingTriggeredAt: { type: Date },

        shipmentType: { type: String }, // LCL / FCL
        itemName: { type: String },
        quantity: { type: String },
        uom: { type: String },



        cargoesTriggered: {
            type: String,
            default: "NOT_TRIGGERED"
        },
        cargoesTriggeredAt: { type: Date },





        pickupDate: { type: String },
        totalPack: { type: String },
        packUOM: { type: String },
        totalWeight: { type: String },
        weightUOM: { type: String },
        totalVolume: { type: String },
        volumeUOM: { type: String },
        vesselId: { type: String },
        portOfOrigin: { type: String },
        portOfDestination: { type: String },
        date: { type: String },
        createdBy: { type: String },
        creationDate: { type: String },
        updatedBy: { type: String },
        updationDate: { type: String },
        activeStatus: { type: String },
        deleted: { type: Boolean }
    },
    {
        timestamps: true,
    },
);

//three parameters:(the name you want to use as camel, schema, the actual name)
const shipementRegistrationssModel: any = model<shipmentRegistrations & Document>('shipmentRegistrations', shipementRegistrationsSchema, 'shipmentRegistrations');

export default shipementRegistrationssModel;