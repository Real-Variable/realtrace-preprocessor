import mongoose, { Schema } from 'mongoose';

const truckDetailsSchema = new Schema(
  {
    truckPlateNumber: { type: String, trim: true, index: true },
    driverName: { type: String, trim: true },
    driverContactNumber: { type: String, trim: true },
    truckDriverLicenseNumber: { type: String, trim: true },
    gateOutTime: { type: Date },
    wareHouseName: { type: String, trim: true },
    shipperName: { type: String, index: true },

    inwardStatus: { type: Boolean },
    outwardStatus: { type: Boolean },
    isDelivered: { type: Boolean },

    inwardAt: { type: Date },
    outwardAt: { type: Date },

   wareHouseBookingReferenceNumber: {
  type: String,
  index: true
}
  },
  {
    timestamps: true,
    strict: true
  }
);

export default mongoose.model('truckDetails', truckDetailsSchema);
