import { NextFunction, Request, Response } from 'express';
import ShipmentBooking from '../../models/shipmentModel/ShipmentBooking';
import InternalShipmentRaw from '../../models/PSABDP/internalShipmentRaw.model';
import shipmentReferenceService from '../../helpers/shipmentReferance';
import psaShipmentModel from '../../models/PSABDP/psaShipment.model';

class InternalShipmentController {
  constructor() { }

  private mapWarehouse = (consigneeName: string): string => {
    const consignee = String(consigneeName || '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

    const mappings = [
      {
        consigneeKeywords: ['ford espana s.l.', 'almusafes'],
        warehouse: 'Transfesa',
      },
      {
        consigneeKeywords: ['maxion inci spain', 'seat s.a', 'vw navarra'],
        warehouse: 'Enlog(Zaragoza)',
      },
      {
        consigneeKeywords: ['vw emden', 'emder radysysteme'],
        warehouse: 'DHL Hamburg',
      },
      {
        consigneeKeywords: ['vw wolfsburg'],
        warehouse: 'DHL Hamburg',
      },
      {
        consigneeKeywords: ['vw osnabrück', 'eurofit hannover'],
        warehouse: 'DHL Hamburg',
      },
      {
        consigneeKeywords: ['vw sachsen', 'eurofit zwickau'],
        warehouse: 'DHL Hamburg',
      },
      {
        consigneeKeywords: ['mercedes grossbeeren'],
        warehouse: 'DHL Hamburg',
      },
    ];

    const matched = mappings.find(item =>
      item.consigneeKeywords.some(keyword =>
        consignee.includes(keyword.toLowerCase()),
      ),
    );

    return matched?.warehouse || '';
  };

  public createInternalShipment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const item = req.body?.abap?.values?.OUTPUT?.item;

      if (!item) {
        return res.status(400).json({
          status: false,
          msg: 'Invalid JSON structure. Expected abap.values.OUTPUT.item',
        });
      }

      if (!item.SHIPPER) {
        return res.status(400).json({
          status: false,
          msg: 'SHIPPER is required',
        });
      }

      if (!item.SHIPPING_COMPANY) {
        return res.status(400).json({
          status: false,
          msg: 'SHIPPING_COMPANY is required',
        });
      }

      if (!item.CONSIGNEE) {
        return res.status(400).json({
          status: false,
          msg: 'CONSIGNEE is required',
        });
      }

      if (!item.INCOTERM) {
        return res.status(400).json({
          status: false,
          msg: 'INCOTERM is required',
        });
      }

      const itemDetails = Array.isArray(item?.ITEM_DET?.item)
        ? item.ITEM_DET.item
        : item?.ITEM_DET?.item
          ? [item.ITEM_DET.item]
          : [];

      const incoterms = String(item.INCOTERM || '').trim();

      const savedRaw = await InternalShipmentRaw.create({
        TITLE: item.TITLE,
        INVOICE_NO: item.INVOICE_NO,
        SHIPMENT_DATE: item.SHIPMENT_DATE,
        SHIPPING_MODE: item.SHIPPING_MODE,
        SHIPPING_COMPANY: item.SHIPPING_COMPANY,
        TRUCK_PLATE_NO: item.TRUCK_PLATE_NO,
        FLIGHT_NO: item.FLIGHT_NO,
        VESSEL_NAME: item.VESSEL_NAME,
        PORT_OF_LOADING: item.PORT_OF_LOADING,
        PORT_OF_DISCHARGE: item.PORT_OF_DISCHARGE,
        PROMISED_ARR_DATE: item.PROMISED_ARR_DATE,
        SHIPPER: item.SHIPPER,
        CONSIGNEE: item.CONSIGNEE,
        PLACE_OF_DELIVERY: item.PLACE_OF_DELIVERY,
        CUSTOMS_ATR: item.CUSTOMS_ATR,

        ITEM_DET: itemDetails,

        TOTAL_QTY_PC: item.TOTAL_QTY_PC,
        TOTAL_NET_KG: item.TOTAL_NET_KG,
        TOTAL_GROS_KG: item.TOTAL_GROS_KG,
        TOTAL_PALLET: item.TOTAL_PALLET,
        HS_CODE: item.HS_CODE,
        INCOTERM: incoterms,

        TOTAL_BASE_PALLET: item.TOTAL_BASE_PALLET,
        TOTAL_TOP_FRAME: item.TOTAL_TOP_FRAME,
        TOTAL_PLASTIC_SEPERATORS: item.TOTAL_PLASTIC_SEPERATORS,
        TOTAL_W_BASE_PALLETS: item.TOTAL_W_BASE_PALLETS,
        TOTAL_W_TOP_FRAMES: item.TOTAL_W_TOP_FRAMES,
        TOTAL_W_PLASTIC_SEPERATORS: item.TOTAL_W_PLASTIC_SEPERATORS,
        TOTAL_W_RETURNABLE: item.TOTAL_W_RETURNABLE,
        TOTAL_W_GROSS: item.TOTAL_W_GROSS,

        VATID: item.VATID,
        FOOTER_PALLET_DIMENSION: item.FOOTER_PALLET_DIMENSION,
        EXPORT_NUMBER: item.EXPORT_NUMBER,
        CUSTOMS_POINT: item.CUSTOMS_POINT,

        CONTACT_NAME: item.CONTACT_NAME,
        CONTACT_PHONE: item.CONTACT_PHONE,
        CONTACT_EMAIL: item.CONTACT_EMAIL,
        CONTACT_PERSON: item.CONTACT_PERSON,

        HOL_WEB_ADRESS: item.HOL_WEB_ADRESS,
        HOL_ADRESS: item.HOL_ADRESS,

        sourceClient: 'MAXION',
        rawData: req.body,
      });

      const wareHouse = this.mapWarehouse(savedRaw.CONSIGNEE);

      const organizationId = 'Maxion';

      const shipmentReference = await shipmentReferenceService.generate(
        organizationId,
      );

      const forwarderContractResponses = itemDetails.map((det: any) => ({
        carrierName: '',
        carrierBookingNumber: '',
        vesselName: '',
        gateOutDate: null,
        vgmCutOffDate: null,
        containerNumber: String(det.CONTAINER_NO || '').trim(),
        mblNumber: '',
        mblPresent: false,
      }));

      const shipment = await ShipmentBooking.create({
        fromName: savedRaw.PORT_OF_LOADING || savedRaw.SHIPPER,

        to:
          savedRaw.PORT_OF_DISCHARGE ||
          savedRaw.PLACE_OF_DELIVERY ||
          savedRaw.CONSIGNEE,

        shipper: savedRaw.SHIPPER,

        bookingType: 'contract',

        status: [
          {
            name: savedRaw.SHIPPING_COMPANY,
            status: 'Pending',
            byForwarder: false,
          },
        ],

        forwarderOrg: [savedRaw.SHIPPING_COMPANY],

        uploadedByUser: savedRaw.SHIPPER,

        organizationId,

        forwarderOrganisationName: [savedRaw.SHIPPING_COMPANY],

        forwarderAccepted: false,

        incoterms,

        invoiceNumber: savedRaw.INVOICE_NO,

        NoOfContainers: forwarderContractResponses.length || 1,

        uploadedBy: organizationId,

        NeedByDate: null,

        totalPackages: savedRaw.TOTAL_QTY_PC
          ? Number(savedRaw.TOTAL_QTY_PC)
          : null,

        totalGrossWeight: savedRaw.TOTAL_GROS_KG
          ? Number(
            String(savedRaw.TOTAL_GROS_KG)
              .replace(/\./g, '')
              .replace(',', '.'),
          )
          : null,

        totalNetWeight: savedRaw.TOTAL_NET_KG
          ? Number(
            String(savedRaw.TOTAL_NET_KG)
              .replace(/\./g, '')
              .replace(',', '.'),
          )
          : null,

        volume: null,

        consignee: savedRaw.CONSIGNEE,

        wareHouse,

        shipmentReference,

        forwarderContractResponses,

        forwarderSpotResponses: [],
      });

      await ShipmentBooking.updateOne(
        { _id: shipment._id },
        {
          $set: {
            'forwarderContractResponses.$[].shipmentId': shipment._id,
          },
        },
      );

      return res.status(201).json({
        status: true,
        msg: 'Internal shipment created successfully',
        shipmentId: shipment._id,
      });
    } catch (error: any) {
      console.error('Create Internal Shipment Error:', error);

      return res.status(error.status || 500).json({
        status: false,
        msg: error.message || 'Internal server error',
      });
    }
  };

  public getPsaShipments = async (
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

      if (client.clientId !== 'PSABDP') {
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
        forwarderOrganisationName: { $in: [client.clientId] },
        status: {
          $elemMatch: {
            name: client.clientId,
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
          shippingMode: 'Maritime Transport',
          shipperName: shipment.shipper || shipment.uploadedBy || '',
          originPort: shipment.fromName || '',
          containerNumber: contractResponse.containerNumber || '',
          forwarderName:
            contractResponse.carrierName ||
            shipment.forwarderOrganisationName?.[0] ||
            '',
          consigneeName: shipment.consignee || '',
          incoterms: shipment.incoterms || '',
          warehouseName: shipment.wareHouse || '',
        };
      });

      return res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };


  public updatePsaShipmentContract = async (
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

      if (client.clientId !== 'PSABDP') {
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
          carrierBookingNumber || existingContract?.carrierBookingNumber || '',
        vesselName: vesselName || existingContract?.vesselName || '',
        gateOutDate: gateOutDate
          ? new Date(gateOutDate)
          : existingContract?.gateOutDate || null,
        vgmCutOffDate: vgmCutOffDate
          ? new Date(vgmCutOffDate)
          : existingContract?.vgmCutOffDate || null,
        containerNumber: existingContract?.containerNumber || '',
        mblNumber: isMblPresent ? mblNumber : existingContract?.mblNumber || '',
        mblPresent: isMblPresent || existingContract?.mblPresent || false,
        shipmentId: shipment._id,
      };

      if (shipment.forwarderContractResponses?.length) {
        shipment.forwarderContractResponses[0].set(contractPayload);
      } else {
        shipment.forwarderContractResponses.push(contractPayload as any);
      }

      const finalMblPresent = contractPayload.mblPresent === true;

      shipment.forwarderAccepted = finalMblPresent;

      shipment.status.forEach((item: any) => {
        if (item.name === client.clientId) {
          item.status = finalMblPresent ? 'Accepted' : 'Pending';
          item.byForwarder = finalMblPresent;
        }
      });

      await shipment.save();

      await psaShipmentModel.findOneAndUpdate(
        {
          shipmentId: shipment._id,
          clientId: client.clientId,
        },
        {
          shipmentId: shipment._id,
          clientId: client.clientId,

          carrierName: contractPayload.carrierName,
          carrierBookingNumber: contractPayload.carrierBookingNumber,
          vesselName: contractPayload.vesselName,
          gateOutDate: contractPayload.gateOutDate,
          vgmCutOffDate: contractPayload.vgmCutOffDate,
          containerNumber: contractPayload.containerNumber,
          mblNumber: contractPayload.mblNumber,
          mblPresent: contractPayload.mblPresent,

          shipperName: shipment.shipper || shipment.uploadedBy || '',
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
        message: finalMblPresent
          ? 'PSA shipment confirmation details updated successfully'
          : 'PSA shipment details updated. MBL number is pending',
      });
    } catch (error) {
      next(error);
    }
  };

}

export default InternalShipmentController;