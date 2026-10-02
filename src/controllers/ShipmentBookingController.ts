import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { UploadedFile } from 'express-fileupload';
import mongoose from 'mongoose';
import moment from 'moment-timezone';

import { HttpException } from '../exceptions/HttpException';
import { ExcelParserService } from '../services/ExcelParserService';
import ShipmentContainerDetails from '../models/shipmentModel/containerDetails.model';

import { NotificationService } from '../services/NotificationService';
import ShipmentBooking from '../models/shipmentModel/ShipmentBooking';
import Port from '../models/shipmentModel/ForwarderMaster';
import shipmentReferenceService from '../helpers/shipmentReferance'
import referanceNumber from '../utils/referanceNumber';
import SendEmail from '../helpers/sendEmailDoc';
import AzureBlob from '../helpers/packInv';
import TradeLaneSpot from '../models/shipmentModel/ForwarderSpot';

import {
  extractTextFromPDF,
  parsePacklistText,
  parseInvoiceText,
  isLikelyEmptyText,
  hasAllPatterns,
  packlistRequiredPatterns,
  invoiceRequiredPatterns,
  areInvoiceNumbersMatching,
} from '../utils/pdfTextExtractor';
import shipmentBookingService from '../services/shipmentBookingService';

import FileUploadService from '../services/fileUploads.service';

import { SecurityContext } from '../security/SecurityContext';
import { STAGE_DIR } from '../app';
import shipmentReferance from '../helpers/shipmentReferance';

const fileUploadService = new FileUploadService();

class ShipmentBookingController {
  public securityContext = new SecurityContext();

  constructor() { }

  public upload = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const file = req.files?.file as UploadedFile;
      if (!file || !file.data) throw new HttpException(400, 'Excel file missing');

