import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import ShipmentBookingController from '../controllers/ShipmentBookingController';

class ShipmentRoute implements Routes {
  public path = '/api/v1/shipment';
  public router = Router();
  public shipmentBookingController = new ShipmentBookingController();
  // keycloak: any;

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/upload`, this.shipmentBookingController.upload);
    this.router.post(`${this.path}/submit`, this.shipmentBookingController.submit);
    this.router.get(`${this.path}/shipment-booking`, this.shipmentBookingController.getAll);
    this.router.get(`${this.path}/shipment-bookingId`, this.shipmentBookingController.getById);
    this.router.get(`${this.path}/shipment-booking/tradeLane/:tradeLane`, this.shipmentBookingController.getByTradeLane);
    this.router.get(`${this.path}/to`, this.shipmentBookingController.getDestinations);
    this.router.get(`${this.path}/from`, this.shipmentBookingController.getOrigins);
    this.router.get(`${this.path}/forwarders`, this.shipmentBookingController.getForwardersByFromTo);
    this.router.get(`${this.path}/list`, this.shipmentBookingController.getListByTradeLaneAndBookingType);


    /**
    * @swagger
    * /api/v1/shipment/listByBookingType:
    *   get:
    *     tags:
    *       - Shipment List
    *     summary: Get pending shipments for forwarder
    *     description: Returns shipments filtered by booking type for the logged-in forwarder organization.
    *     security:
    *       - bearerAuth: []
    *     parameters:
    *       - in: query
    *         name: bookingType
    *         required: true
    *         schema:
    *           type: string
    *           enum: [spot, contract]
    *         description: Type of booking
    *       - in: query
    *         name: status
    *         required: false
    *         schema:
    *           type: string
    *         description: Optional status filter
    *     responses:
    *       200:
    *         description: List of shipments
    *         content:
    *           application/json:
    *             schema:
    *               type: object
    *               properties:
    *                 shipments:
    *                   type: array
    *                   items:
    *                     type: object
    *                     properties:
    *                       shipmentReference:
    *                         type: string
    *                       fromName:
    *                         type: string
    *                       to:
    *                         type: string
    *                       bookingType:
    *                         type: string
    *                       status:
    *                         type: string
    *                       incoterms:
    *                         type: string
    *                       noOfContainers:
    *                         type: integer
    *                       NeedByDate:
    *                         type: string
    *                         format: date-time
    *                       totalPackages:
    *                         type: number
    *                       totalGrossWeight:
    *                         type: number
    *                       totalNetWeight:
    *                         type: number
    *                       volume:
    *                         type: number
    *                       uploadedByUser:
    *                         type: string
    *       400:
    *         description: Invalid or missing bookingType
    *       401:
    *         description: Unauthorized
    *       500:
    *         description: Internal Server Error
    */
    this.router.get(`${this.path}/listByBookingType`, this.shipmentBookingController.getShipmentsByBookingType);
    this.router.get(`${this.path}/documents`, this.shipmentBookingController.getPacklistAndInvoiceByShipmentId);
    this.router.get(`${this.path}/getview`, this.shipmentBookingController.getshipperandorgview);
    this.router.get(`${this.path}/forwarderrejected`, this.shipmentBookingController.getforwarderrejected);
    this.router.get(`${this.path}/incotermsFetch`, this.shipmentBookingController.getSavedIncoterms);
    this.router.get(`${this.path}/containerDetails`, this.shipmentBookingController.noOfContainers);


  }
}

export default ShipmentRoute;
