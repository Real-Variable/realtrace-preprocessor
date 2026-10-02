import { Schema, model } from "mongoose";

const deliveryScheduleAuditSchema = new Schema(
    {
        shipmentId: { type: String, required: false, index: true },

        docReference: { type: String, required: false, index: true },

        containerNumber: { type: String, required: false, index: true },

        shipperName: { type: String },
        consigneeName: { type: String },

        warehouseName: { type: String },

        scheduledDeliveryDate: { type: Date },

        remarks: { type: String },

        clientId: { type: String, index: true },

        isUpdated: { type: Number, default: 1 },

        organizationId: { type: String },

        isStockDeliveryUpdated: { type: Boolean, default: false },
        isActualDeliveryUpdated: { type: Boolean, default: false },

        createdBy: { type: String },

    },
    {
        timestamps: true,
    }
);

const deliveryScheduleAuditModel = model(
    "deliveryScheduleAudit",
    deliveryScheduleAuditSchema,
    "deliveryScheduleAudit"
);

export default deliveryScheduleAuditModel;