      const data = ExcelParserService.parseExcel(file.data);
      return res.status(200).json({ preview: data });
    } catch (error) {
      next(error);
    }
  };

  public async uploadDocuments(req: Request, res: Response) {
    try {
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ status: false, msg: 'Unauthorized' });
      }

      const organizationId =
        session.getOrganizationId?.() || session.organizationId || '';

      const shipmentId = req.body.shipmentId;
      if (!shipmentId) {
        return res.status(400).json({ status: false, msg: 'shipmentId is required' });
      }

      const shipment = await ShipmentBooking.findById(shipmentId);
      if (!shipment) {
        return res.status(404).json({ status: false, msg: 'Shipment not found' });
      }

      const files: any = req.files;
      if (!files?.packlist && !files?.invoice) {
        return res.status(400).json({ status: false, msg: 'No files uploaded' });
      }

      const azure = new AzureBlob();

      let packlistUrl = shipment.packlistPath || '';
      let invoiceUrl = shipment.invoicePath || '';

      if (files.packlist) {
        const result = await azure.uploadFile({
          fileName: files.packlist.name,
          buffer: files.packlist.data,
          mimeType: files.packlist.mimetype,
          organizationId,
          shipmentId,
        });

        packlistUrl = result.url;
      }

      if (files.invoice) {
        const result = await azure.uploadFile({
          fileName: files.invoice.name,
          buffer: files.invoice.data,
          mimeType: files.invoice.mimetype,
          organizationId,
          shipmentId,
        });

        invoiceUrl = result.url;
      }

      await ShipmentBooking.findByIdAndUpdate(shipmentId, {
        packlistPath: packlistUrl,
        invoicePath: invoiceUrl,
      });

      return res.status(200).json({
        status: true,
        packlistUrl,
        invoiceUrl,
      });

    } catch (error: any) {
      return res.status(500).json({
        status: false,
        msg: error.message || 'Upload failed',
      });
    }
  }



  public noOfContainers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { fromName, toName } = req.query;

      if (!fromName || !toName) {
        return res.status(400).json({ message: "fromName and toName are required" });
      }

      const port = await Port.findOne(
        {
          fromName: fromName.toString().trim(),
          toName: toName.toString().trim(),
          Status: "Active"
        }
      ).lean();

      if (!port) {
        return res.status(404).json({ message: "Port route not found" });
      }

      const total = port.noOfContainers || 0;
      const used = port.usedContainers || 0;
      const available = total - used;

      return res.status(200).json({
        total,
        used,
        available
      });

    } catch (error) {
      next(error);
    }
  };



  public submit = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }

      const operationType =
        session.getOperationType?.() || session.operationType || '';

      // if (operationType !== 'Shipper') {
      //   return res.status(403).json({
      //     status: false,
      //     msg: 'Only shipper users are allowed to create bookings'
      //   });
      // }

      const name = session.getFullName?.() || session.name || '';
      const organizationName =
        session.getOrganizationName?.() || session.organizationName || '';
      const organizationId =
        session.getOrganizationId?.() || session.organizationId || '';

      let bookings: any[] = [];
      try {
        bookings = JSON.parse(req.body.bookings);
      } catch {
        return res
          .status(400)
          .json({ status: false, msg: 'bookings must be a valid JSON array' });
      }

      if (!Array.isArray(bookings) || bookings.length === 0) {
        return res
          .status(400)
          .json({ status: false, msg: 'At least one booking is required' });
      }

      const azure = new (require('../helpers/packInv').default)();
      const files: any = req.files || {};

      const created: string[] = [];

      for (let i = 0; i < bookings.length; i++) {
        const booking = bookings[i];

        const {
          fromName,
          to,
          bookingType,
          NoOfContainers,
          forwarderOrganisationName,
          NeedByDate,
          incoterms,
        } = booking;

        if (!fromName || !to || !NoOfContainers) {
          return res.status(400).json({
            status: false,
            msg: `from, to and NoOfContainers required for booking ${i}`,
          });
        }

        const fromCode = fromName.split(' ')[0];
        const toCode = to.split(' ')[0];

        const portRecord = await Port.findOne({
          fromName: { $regex: new RegExp(fromCode, 'i') },
          toName: { $regex: new RegExp(toCode, 'i') },
          bookingType: { $regex: new RegExp(`^${bookingType}$`, 'i') },
          Status: { $regex: /^Active$/i },
        });

        if (!portRecord) {
          return res
            .status(400)
            .json({ status: false, msg: `Port not found for booking ${i}` });
        }

        const updatedPort = await Port.findOneAndUpdate(
          {
            _id: portRecord._id,
            $expr: {
              $gte: [
                {
                  $subtract: [
                    '$noOfContainers',
                    { $ifNull: ['$usedContainers', 0] },
                  ],
                },
                Number(NoOfContainers),
              ],
            },
          },
          { $inc: { usedContainers: Number(NoOfContainers) } },
          { new: true }
        );

        if (!updatedPort) {
          return res.status(400).json({
            status: false,
            msg: `Not enough containers available for booking ${i}`,
          });
        }

        let selectedForwarders: string[] = [];
        if (typeof forwarderOrganisationName === 'string') {
          try {
            const parsed = JSON.parse(forwarderOrganisationName);
            selectedForwarders = Array.isArray(parsed) ? parsed : [];
          } catch {
            selectedForwarders = forwarderOrganisationName
              .split(',')
              .map((f: string) => f.trim());
          }
        } else if (Array.isArray(forwarderOrganisationName)) {
          selectedForwarders = forwarderOrganisationName;
        }

        const shipmentReference =
          await shipmentReferenceService.generate(organizationId);


        const shipmentDoc = await ShipmentBooking.create({
          fromName,
          to,
          bookingType,
          NoOfContainers,
          forwarderOrganisationName: selectedForwarders,
          status: selectedForwarders.map((org: string) => ({
            name: org,
            status: 'Pending',
            byForwarder: false,
          })),
          uploadedBy: organizationName,
          uploadedByUser: name,
          organizationId,
          NeedByDate: moment.utc(NeedByDate).toDate(),
          incoterms,
          shipmentReference,
        });

        let packlistUrl = '';
        let invoiceUrl = '';

        const packlistFile = files[`packlistFile${i}`];
        const invoiceFile = files[`invoiceFile${i}`];

        if (packlistFile) {
          const result = await azure.uploadFile({
            fileName: packlistFile.name,
            buffer: packlistFile.data,
            mimeType: packlistFile.mimetype,
            organizationId,
            shipmentId: shipmentDoc._id.toString(),
          });

          packlistUrl = result.url;
        }

        if (invoiceFile) {
          const result = await azure.uploadFile({
            fileName: invoiceFile.name,
            buffer: invoiceFile.data,
            mimeType: invoiceFile.mimetype,
            organizationId,
            shipmentId: shipmentDoc._id.toString(),
          });

          invoiceUrl = result.url;
        }

        if (packlistUrl || invoiceUrl) {
          await ShipmentBooking.findByIdAndUpdate(shipmentDoc._id, {
            packlistPath: packlistUrl,
            invoicePath: invoiceUrl,
          });
        }

        created.push(shipmentDoc._id.toString());
      }

      return res.status(201).json({
        status: true,
        msg: `${created.length} bookings created successfully`,
        bookingIds: created
      });
    } catch (error: any) {
      return res.status(error.status || 500).json({
        status: false,
        msg: error.message || 'Internal server error',
      });
    }
  };





  public getSavedIncoterms = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const incoterms = await Port.distinct('incoterms', { incoterms: { $exists: true, $ne: [] } });

      if (!incoterms || incoterms.length === 0) {
        return res.status(404).json({ message: 'No incoterms found in saved ports' });
      }

      return res.status(200).json({
        terms: incoterms.sort(),
      });
    } catch (error) {
      next(error);
    }
  };

  public getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ status: false, msg: 'Unauthorized' });
      }

      const organization = session.getOrganizationName();

      const bookings = await ShipmentBooking.find({ uploadedBy: organization }).sort({ createdAt: -1 });

      res.status(200).json(bookings);
    } catch (error: any) {
      console.error(' Error in getAll():', error);
      return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
  };

  public getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.query;
      if (!id) {
        throw new HttpException(400, 'Id is required');
      }

      const booking = await ShipmentBooking.findById(id);
      if (!booking) {
        throw new HttpException(404, 'Booking not found');
      }

      res.status(200).json(booking);
    } catch (error) {
      next(error);
    }
  };

  public getListByTradeLaneAndBookingType = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { tradeLane, bookingType, shipmentId } = req.query;

      if (!tradeLane || !bookingType || !shipmentId) {
        return res.status(400).json({ msg: 'tradeLane, bookingType, and shipmentId (Mongo _id) are required query params' });
      }

      const query = {
        tradeLane: String(tradeLane),
        bookingType: String(bookingType),
        _id: new mongoose.Types.ObjectId(String(shipmentId)),
      };

      const results = await ShipmentBooking.find(query).sort({ createdAt: -1 });

      return res.status(200).json(results);
    } catch (error) {
      console.error(' Error in getListByTradeLaneAndBookingType():', error);
      next(error);
    }
  };

  public getPacklistAndInvoiceByShipmentId = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { shipmentId } = req.query;

      if (!shipmentId) {
        return res.status(400).json({ msg: ' shipmentId is required as a query parameter.' });
      }

      if (!mongoose.Types.ObjectId.isValid(shipmentId.toString())) {
        return res.status(400).json({ msg: ' Invalid shipmentId format.' });
      }

      const result = await ShipmentBooking.findById(shipmentId.toString(), { _id: 0, packlistPath: 1, invoicePath: 1 });

      if (!result) {
        return res.status(404).json({ msg: ` No shipment found with ID: ${shipmentId}` });
      }

      return res.status(200).json({
        packlistPath: result.packlistPath,
        invoicePath: result.invoicePath,
      });
    } catch (error) {
      console.error(' Error in getPacklistAndInvoiceByShipmentId():', error);
      return res.status(500).json({ msg: '⚠️ Internal server error. Please try again later.' });
    }
  };

  public getByTradeLane = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookings = await ShipmentBooking.find({ tradeLane: req.params.tradeLane });
      res.status(200).json(bookings);
    } catch (error) {
      next(error);
    }
  };

  public getDestinations = async (req, res, next) => {
    try {
      const { fromName, bookingType } = req.query;

      const destinations = await Port.distinct('toName', {
        fromName: fromName,
        bookingType,
        Status: 'Active',
      });

      return res.json(destinations);
    } catch (e) {
      next(e);
    }
  };

  public getOrigins = async (req, res, next) => {
    try {
      const { bookingType } = req.query;

      const origins = await Port.distinct('fromName', {
        bookingType,
        Status: 'Active',
      });

      return res.json(origins);
    } catch (e) {
      next(e);
    }
  };

  public getForwardersByFromTo = async (req, res, next) => {
    try {
      const { from, to, bookingType } = req.query;

      const ports = await Port.find({
        fromName: from,
        toName: to,
        bookingType,
        Status: 'Active',
      });

      if (!ports.length) {
        return res.status(404).json({ msg: 'No forwarders found' });
      }

      const forwarders = [...new Set(ports.flatMap(p => p.forwarderOrg.map(f => f.org)))];

      return res.json(forwarders);
    } catch (e) {
      next(e);
    }
  };

  public getShipmentsByBookingType = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ status: false, msg: 'Unauthorized' });
      }

      const userType = session.userType || 'self';
      const operationType = session.getOperationType?.().toLowerCase() || '';
      const organizationId = String(session.getOrganizationId?.() || '');
      const organizationName = session.getOrganizationName?.();

      const { bookingType, status: statusFilter } = req.query;

      if (!bookingType || !['spot', 'contract'].includes(String(bookingType))) {
        return res.status(400).json({ msg: 'Invalid or missing bookingType' });
      }

      if (operationType !== 'forwarder' || !organizationName) {
        return res.status(400).json({ msg: 'Only forwarder users allowed' });
      }

      let filters: any = {
        bookingType,
        forwarderOrganisationName: {
          $elemMatch: {
            $regex: new RegExp(`^${organizationName}$`, 'i'),
          },
        },
        status: {
          $elemMatch: {
            name: { $regex: new RegExp(`^${organizationName}$`, 'i') },
            status: { $regex: /^pending$/i },
          },
        },
      };

      const shipments = await ShipmentBooking.find(filters).sort({ createdAt: -1 });

      const result = shipments.map(shipment => {
        const obj = shipment.toObject();

        const forwarderStatus = Array.isArray(obj.status) ? obj.status.find((s: any) => String(s.status).toLowerCase() === 'pending') : null;

        delete obj.forwarderSpotResponses;
        delete obj.forwarderContractResponses;
        delete obj.createdAt;

        return {
          ...obj,
          status: forwarderStatus?.status || 'Pending',
          NeedByDate: obj.NeedByDate,
          incoterms: obj.incoterms,
          totalPackages: obj.totalPackages,
          totalGrossWeight: obj.totalGrossWeight,
          totalNetWeight: obj.totalNetWeight,
          volume: obj.volume,
          noOfContainers: obj.NoOfContainers,
          uploadedByUser: obj.uploadedByUser,
        };
      });

      return res.status(200).json({ shipments: result });
    } catch (error: any) {
      return res.status(500).json({ msg: error.message || 'Internal server error' });
    }
  };

  public getshipperandorgview = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ status: false, msg: 'Unauthorized' });
      }

      const userType = session.userType || 'self';
      const organizationName = session.getOrganizationName?.();
      const organizationId = session.getOrganizationId?.();
      const { bookingType, status } = req.query;

      if (!organizationName) {
        return res.status(400).json({ msg: 'Missing organizationName in session' });
      }

      if (userType === 'organization' && !organizationId) {
        return res.status(400).json({ msg: 'Missing organizationId for organization user' });
      }

      const normalizedBookingType = String(bookingType || '').toLowerCase();
      if (!['spot', 'contract'].includes(normalizedBookingType)) {
        return res.status(400).json({ msg: 'Invalid bookingType. Must be "spot" or "contract".' });
      }

      const normalizedStatus = typeof status === 'string' && status.trim() ? status.toLowerCase() : 'pending';
      const allowedStatuses = normalizedBookingType === 'contract' ? ['pending', 'accepted'] : ['pending', 'accepted', 'rejected'];

      if (!allowedStatuses.includes(normalizedStatus)) {
        return res.status(400).json({
          msg: `Invalid status for bookingType "${normalizedBookingType}". Allowed: ${allowedStatuses.join(', ')}.`,
        });
      }

      const filter: any = {
        bookingType: normalizedBookingType,
      };

      if (normalizedStatus === 'rejected') {
        filter['status'] = {
          $elemMatch: {
            status: { $regex: `^${normalizedStatus}$`, $options: 'i' },
          },
        };
      } else {
        filter['status.status'] = { $regex: `^${normalizedStatus}$`, $options: 'i' };
      }

      if (userType === 'organization') {
        filter.organizationId = organizationId;
      } else {
        filter.uploadedBy = new RegExp(`^${organizationName}$`, 'i');
      }

      const shipments = await ShipmentBooking.find(filter).sort({ createdAt: -1 });

      if (!shipments.length) {
        return res.status(206).json({ shipments: [], msg: 'No shipments found' });
      }

      const formattedShipments: any[] = [];

      for (const shipment of shipments) {
        const obj = shipment.toObject();

        const responseKey = normalizedBookingType === 'contract' ? 'forwarderContractResponses' : 'forwarderSpotResponses';
        const rawResponses = Array.isArray(obj[responseKey]) ? [...obj[responseKey]] : [];
        const responses = rawResponses.filter((resp: any) => resp.shipmentId?.toString() === obj._id.toString());

        const relevantStatuses = obj.status.filter((s: any) => {
          const sStatus = (s.status || '').toLowerCase();
          return sStatus === normalizedStatus;
        });

        const matchedForwarders = relevantStatuses.map((s: any) => s.name);
        const totalForwarders = obj.forwarderOrg?.length || 0;

        const formatted: any = {
          _id: obj._id,
          from: obj.fromName,
          to: obj.to,
          forwarders: matchedForwarders,
          forwarderCount: `${matchedForwarders.length}/${totalForwarders}`,
          uploadedBy: obj.uploadedBy,
          uploadedByUser: obj.uploadedByUser,
          packlistPath: obj.packlistPath,
          invoicePath: obj.invoicePath,
          NeedByDate: obj.NeedByDate,
          incoterms: obj.incoterms,
          totalPackages: obj.totalPackages,
          totalGrossWeight: obj.totalGrossWeight,
          totalNetWeight: obj.totalNetWeight,
          volume: obj.volume,
          noOfContainers: obj.NoOfContainers,
        };

        if (normalizedStatus === 'accepted') {
          formatted[responseKey] = responseKey === 'forwarderContractResponses' ? responses[0] || null : responses;
        }

        formattedShipments.push(formatted);
      }

      return res.status(200).json({ shipments: formattedShipments });
    } catch (error: any) {
      console.error('Error in getshipperandorgview():', error);
      return res.status(500).json({ msg: error.message || 'Internal server error' });
    }
  };

  public getforwarderrejected = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ status: false, msg: 'Unauthorized' });
      }

      const uploadedByOrg = session.getOrganizationName();

      const bookings = await ShipmentBooking.find({
        uploadedBy: uploadedByOrg,
        status: {
          $elemMatch: {
            status: 'Rejected',
            byForwarder: true,
          },
        },
      }).lean();

      const filteredBookings = bookings.map((booking: any) => {
        const rejectedStatusEntries = booking.status.filter((entry: any) => entry.status === 'Rejected' && entry.byForwarder === true);

        const rejectedForwarders = rejectedStatusEntries.map((entry: any) => entry.name);

        return {
          _id: booking._id,
          fromName: booking.fromName,
          to: booking.to,
          bookingType: booking.bookingType,
          status: rejectedStatusEntries,
          forwarders: rejectedForwarders,
          packlistPath: booking.packlistPath,
          invoicePath: booking.invoicePath,
          NeedByDate: booking.NeedByDate,
          noOfContainers: booking.NoOfContainers,
        };
      });

      return res.status(200).json({ bookings: filteredBookings });
    } catch (error) {
      console.error('Error fetching rejected forwarder bookings:', error);
      return res.status(500).json({ msg: 'Internal server error' });
    }
  };

  // public formSubmit = async (req: Request, res: Response, next: NextFunction) => {
  //   try {
  //     const session = this.securityContext.session(req);
  //     if (!session) {
  //       return res.status(401).json({ status: false, msg: 'Unauthorized' });
  //     }

  //     const filledByName = session.getFullName() || session.getUsername() || session.getGivenName() || session.getFamilyName() || '';

  //     const operationType = session.getOperationType?.().toLowerCase() || '';

  //     const { shipmentId, containerNumber, billOfLadingNumber, carrier } = req.body;

  //     if (!shipmentId || !containerNumber || !billOfLadingNumber || !carrier) {
  //       return res.status(400).json({ status: false, msg: 'All fields are required' });
  //     }

  //     const shipment = await ShipmentBooking.findById(shipmentId);
  //     if (!shipment) {
  //       return res.status(404).json({ status: false, msg: 'Shipment not found' });
  //     }

  //     const detailEntry = await ShipmentContainerDetails.create({
  //       shipmentId,
  //       containerNumber,
  //       billOfLadingNumber,
  //       carrier,
  //       filledByName,
  //       operationType,
  //     });

  //     shipment.containerDetails = shipment.containerDetails;
  //     shipment.containerDetails.push({
  //       containerNumber,
  //       billOfLadingNumber,
  //       carrier,
  //       filledByName,
  //       operationType,
  //     });

  //     await shipment.save();

  //     return res.status(201).json({
  //       status: true,
  //       msg: 'Container details added successfully'
  //     });
  //   } catch (err) {
  //     console.error('Error adding container details:', err);
  //     return res.status(500).json({ status: false, msg: 'Internal server error' });
  //   }
  // };
}

export default ShipmentBookingController;
