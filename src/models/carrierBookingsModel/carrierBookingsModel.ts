import { model, Schema, Document } from 'mongoose';
import { carrierBookings } from '../../interfaces/carrierBookings.interface';

const carrierBookings: Schema = new Schema(
  {
    docReference: { type: String, required: true },
    carrierReference: { type: String, required: true },
    carrierId: { type: String, required: true },
    carrierName: { type: String, required: true },
    invoiceNumber: { type: String, required: true },
    bookingReference: { type: String, required: true },
    pickupLocation: { type: String, required: true },
    pickupCountry: { type: String, required: true },
    pickupZipCode: { type: String, required: true },
    pickupDate: { type: Date, required: true },
    readyBytime: { type: String, required: true },
    dropoffLocation: { type: String, required: true },
    dropoffCountry: { type: String, required: true },
    dropoffZipCode: { type: String, required: true },
    consigneeEamilAddress: { type: String, required: true },
    consingneeContactNumber: { type: String, required: true },
    incoTerms: { type: String, required: true },
    tranship: { type: String, required: true },
    cbrStatus: { type: String, required: true },
    createdBy: { type: String, required: true },
    createdByName: { type: String, required: true },
    createdDate: { type: Date, required: true },
    modifiedBy: { type: String, required: true },
    modifiedByName: { type: String, required: true },
    modifiedDate: { type: Date, required: true },
    activeStatus: { type: String, required: true },
    shipperId: { type: String, required: true },
    shipperName: { type: String, required: true },
    consigneeId: { type: String, required: true },
    consigneeName: { type: String, required: true },
    legInfo: [
      {
        legID: { type: String, required: true },
        voyage: { type: String, required: true },
        origin: { type: String, required: true },
        destination: { type: String, required: true },
        vessel: { type: String, required: true },
        vesselName: { type: String, required: true },
        etd: { type: Date, required: true },
        eta: { type: Date, required: true },
      },
    ],
  },
  {
    timestamps: true,
  },
);
//three parameters:(the name you want to use as camel, schema, the actual name)
const carrierBookingsModel: any = model<carrierBookings & Document>('carrierbookingHeaders', carrierBookings, 'carrierBookingHeader');

export default carrierBookingsModel;
