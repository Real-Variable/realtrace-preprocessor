import { model, Schema, Document } from 'mongoose';
import { cargoesCarriers } from '@/interfaces/master.interface';

const cargoesCarriersSchema: Schema = new Schema(
    {
        carrierName: {
            type: String,
            required: true,
        },
        shipmentType: {
            type: String,
            required: true,
        },
        IATA_MAWB: {
            type: String,
        },
        IATA_HAWB: {
            type: String,
        }
    },
    {
        timestamps: true,
    },
);

const cargoesCarriersModel = model<cargoesCarriers & Document>('cargoesCarriers', cargoesCarriersSchema, 'cargoesCarriers');

export default cargoesCarriersModel;
