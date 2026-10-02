import mongoose, { Schema } from "mongoose";
import {
    StatusSchema,
    ContractResponseSchema,
    SpotQuotationSchema,
} from "./ShipmentBooking";

const BookingCargoSchema = new Schema(
    {
        shipmentId: {
            type: Schema.Types.ObjectId,
            ref: "ShipmentBooking",
            required: true,
            unique: true,
        },

        fromName: { type: String, required: true },
        to: { type: String, required: true },
        shipper: String,

        bookingType: {
            type: String,
            enum: ["spot", "contract"],
        },

        status: [StatusSchema],

        forwarderOrg: [String],
        uploadedByUser: String,
        organizationId: String,
        forwarderOrganizationId: String,
        forwarderOrganisationName: { type: [String], default: [] },


        forwarderAccepted: {
            type: Boolean,
            default: true,
        },

        incoterms: { type: String, required: true },

        invoiceNumber: String,
        packlistPath: String,
        invoicePath: String,

        uploadedBy: String,

        contractStart: Date,
        contractEnd: Date,
        NeedByDate: Date,

        totalPackages: { type: Number, default: null },
        totalGrossWeight: { type: Number, default: null },
        totalNetWeight: { type: Number, default: null },
        volume: { type: String, default: null },

        forwarderContractResponses: [ContractResponseSchema],
        forwarderSpotResponses: [SpotQuotationSchema],

        consignee: String,
        wareHouse: String,
        wareHouseBookingNumber: String,

        shipmentReference: {
            type: String,
            index: true,
            unique: true,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("BookingCargo", BookingCargoSchema);
