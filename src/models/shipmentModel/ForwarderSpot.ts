import mongoose from 'mongoose';

const toportSchema = new mongoose.Schema({
  portName: { type: String, required: true },
  forwarderOrg: { type: String, required: false }, 
  forwarders: [String], 
  bookingType: { type: String, enum: ['spot', 'contract'], required: false },
  Status: {type: String, enum: ['Active', 'Inactive'], required: false, default: 'Active'},
}, { timestamps: true });

export default mongoose.model('ToPort', toportSchema);
