import { Request, Response, NextFunction } from 'express';
import Carrier from '../../models/shipmentModel/Carrier';
import CarrierBooking from '../../models/shipmentModel/CarrierBooking';

export default class ContractResponseController {
    // Create Carrier
  public createCarrier = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name } = req.body;
      if (!name) return res.status(400).json({ status: false, msg: "Carrier name is required" });

      const carrier = new Carrier({ name });
      await carrier.save();
      return res.status(201).json({ status: true, data: carrier });
    } catch (err: any) {
      if (err.code === 11000) {
        return res.status(400).json({ status: false, msg: "Carrier already exists" });
      }
      next(err);
    }
  };

  // Get all carriers
  public getCarriers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const carriers = await Carrier.find();
      return res.json({ status: true, data: carriers });
    } catch (err) {
      next(err);
    }
  };

  // Get carrier by ID
  public getCarrierById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const carrier = await Carrier.findById(req.params.id);
      if (!carrier) return res.status(404).json({ status: false, msg: "Carrier not found" });
      return res.json({ status: true, data: carrier });
    } catch (err) {
      next(err);
    }
  };

  // Update carrier
  public updateCarrier = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name } = req.body;
      const carrier = await Carrier.findByIdAndUpdate(
        req.params.id,
        { ...(name && { name }) },
        { new: true }
      );
      if (!carrier) return res.status(404).json({ status: false, msg: "Carrier not found" });
      return res.json({ status: true, data: carrier });
    } catch (err) {
      next(err);
    }
  };

  // Delete carrier
  public deleteCarrier = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const carrier = await Carrier.findByIdAndDelete(req.params.id);
      if (!carrier) return res.status(404).json({ status: false, msg: "Carrier not found" });
      return res.json({ status: true, msg: "Carrier deleted successfully" });
    } catch (err) {
      next(err);
    }
  };


  public createCarrierBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { bookingNumber, carrier } = req.body;
      if (!bookingNumber || !carrier) {
        return res.status(400).json({ status: false, msg: "bookingNumber and carrier are required" });
      }

      const booking = new CarrierBooking({ bookingNumber, carrier });
      await booking.save();
      return res.status(201).json({ status: true, data: booking });
    } catch (err: any) {
      if (err.code === 11000) {
        return res.status(400).json({ status: false, msg: "Booking number already exists" });
      }
      next(err);
    }
  };
  public getCarrierBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookings = await CarrierBooking.find().populate("carrier");
      return res.json({ status: true, data: bookings });
    } catch (err) {
      next(err);
    }
  };
  public getCarrierBookingById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const booking = await CarrierBooking.findById(req.params.id).populate("carrier");
      if (!booking) return res.status(404).json({ status: false, msg: "Carrier booking not found" });
      return res.json({ status: true, data: booking });
    } catch (err) {
      next(err);
    }
  };

  public updateCarrierBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { bookingNumber, carrier } = req.body;
      const booking = await CarrierBooking.findByIdAndUpdate(
        req.params.id,
        {
          ...(bookingNumber && { bookingNumber }),
          ...(carrier && { carrier }),
        },
        { new: true }
      ).populate("carrier");

      if (!booking) return res.status(404).json({ status: false, msg: "Carrier booking not found" });
      return res.json({ status: true, data: booking });
    } catch (err) {
      next(err);
    }
  };

  public deleteCarrierBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const booking = await CarrierBooking.findByIdAndDelete(req.params.id);
      if (!booking) return res.status(404).json({ status: false, msg: "Carrier booking not found" });
      return res.json({ status: true, msg: "Carrier booking deleted successfully" });
    } catch (err) {
      next(err);
    }
  };
}
