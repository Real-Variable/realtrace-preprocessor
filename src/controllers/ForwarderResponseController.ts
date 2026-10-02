import { Request, Response, NextFunction } from 'express';
import * as XLSX from 'xlsx';
import path from 'path';
import SpotQuotationResponse from '../models/forwarderModel/SpotQuotationResponse';
import shipmentBooking from '../models/shipmentModel/ShipmentBooking';
import { UploadedFile } from 'express-fileupload';
import { getSession } from '../security/SecurityContext';
import { v4 as uuidv4 } from 'uuid';
import ShipmentBooking from '../models/shipmentModel/ShipmentBooking';
import { remove } from 'winston';
import { triggerCargoes } from '../utils/cargoClient';
import { autoCreateAndTrigger } from '../services/cargoAutomation.service';

export class ForwarderResponseController {

  public uploadQuotationExcel = async (req: Request, res: Response) => {
    try {
      const { shipmentId, carrier, containerNumber, mblNumber } = req.body;

      if (!shipmentId) return res.status(400).json({ msg: 'Shipment ID is missing' });
      if (!carrier || !containerNumber || !mblNumber)
        return res.status(400).json({ msg: 'carrier, containerNumber and mblNumber are required' });
      if (!req.files?.quotationFile)
        return res.status(400).json({ msg: 'Excel file missing' });

      const session = getSession(req);
      const userOrgId = session?.getOrganizationId?.();
      const userOrgName = session?.getOrganizationName?.();

      if (!userOrgId || !userOrgName)
        return res.status(401).json({ msg: 'Unauthorized' });

      const shipment = await shipmentBooking.findById(shipmentId);
      if (!shipment) return res.status(404).json({ msg: 'Shipment not found' });

      shipment.forwarderOrganizationId = userOrgId;
      shipment.forwarderOrganisationName = [userOrgName];

      const file = req.files.quotationFile as UploadedFile;
      const uploadPath = path.join(__dirname, '..', '..', 'uploads', `${Date.now()}_${file.name}`);
      await file.mv(uploadPath);

      // ✅ IMPORTANT → cellDates prevents Excel weird date behavior
      const workbook = XLSX.readFile(uploadPath, { cellDates: true });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });


      const normalize = (o: any) => {
        const r: any = {};
        Object.keys(o).forEach(k => {
          r[k.replace(/\s+/g, ' ').trim().toLowerCase()] = o[k];
        });
        return r;
      };

      const lastDoc = await SpotQuotationResponse
        .findOne()
        .sort({ createdAt: -1 })
        .lean();

      let lastNumber = lastDoc?.bookingId
        ? parseInt(lastDoc.bookingId.slice(2)) || 0
        : 0;

      const spotDocs: any[] = [];

      for (const raw of rows) {
        const row = normalize(raw);

        const forwarderName = String(row['forwarder name'] || '').toUpperCase();

        if (!forwarderName) continue;

        lastNumber += 1;

        spotDocs.push({
          shipmentId,
          generatedId: uuidv4(),
          bookingId: `${forwarderName.slice(0, 2)}${String(lastNumber).padStart(3, '0')}`,
          forwarderName,
          incoterms: row['incoterms'] || '',
          quotationAmount: Number(row['amount'] || 0),
          currency: row['currency'] || 'USD',
          transitTimeDays: Number(row['transit time (days)'] || row['transit time'] || 0),
          carrier,
          containerNumber,
          mblNumber,
          status: 'pending',


          validUntil: row['valid until (dd mon yyyy)']
            ? new Date(row['valid until (dd mon yyyy)'])
            : null,

          remarks: row['remarks/conditions'] || row['remarks'] || '',
          contactEmail: row['contact email'] || '',
          contactPerson: row['contact person'] || '',

          forwarderOrganisationName: [userOrgName],
        });
      }


      const grouped: any = {};

      spotDocs.forEach(d => {
        grouped[d.incoterms] ??= [];
        grouped[d.incoterms].push(d);
      });

      const finalDocs: any[] = [];

      Object.keys(grouped).forEach(k => {
        grouped[k]
          .sort((a: any, b: any) => a.quotationAmount - b.quotationAmount)
          .forEach((d: any, i: number) => {
            d.rank = i + 1;
            finalDocs.push(d);
          });
      });

      const inserted = await SpotQuotationResponse.insertMany(finalDocs);

