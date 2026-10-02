import { Request, Response, NextFunction } from 'express';
import { ContractResponse } from '../models/forwarderModel/forwarderContractModel';
import { HttpException } from '../exceptions/HttpException';
import { IncotermModel } from '../models/forwarderModel/Incoterm';
import ShipmentBooking from '../models/shipmentModel/ShipmentBooking';
import { SecurityContext } from '../security/SecurityContext';
import carrierList from '../models/masterCarrierList';
import CarrierBooking from '../models/shipmentModel/CarrierBooking';
import mongoose from 'mongoose';
import fetch from 'node-fetch';
import { getSession } from '../security/SecurityContext';
import { generateForwarderReference } from '../helpers/forwarderReferance';
import BookingCargo from '../models/shipmentModel/bookingCargo.model';
import moment from 'moment-timezone';
import dotenv from 'dotenv';
dotenv.config();

const { INTERNAL_SECRET } = process.env;


export class ForwarderContractResponseController {
  public securityContext = new SecurityContext();

  constructor() { }
  //
 public submit = async (req: Request, res: Response, next: NextFunction) => {
  try {

    const {
      shipmentId,
      carrierName,
      carrierBookingNumber,
      vesselName,
      incoterms,
      gateOutDate,
      vgmCutOffDate,
      mblNumber,
      containerNumber
    } = req.body;

    if (
      !shipmentId ||
      !carrierName ||
      !carrierBookingNumber ||
      !vesselName ||
      !gateOutDate ||
      !vgmCutOffDate ||
      !containerNumber ||
      !mblNumber
    ) {
      throw new HttpException(400, "Missing required fields");
    }

    const parsedGateOutDate = moment.utc(gateOutDate, moment.ISO_8601, true);
    const parsedVgmCutOffDate = moment.utc(vgmCutOffDate, moment.ISO_8601, true);

    if (!parsedGateOutDate.isValid() || !parsedVgmCutOffDate.isValid()) {
      throw new HttpException(400, "Invalid date format. Use ISO 8601.");
    }

    const session = getSession(req);
    const userOrgId = session?.getOrganizationId();

    if (!userOrgId) {
      throw new HttpException(401, "Unauthorized");
    }

    const bookingExists = await ShipmentBooking.exists({ _id: shipmentId });

    if (!bookingExists) {
      throw new HttpException(404, "ShipmentBooking not found");
    }

    // ⭐ Generate Forwarder Reference
    const forwarderReference = await generateForwarderReference();

    const newContractResponse: any = {
      shipmentId,
      carrierName,
      carrierBookingNumber,
      vesselName,
      incoterms,
      containerNumber,
      mblNumber,
      gateOutDate: parsedGateOutDate.toDate(),
      vgmCutOffDate: parsedVgmCutOffDate.toDate(),
      forwarderOrganizationId: userOrgId,
      forwarderReference,
      submittedAt: new Date()
    };

    const updatedBooking = await ShipmentBooking.findOneAndUpdate(
      {
        _id: shipmentId,
        forwarderAccepted: false,
        "forwarderContractResponses.carrierBookingNumber": {
          $ne: carrierBookingNumber
        }
      },
      {
        $push: { forwarderContractResponses: newContractResponse },
        $set: {
          forwarderAccepted: true
        }
      },
      { new: true }
    );

    if (!updatedBooking) {
      throw new HttpException(
        409,
        "Response already submitted or already accepted"
      );
    }

    await ShipmentBooking.updateOne(
      {
        _id: shipmentId,
        "status.status": "Pending"
      },
      {
        $set: {
          "status.$[].status": "Accepted",
          "status.$[].byForwarder": true
        }
      }
    );

    await ContractResponse.create(newContractResponse);

    if (updatedBooking.shipmentReference) {
      fetch("http://localhost:4200/internal/trigger-cargo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-internal-secret": process.env.INTERNAL_SECRET || ""
        },
        body: JSON.stringify({
          shipmentReference: updatedBooking.shipmentReference
        })
      }).catch(() => {});
    }

