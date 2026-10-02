import { Router } from 'express';
import Keycloak from 'keycloak-connect';
import { Routes } from '@interfaces/routes.interface';
import { ForwarderContractResponseController } from '../controllers/ForwarderContractResponseController';
import { ForwarderResponseController } from '../controllers/ForwarderResponseController';

class ForwarderRoute implements Routes {
  public path = '/api/v1/forwarderResponse';
  public router = Router();
  public forwarderContractController = new ForwarderContractResponseController();
  public forwarderResponseController = new ForwarderResponseController();
  public keycloak: Keycloak;

  constructor(keycloak: Keycloak) {
    this.keycloak = keycloak;
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.use(this.keycloak.protect());

    this.router.get(`${this.path}/getAll`, this.forwarderContractController.getAll);
    this.router.post(`${this.path}/response-submit`, this.forwarderResponseController.uploadQuotationExcel);
    this.router.get(`${this.path}/getintercoms`, this.forwarderContractController.getIncoterms);
    this.router.get(`${this.path}/status`, this.forwarderContractController.updateBookingStatus);
    this.router.get(`${this.path}/declined`, this.forwarderContractController.getDeclinedBookings);
    this.router.get(`${this.path}/accepted`, this.forwarderContractController.getAcceptedBookings);
    this.router.get(`${this.path}/pending`, this.forwarderContractController.getPendingContractBookings);


    /**
 * @swagger
 * /api/v1/forwarderResponse/bookings/accepted/contract:
 *   patch:
 *     tags:
 *       - Shipment Acceptance
 *     summary: Accept contract shipment
 *     description: Allows a forwarder to accept a shipment booking.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - shipmentId
 *             properties:
 *               shipmentId:
 *                 type: string
 *                 example: 68662cd798a1325ea875718a
 *     responses:
 *       200:
 *         description: Shipment accepted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg:
 *                   type: string
 *       400:
 *         description: Missing shipmentId or organization
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Shipment not found
 *       500:
 *         description: Internal Server Error
 */
    this.router.patch(`${this.path}/bookings/accepted/contract`, this.forwarderContractController.acceptContractShipment);

    /**
    * @swagger
    * /api/v1/forwarderResponse/contract-submit:
    *   post:
    *     tags:
    *       - Shipment Acceptance
    *     summary: Submit contract shipment details
    *     description: Forwarder submits carrier and container details for a contract shipment.
    *     security:
    *       - bearerAuth: []
    *     requestBody:
    *       required: true
    *       content:
    *         application/json:
    *           schema:
    *             type: object
    *             required:
    *               - shipmentId
    *               - carrierName
    *               - carrierBookingNumber
    *               - vesselName
    *               - gateOutDate
    *               - vgmCutOffDate
    *               - containerNumber
    *               - mblNumber
    *             properties:
    *               shipmentId:
    *                 type: string
    *               carrierName:
    *                 type: string
    *               carrierBookingNumber:
    *                 type: string
    *               vesselName:
    *                 type: string
    *               gateOutDate:
    *                 type: string
    *                 format: date-time
    *               vgmCutOffDate:
    *                 type: string
    *                 format: date-time
    *               containerNumber:
    *                 type: string
    *               mblNumber:
    *                 type: string
    *     responses:
    *       201:
    *         description: Response submitted successfully
    *         content:
    *           application/json:
    *             schema:
    *               type: object
    *               properties:
    *                 success:
    *                   type: boolean
    *                 message:
    *                   type: string
    *       400:
    *         description: Missing required fields
    *       401:
    *         description: Unauthorized
    *       404:
    *         description: ShipmentBooking not found
    *       409:
    *         description: Response already submitted
    *       500:
    *         description: Internal Server Error
    */
    this.router.post(`${this.path}/contract-submit`, this.forwarderContractController.submit);

    /**
 * @swagger
 * /api/v1/forwarderResponse/accepted/contract:
 *   get:
 *     tags:
 *       - Shipment Acceptance
 *     summary: Get accepted contract shipments
 *     description: Returns shipments that have been accepted by forwarders.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of accepted shipments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   from:
 *                     type: string
 *                   to:
 *                     type: string
 *                   forwarders:
 *                     type: array
 *                     items:
 *                       type: string
 *                   status:
 *                     type: string
 *                   incoterms:
 *                     type: string
 *                   packlistPath:
 *                     type: string
 *                   invoicePath:
 *                     type: string
 *                   uploadedBy:
 *                     type: string
 *                   NeedByDate:
 *                     type: string
 *                     format: date-time
 *                   noOfContainers:
 *                     type: integer
 *                   uploadedByUser:
 *                     type: string
 *       400:
 *         description: Missing organization name
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal Server Error
 */
    this.router.get(`${this.path}/accepted/contract`, this.forwarderContractController.getAcceptedContractBookings);
    this.router.get(`${this.path}/pending/contract`, this.forwarderContractController.getPendingContractBookings);
    this.router.get(`${this.path}/carrier-bookings`, this.forwarderContractController.getAllCarrierBookings);
    this.router.get(`${this.path}/carriers`, this.forwarderContractController.getAllCarriers);
    this.router.patch(`${this.path}/spot-quotation/accept`, this.forwarderResponseController.acceptQuotation);
    this.router.get(`${this.path}/getAcceptedAndRejectedQuotations`, this.forwarderResponseController.getAcceptedAndRejectedQuotations);
  }
}

export default ForwarderRoute;
