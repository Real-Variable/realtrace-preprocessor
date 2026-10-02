import { NextFunction, Request, Response } from 'express';
import ShipmentBooking from '../../models/shipmentModel/ShipmentBooking';
import dsvShipmentModel from '../../models/DSV/dsv.model';

class DsvShipmentController {
  constructor() { }

  public getDsvShipments = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const client = (req as any).client;

      if (!client) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      if (client.clientId !== 'DSV') {
        return res.status(403).json({
          success: false,
          message: 'Invalid client',
        });
      }

      if (!client.permissions.includes('forwarder')) {
        return res.status(403).json({
          success: false,
          message: 'Permission denied',
        });
      }

      const records = await ShipmentBooking.find({
        bookingType: 'contract',
        forwarderOrganisationName: ['DSV A/S.'],
        status: {
          $elemMatch: {
            name: 'DSV A/S.',
            status: 'Pending',
          },
        },
      }).sort({ createdAt: -1 });

      const response = records.map((shipment: any) => {
        const contractResponse =
          shipment.forwarderContractResponses?.[0] || {};

        return {
          uniqueShipmentId: shipment._id,
          shipmentDate: shipment.createdAt,
          originPort: shipment.fromName || '',
          containerNumber: contractResponse.containerNumber || '',
          incoterms: shipment.incoterms || '',
        };
      });

      return res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  public updateDsvShipmentContract = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const client = (req as any).client;

      if (!client) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      if (client.clientId !== 'DSV') {
        return res.status(403).json({
          success: false,
          message: 'Invalid client',
        });
      }

      if (!client.permissions.includes('forwarder')) {
        return res.status(403).json({
          success: false,
          message: 'Permission denied',
        });
      }

      const shipmentId = req.query.shipmentId as string;

      if (!shipmentId) {
        return res.status(400).json({
          success: false,
          message: 'shipmentId is required in query params',
        });
      }

      const {
        carrierName,
        carrierBookingNumber,
        vesselName,
        gateOutDate,
        vgmCutOffDate,
        mblNumber,
      } = req.body;

      const shipment = await ShipmentBooking.findById(shipmentId);

      if (!shipment) {
        return res.status(404).json({
          success: false,
          message: 'Shipment not found',
        });
      }

      const existingContract: any =
        shipment.forwarderContractResponses?.[0] || null;

      const isMblPresent = !!String(mblNumber || '').trim();

      const hasContractDetails =
        !!existingContract?.carrierName &&
        !!existingContract?.carrierBookingNumber &&
        !!existingContract?.vesselName &&
        !!existingContract?.gateOutDate &&
        !!existingContract?.vgmCutOffDate;

      if (!hasContractDetails) {
        if (
          !carrierName ||
          !carrierBookingNumber ||
          !vesselName ||
          !gateOutDate ||
          !vgmCutOffDate
        ) {
          return res.status(400).json({
            success: false,
            message:
              'carrierName, carrierBookingNumber, vesselName, gateOutDate and vgmCutOffDate are required',
          });
        }
      } else {
        if (!isMblPresent && !existingContract.mblPresent) {
          return res.status(400).json({
            success: false,
            message: 'mblNumber is required',
          });
        }
      }

      const contractPayload = {
        carrierName: carrierName || existingContract?.carrierName || '',
        carrierBookingNumber:
          carrierBookingNumber ||
          existingContract?.carrierBookingNumber ||
          '',
        vesselName: vesselName || existingContract?.vesselName || '',
        gateOutDate: gateOutDate
          ? new Date(gateOutDate)
          : existingContract?.gateOutDate || null,
        vgmCutOffDate: vgmCutOffDate
          ? new Date(vgmCutOffDate)
          : existingContract?.vgmCutOffDate || null,
        containerNumber: existingContract?.containerNumber || '',
        mblNumber: isMblPresent
          ? mblNumber
          : existingContract?.mblNumber || '',
        mblPresent:
          isMblPresent || existingContract?.mblPresent || false,
        shipmentId: shipment._id,
      };

      if (shipment.forwarderContractResponses?.length) {
        shipment.forwarderContractResponses[0].set(contractPayload);
      } else {
        shipment.forwarderContractResponses.push(
          contractPayload as any
        );
      }

      shipment.forwarderAccepted = true;

      shipment.status.forEach((item: any) => {
        if (item.name === 'DSV A/S.') {
          item.status = 'Accepted';
          item.byForwarder = true;
        }
      });

      await shipment.save();

      await dsvShipmentModel.findOneAndUpdate(
        {
          shipmentId: shipment._id,
          clientId: client.clientId,
        },
        {
          shipmentId: shipment._id,
          clientId: client.clientId,

          carrierName: contractPayload.carrierName,
          carrierBookingNumber:
            contractPayload.carrierBookingNumber,
          vesselName: contractPayload.vesselName,
          gateOutDate: contractPayload.gateOutDate,
          vgmCutOffDate: contractPayload.vgmCutOffDate,
          containerNumber: contractPayload.containerNumber,
          mblNumber: contractPayload.mblNumber,
          mblPresent: contractPayload.mblPresent,

          shipperName:
            shipment.shipper || shipment.uploadedBy || '',
          originPort: shipment.fromName || '',
          consigneeName: shipment.consignee || '',
          warehouseName: shipment.wareHouse || '',
          forwarderName:
            contractPayload.carrierName ||
            shipment.forwarderOrganisationName?.[0] ||
            '',
        },
        {
          new: true,
          upsert: true,
        }
      );

      return res.status(200).json({
        success: true,
        message: 'DSV shipment confirmation details updated successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}

export default DsvShipmentController;