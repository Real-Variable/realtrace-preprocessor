import { model, Schema, Document } from 'mongoose';
import { PartyMaster } from '@interfaces/partyMaster.interface';

const partyMaster = new Schema(
  {
    partyType: { type: String, required: true },
    partyId: { type: String, required: true },
    partyName: { type: String, required: true },
    partyEmail: { type: String, required: true },
    designation: { type: String, required: true },
    date: { type: Date, required: true },
    createdBy: { type: String, required: true },
    creationDate: { type: String, required: true },
    updatedBy: { type: String, required: true },
    updationDate: { type: Date, required: true },
    activeStatus: { type: String, required: true },
  },
  {
    timestamps: true,
  },
);

//three parameters:(the name you want to use as camel, schema, the actual name)
const partyMasterModel = model<PartyMaster & Document>('partymasters', partyMaster, 'partyMaster');

export default partyMasterModel;
