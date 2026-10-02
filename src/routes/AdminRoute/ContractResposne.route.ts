// src/routes/carrierRoutes.ts
import { Router } from "express";
import ContractResponseController from "../../controllers/AdminControllers/contractResponse";

export default class CarrierRoutes {
  public path = "/carriers";
  public bookingPath = "/carrier-bookings";
  public router = Router();
  private controller = new ContractResponseController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // Carrier routes
    this.router.post(`${this.path}`, this.controller.createCarrier);
    this.router.get(`${this.path}`, this.controller.getCarriers);
    this.router.get(`${this.path}/:id`, this.controller.getCarrierById);
    this.router.put(`${this.path}/:id`, this.controller.updateCarrier);
    this.router.delete(`${this.path}/:id`, this.controller.deleteCarrier);

    // Carrier Booking routes
    this.router.post(`${this.bookingPath}`, this.controller.createCarrierBooking);
    this.router.get(`${this.bookingPath}`, this.controller.getCarrierBookings);
    this.router.get(`${this.bookingPath}/:id`, this.controller.getCarrierBookingById);
    this.router.put(`${this.bookingPath}/:id`, this.controller.updateCarrierBooking);
    this.router.delete(`${this.bookingPath}/:id`, this.controller.deleteCarrierBooking);
  }
}