      shipment.forwarderSpotResponses.push(...inserted);
      await shipment.save();

      return res.status(201).json({
        msg: 'Quotation uploaded successfully',
        insertedCount: inserted.length
      });

    } catch (err: any) {
      return res.status(500).json({ msg: err.message });
    }
  };







  public acceptQuotation = async (req: Request, res: Response) => {
  try {
    const { shipmentId, generatedId } = req.query;

    if (!shipmentId || !generatedId) {
      return res.status(400).json({ msg: 'Both shipmentId and generatedId are required in query.' });
    }

    const shipmentIdStr = shipmentId.toString();
    const generatedIdStr = generatedId.toString();

    const selectedQuotation = await SpotQuotationResponse.findOne({
      shipmentId: shipmentIdStr,
      generatedId: generatedIdStr,
    });

    if (!selectedQuotation) {
      return res.status(404).json({ msg: 'Quotation not found for the provided shipmentId and generatedId.' });
    }

    const currentStatus = selectedQuotation.status?.toLowerCase();
    if (currentStatus === 'accepted') return res.status(400).json({ msg: 'Quotation is already accepted.' });
    if (currentStatus === 'rejected') return res.status(400).json({ msg: 'Rejected quotation cannot be accepted.' });

    selectedQuotation.status = 'Accepted';
    await selectedQuotation.save();

    await SpotQuotationResponse.updateMany(
      {
        shipmentId: shipmentIdStr,
        generatedId: { $ne: generatedIdStr },
        status: { $regex: /^pending$/i },
      },
      { $set: { status: 'Rejected' } },
    );

    const booking = await shipmentBooking.findById(shipmentIdStr);

    if (booking) {
      if (Array.isArray(booking.forwarderSpotResponses)) {
        booking.forwarderSpotResponses.forEach((resp: any) => {
          if (resp.generatedId === generatedIdStr) resp.status = 'Accepted';
          else if (resp.status?.toLowerCase() === 'pending') resp.status = 'Rejected';
        });
      }

      if (Array.isArray(booking.status)) {
        booking.status.forEach((s: any) => {
          if (s.name === selectedQuotation.forwarderName) s.status = 'Accepted';
          else if (s.status?.toLowerCase() === 'pending') s.status = 'Rejected';
        });
      }

      booking.forwarderAccepted = true;
      await booking.save();

     autoCreateAndTrigger(booking);

    }

    return res.status(200).json({
      msg: 'Quotation accepted and other pending quotations rejected successfully.',
    });

  } catch (err) {
    console.error('❌ acceptQuotation error:', err);
    return res.status(500).json({ msg: 'Internal server error.' });
  }
};


  // Get Accepted & Rejected Quotations
  public getAcceptedAndRejectedQuotations = async (req: Request, res: Response) => {
    try {
      const { bookingType, status } = req.query;

      if (!bookingType || bookingType.toString().toLowerCase() !== 'spot') {
        return res.status(400).json({ msg: 'Booking type must be "spot".' });
      }

      const session = getSession(req);
      const userOrgName = session?.getOrganizationName?.();

      if (!userOrgName) {
        return res.status(401).json({
          msg: 'Unauthorized: organizationName missing in token.',
        });
      }


      let statusCap: string | undefined;

      if (status) {
        const s = status.toString().toLowerCase();

        if (s === 'accepted') statusCap = 'Accepted';
        else if (s === 'rejected') statusCap = 'Rejected';
        else {
          return res.status(400).json({
            msg: 'Status must be "accepted" or "rejected".',
          });
        }
      }


      const query: any = {
        forwarderOrganisationName: { $in: [userOrgName] },
      };

      if (statusCap) query.status = statusCap;


      const quotations = await SpotQuotationResponse.find(query)
        .populate({
          path: 'shipmentId',
          select:
            'uploadedBy NeedByDate fromName to packlistPath invoicePath incoterms totalPackages totalGrossWeight totalNetWeight volume',
        })
        .lean();


      const enrichedQuotations = quotations.map((quote: any) => ({
        ...quote,
        shipmentDetails: quote.shipmentId || null,
      }));

      return res.status(200).json({
        shipments: enrichedQuotations,
      });
    } catch (err) {
      console.error('getAcceptedAndRejectedQuotations error:', err);

      return res.status(500).json({
        msg: 'Internal server error',
      });
    }
  };
}

export default new ForwarderResponseController();
