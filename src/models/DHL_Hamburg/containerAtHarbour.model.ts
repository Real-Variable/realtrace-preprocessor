import mongoose, { Schema, Document } from "mongoose";

export interface IContainerAtHarbour extends Document {
    clientId: string;
    shipmentId: string;
    containerNumber: string;
    pickupDate: Date;
    pickupTime: string;
    isSubmitted: boolean;

}

const ContainerAtHarbourSchema: Schema = new Schema(
    {
        clientId: {
            type: String,
            required: true,
            enum: ["DHL_HAMBURG"]
        },
        shipmentId: {
            type: String,
            required: true
        },
        containerNumber: {
            type: String,
            required: true,
            index: true
        },
        pickupDate: {
            type: Date,
            required: true


        },
        pickupTime: {
            type: String,
            required: true
        },

        isSubmitted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

export const ContainerAtHarbourModel = mongoose.model<IContainerAtHarbour>("ContainerAtHarbour", ContainerAtHarbourSchema);