import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Carrier from '../src/models/shipmentModel/Carrier';
import CarrierBooking from '../src/models/shipmentModel/CarrierBooking';


dotenv.config();

const { DB_HOST, DB_PORT, DB_DATABASE, USER_NAME, PASSWORD } = process.env;


const MONGO_URI = `mongodb://${USER_NAME}:${PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_DATABASE}?authSource=admin`;


const seedData = [
  { carrierName: 'Maersk', carrierBookingNumber: 'MAEU123456' },
  { carrierName: 'MSC', carrierBookingNumber: 'ZIM1234567' },
  { carrierName: 'CMA CGM', carrierBookingNumber: 'HMM123456' },
  { carrierName: 'Hapag-Lloyd', carrierBookingNumber: 'EG1234567' },
  { carrierName: 'ONE', carrierBookingNumber: 'FR12345678' },
  { carrierName: 'COSCO', carrierBookingNumber: 'C123456789' },
  { carrierName: 'Evergreen', carrierBookingNumber: 'HLCU123456' },
  { carrierName: 'HMM', carrierBookingNumber: 'ONYU123456' }
];

const seedCarriersAndBookings = async () => {
  try {

    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    for (const item of seedData) {
      let carrier = await Carrier.findOne({ name: item.carrierName });
      if (!carrier) {
        carrier = await Carrier.create({ name: item.carrierName });
        console.log(`✅ Inserted carrier: ${carrier.name}`);
      }

      // Find or insert booking
      const existingBooking = await CarrierBooking.findOne({ bookingNumber: item.carrierBookingNumber });
      if (!existingBooking) {
        const booking = await CarrierBooking.create({
          bookingNumber: item.carrierBookingNumber,
          carrier: carrier._id,
        });
        console.log(`📦 Inserted booking: ${booking.bookingNumber} under ${carrier.name}`);
      } else {
        console.log(`⚠️ Booking already exists: ${item.carrierBookingNumber}`);
      }
    }

    console.log('🎉 Seeding complete');
    process.exit(0);
  } catch (err) {
    console.error(' Error during seeding:', err);
    process.exit(1);
  }
};

seedCarriersAndBookings();