    return res.status(201).json({
      success: true,
      message: "Response submitted successfully",
      forwarderReference
    });

  } catch (error: any) {

    console.error("Submit Error:", error);

    const status = error?.status || error?.statusCode || 500;

    return res.status(status).json({
      success: false,
      statusCode: status,
      message: error?.message || "Internal Server Error"
    });

  }
};






  public acceptContractShipment = async (req: Request, res: Response) => {
    try {
      const session: any = this.securityContext.session(req);
      if (!session) return res.status(401).json({ status: false, msg: 'Unauthorized' });

      const organization = session.getOrganizationName?.();
      if (!organization) return res.status(400).json({ status: false, msg: 'Missing organization name' });

      const shipmentId = req.body.shipmentId || req.query.shipmentId;

      if (!shipmentId) {
        return res.status(400).json({ status: false, msg: 'Missing shipmentId' });
      }
      const result = await ShipmentBooking.updateOne(
        {
          _id: shipmentId,
          'status.name': { $regex: new RegExp(`^${organization}$`, 'i') },
        },
        {
          $set: {
            'status.$.status': 'Accepted',
          },
        },
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({ status: false, msg: 'No matching shipment or forwarder found' });
      }

      return res.status(200).json({
        msg: `Status updated to 'Accepted' for ${organization}`,
      });
    } catch (error: any) {
      console.error(' Error in acceptContractShipment:', error);
      return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
  };

  public getPendingContractBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session: any = this.securityContext.session(req);
      if (!session) return res.status(401).json({ status: false, msg: 'Unauthorized' });

      const organizationName = session.getOrganizationName?.()?.trim();
      if (!organizationName) return res.status(400).json({ status: false, msg: 'Missing organization name in token' });

      const bookings = await ShipmentBooking.find({
        bookingType: 'contract',
        status: {
          $elemMatch: {
            name: { $regex: `^${organizationName}$`, $options: 'i' },
            status: { $regex: '^Pending$', $options: 'i' },
          },
        },
      }).sort({ createdAt: -1 });

      const formatted = bookings.map((obj, index) => {
        const forwarderStatus = obj.status.find((entry: any) => entry.name?.toLowerCase() === organizationName.toLowerCase());
        return {
          rowIndex: index,
          _id: obj._id,
          from: obj.fromName,
          to: obj.to,
          forwarder: forwarderStatus?.name || organizationName,
          status: forwarderStatus?.status || 'Pending',
          packlistPath: obj.packlistPath,
          invoicePath: obj.invoicePath,
          uploadedBy: obj.uploadedBy,
          NeedByDate: obj.NeedByDate,
          forwarderContractResponses: obj.forwarderContractResponses || [],
          createdAt: obj.createdAt,
          noOfContainers: obj.NoOfContainers,
        };
      });

      return res.status(200).json({ shipments: formatted });
    } catch (error: any) {
      console.error(' Error in getPendingContractBookings():', error);
      return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
  };

  public getAll = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const responses = await ContractResponse.find().sort({ createdAt: -1 });
      res.status(200).json(responses);
    } catch (error) {
      next(error);
    }
  };

  public getIncoterms = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await IncotermModel.findOne();
      if (!result) {
        return res.status(404).json({ message: 'No incoterms found' });
      }
      return res.status(200).json({
        terms: result.terms,
      });
    } catch (error) {
      next(error);
    }
  };

  public updateBookingStatus = async (req: Request, res: Response) => {
    try {
      const { shipmentId, status } = req.query;
      const session: any = this.securityContext.session(req);

      if (!session) {
        return res.status(401).json({ msg: 'Unauthorized' });
      }

      const forwarderOrg = String(session.getOrganizationName?.() || '').trim();

      if (!forwarderOrg) {
        return res.status(400).json({ msg: 'Missing organization name' });
      }

      if (!shipmentId || !mongoose.Types.ObjectId.isValid(String(shipmentId))) {
        return res.status(400).json({ msg: 'Invalid or missing shipmentId' });
      }

      const normalizedStatus = String(status || '')
        .toLowerCase()
        .trim();

      if (!['accepted', 'rejected'].includes(normalizedStatus)) {
        return res.status(400).json({ msg: 'Status must be "accepted" or "rejected"' });
      }

      const booking = await ShipmentBooking.findById(shipmentId);

      if (!booking) {
        return res.status(404).json({ msg: 'Booking not found' });
      }

      const statusEntry = booking.status?.find((s: any) => String(s.name).toLowerCase() === forwarderOrg.toLowerCase());

      if (!statusEntry) {
        return res.status(403).json({
          msg: 'You are not authorized to update this booking',
        });
      }

      if (String(statusEntry.status).toLowerCase() !== 'pending') {
        return res.status(400).json({
          msg: `Already responded: ${statusEntry.status}`,
        });
      }

      statusEntry.status = normalizedStatus === 'accepted' ? 'Accepted' : 'Rejected';
      statusEntry.byForwarder = normalizedStatus === 'rejected';

      await booking.save();

      return res.status(200).json({
        msg: `Booking marked as ${statusEntry.status}`,
      });
    } catch (error) {
      console.error('Error in updateBookingStatus():', error);
      return res.status(500).json({ msg: 'Internal server error' });
    }
  };

  public getAcceptedBookings = async (req: Request, res: Response) => {
    try {
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ status: false, msg: 'Unauthorized' });
      }

      const userType = session.userType || 'self';
      const organizationName = session.getOrganizationName?.();
      const organizationId = session.getOrganizationId?.();

      if (!organizationName) {
        return res.status(400).json({ status: false, msg: 'Missing organization name' });
      }

      const query: any = {
        bookingType: 'spot',
        status: {
          $elemMatch: {
            status: { $regex: /^accepted$/i },
          },
        },
      };

      if (userType === 'organization') {
        query.forwarderOrganizationId = organizationId;
      } else {
        query.status.$elemMatch.name = { $regex: new RegExp(`^${organizationName}$`, 'i') };
      }

      const bookings = await ShipmentBooking.find(query).sort({ createdAt: -1 });

      const shipments = bookings.map(shipment => {
        const obj = shipment.toObject();

        const acceptedForwarders = obj.status?.filter((f: any) => String(f.status).toLowerCase() === 'accepted') || [];

        let forwarderList = acceptedForwarders.map((f: any) => f.name);

        if (userType === 'self') {
          forwarderList = forwarderList.filter(name => name.toLowerCase() === organizationName.toLowerCase());
        }

        let filteredSpotResponses = obj.forwarderSpotResponses || [];

        if (userType === 'self') {
          filteredSpotResponses = filteredSpotResponses.filter(
            (response: any) =>
              Array.isArray(response.forwarderOrganisationName) &&
              response.forwarderOrganisationName.some((name: string) => name.toLowerCase() === organizationName.toLowerCase()),
          );
        }

        return {
          _id: obj._id,
          from: obj.fromName,
          to: obj.to,
          forwarders: forwarderList,
          status: 'Accepted',
          packlistPath: obj.packlistPath,
          invoicePath: obj.invoicePath,
          incoterms: obj.incoterms,
          uploadedBy: obj.uploadedBy,
          forwarderSpotResponses: filteredSpotResponses,
          NeedByDate: obj.NeedByDate,
        };
      });

      return res.status(200).json(shipments);
    } catch (error: any) {
      console.error('Error in getAcceptedBookings():', error);
      return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
  };

  public getAcceptedContractBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ status: false, msg: 'Unauthorized' });
      }

      const userType = session.userType || 'self';
      const organizationName = session.getOrganizationName?.();
      const organizationId = session.getOrganizationId?.();

      if (!organizationName) {
        return res.status(400).json({ status: false, msg: 'Missing organization name' });
      }

      const elemMatch: any = { status: 'Accepted' };

      if (userType !== 'organization') {
        elemMatch.name = organizationName;
      }

      const query: any = {
        bookingType: 'contract',
        status: { $elemMatch: elemMatch },
      };

      if (userType === 'organization') {
        query.forwarderOrganisationName = { $in: [organizationName] };
      }

      const bookings = await ShipmentBooking.find(query).sort({ createdAt: -1 });

      const shipments = bookings.map((shipment) => {
        const obj = shipment.toObject();

        const acceptedForwarders =
          obj.status?.filter((f: any) => f.status === 'Accepted') || [];

        return {
          _id: obj._id,
          from: obj.fromName,
          to: obj.to,
          forwarders: acceptedForwarders.map((f: any) => f.name),
          status: 'Accepted',
          packlistPath: obj.packlistPath,
          invoicePath: obj.invoicePath,
          incoterms: obj.incoterms,
          uploadedBy: obj.uploadedBy,
          forwarderContractResponses:
            Array.isArray(obj.forwarderContractResponses) &&
              obj.forwarderContractResponses.length > 0
              ? obj.forwarderContractResponses[0]
              : null,
          NeedByDate: obj.NeedByDate,
          noOfContainers: obj.NoOfContainers,
          uploadedByUser: obj.uploadedByUser,
        };
      });

      return res.status(200).json(
        shipments
      );
    } catch (error: any) {
      console.error('Error in getAcceptedContractBookings():', error);
      return res
        .status(500)
        .json({ status: false, msg: error.message || 'Internal Server Error' });
    }
  };


  public getDeclinedBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ status: false, msg: 'Unauthorized' });
      }

      const userType = session.userType || 'self';
      const organizationName = session.getOrganizationName?.();
      const organizationId = session.getOrganizationId?.();

      if (!organizationName) {
        return res.status(400).json({ status: false, msg: 'Missing organization name' });
      }

      let query: any = {
        bookingType: 'spot',
        status: {
          $elemMatch: {
            status: 'Rejected',
          },
        },
      };

      if (userType === 'organization') {
        query.forwarderOrganizationId = organizationId;
      } else {
        query.forwarderOrganisationName = {
          $elemMatch: {
            $regex: new RegExp(`^${organizationName}$`, 'i'),
          },
        };
      }

      const bookings = await ShipmentBooking.find(query).sort({ createdAt: -1 });

      const shipments = bookings.map(shipment => {
        const obj = shipment.toObject();

        return {
          _id: obj._id,
          from: obj.fromName,
          to: obj.to,
          status: 'Rejected',
          packlistPath: obj.packlistPath,
          invoicePath: obj.invoicePath,
          incoterms: obj.incoterms,
          uploadedBy: obj.uploadedBy,
          NeedByDate: obj.NeedByDate,
          totalPackages: obj.totalPackages,
          totalGrossWeight: obj.totalGrossWeight,
          totalNetWeight: obj.totalNetWeight,
          volume: obj.volume,
        };
      });

      return res.status(200).json(shipments);
    } catch (error: any) {
      console.error('Error in getDeclinedBookings():', error);
      return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
  };

  public getAllCarriers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const carriers = await carrierList.find();
      return res.status(200).json(carriers);
    } catch (error: any) {
      console.error(' Error in getAllCarriers():', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Internal Server Error',
      });
    }
  };

  public getAllCarrierBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookings = await CarrierBooking.find().populate('carrier', 'name');
      return res.status(200).json(bookings);
    } catch (error: any) {
      console.error(' Error in getAllCarrierBookings():', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Internal Server Error',
      });
    }
  };
}
