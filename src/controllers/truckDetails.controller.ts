
import { NextFunction, Request, Response } from 'express';
import TruckDetails from '../models/wareHouseModel/trucksdetailsModel';
import WareHouse from '../models/wareHouseModel/wareHouseRequestModel';
import { SecurityContext } from '../security/SecurityContext';
import ShipmentBooking from '../models/shipmentModel/ShipmentBooking';
import { encrypt } from '../utils/encryption';


class truckDetailsController {
  constructor() { }
  private securityContext = new SecurityContext();


public inwardTruck = async (req: Request, res: Response) => {
  try {
    const {
      truckPlateNumber,
      driverName,
      driverContactNumber,
      truckDriverLicenseNumber,
      wareHouseBookingReferenceNumber,
    } = req.body;

    if (!truckPlateNumber || !truckDriverLicenseNumber || !wareHouseBookingReferenceNumber) {
      return res.status(400).json({
        status: false,
        msg: 'Required fields missing',
      });
    }

    const exists = await TruckDetails.findOne({
      truckPlateNumber,
      wareHouseBookingReferenceNumber,
      inwardStatus: true,
      outwardStatus: { $ne: true },
    });

    if (exists) {
      return res.status(409).json({
        status: false,
        msg: 'Truck already inwarded for this warehouse booking',
      });
    }

    const warehouse = await WareHouse.findOne({
      wareHouseBookingReferenceNumber,
    });

    if (!warehouse) {
      return res.status(404).json({
        status: false,
        msg: 'Warehouse booking not found',
      });
    }

    const encryptedLicense = await encrypt(truckDriverLicenseNumber);

    const truck = await TruckDetails.create({
      truckPlateNumber,
      driverName,
      driverContactNumber,
      truckDriverLicenseNumber: encryptedLicense,
      wareHouseBookingReferenceNumber,

      shipperName: warehouse.requestedByUser || '',
      shipperOrganizationId: warehouse.requestedBy || '',
      wareHouseName: warehouse.wareHouseName || '',

      inwardStatus: true,
      inwardAt: new Date(),
      outwardStatus: false,
      isDelivered: false,
    });

    return res.status(201).json({
      msg: 'Truck inward Updated successfully',
    });

  } catch (err: any) {
    console.error('Inward Truck Error:', err);
    return res.status(500).json({
      status: false,
      msg: err.message,
    });
  }
};

 public outwardTruck = async (req: Request, res: Response) => {
  try {
    const { truckPlateNumber, wareHouseBookingReferenceNumber, gateOutTime } = req.body;

    if (!truckPlateNumber || !wareHouseBookingReferenceNumber || !gateOutTime) {
      return res.status(400).json({
        status: false,
        msg: 'enter required fields',
      });
    }

    const truck = await TruckDetails.findOne({
      truckPlateNumber,
      wareHouseBookingReferenceNumber,
      inwardStatus: true,
      outwardStatus: { $ne: true },
    });

    if (!truck) {
      return res.status(404).json({
        status: false,
        msg: 'Inward entry not found or already outwarded',
      });
    }

    truck.outwardStatus = true;
    truck.gateOutTime = new Date(gateOutTime);
    truck.outwardAt = new Date();
    truck.isDelivered = true;

    await truck.save();

    return res.status(200).json({
      msg: 'Truck outward updated successfully',
    });
  } catch (err: any) {
    return res.status(500).json({
      status: false,
      msg: err.message,
    });
  }
};


  public getInwardTrucks = async (req: Request, res: Response) => {
    try {
      const { fromDate, toDate } = req.query;

      const filter: any = {
        inwardStatus: true,
      };

      if (fromDate || toDate) {
        filter.inwardAt = {};

        if (fromDate) {

          filter.inwardAt.$gte = new Date(`${fromDate}T00:00:00.000Z`);
        }

        if (toDate) {

          filter.inwardAt.$lte = new Date(`${toDate}T23:59:59.999Z`);
        }
      }
      const trucks = await TruckDetails.find({
        inwardStatus: true
      }).sort({
        inwardAt: -1,
      });

      return res.status(200).json(
        trucks,
      );
    } catch (err: any) {
      return res.status(500).json({
        status: false,
        msg: err.message,
      });
    }
  };

  public getOutwardTrucks = async (req: Request, res: Response) => {
    try {
      const { fromDate, toDate } = req.query;

      const filter: any = {
        outwardStatus: true,
      };

      if (fromDate || toDate) {
        filter.outwardAt = {};

        if (fromDate) {
          filter.outwardAt.$gte = new Date(`${fromDate}T00:00:00.000Z`);
        }

        if (toDate) {
          filter.outwardAt.$lte = new Date(`${toDate}T23:59:59.999Z`);
        }
      }

      const trucks = await TruckDetails.find(filter)
        .sort({ outwardAt: -1 });

      return res.status(200).json(
        trucks,
      );
    } catch (err: any) {
      return res.status(500).json({
        status: false,
        msg: err.message,
      });
    }
  };


  public getOutForDeliveryShipments = async (
    req: Request,
    res: Response
  ) => {
    try {
      const { fromDate, toDate } = req.query;

      const filter: any = {
        outwardStatus: true,
      };

      if (fromDate || toDate) {
        filter.outwardAt = {};

        if (fromDate) {
          filter.outwardAt.$gte = new Date(`${fromDate}T00:00:00.000Z`);
        }

        if (toDate) {
          filter.outwardAt.$lte = new Date(`${toDate}T23:59:59.999Z`);
        }
      }
      const now = new Date();

      const shipments = await TruckDetails.find({
        isDelivered: true,
        outwardStatus: true,
        gateOutTime: { $lt: now }
      }).sort({ gateOutTime: -1 });

      return res.status(200).json(
        shipments,
      );
    } catch (err: any) {
      return res.status(500).json({
        status: false,
        msg: err.message
      });
    }
  };

  public getShipperSpaceUtilization = async (
  req: Request,
  res: Response
) => {
  try {
    const session = this.securityContext.session(req);
    if (!session) {
      return res.status(401).json({ status: false, msg: 'Unauthorized' });
    }

    if (session.getOperationType() !== 'Shipper') {
      return res.status(403).json({
        status: false,
        msg: 'Access denied',
      });
    }

    const shipperName = session.getFullName();

    const data = await WareHouse.aggregate([
      {
        $match: {
          approvedBy: new RegExp(`^${shipperName}$`, 'i'),
        },
      },
      {
        $project: {
          _id: 0,
          lines: {
            $map: {
              input: '$lines',
              as: 'line',
              in: {
                wareHouseName: '$$line.wareHouseName',
                wareHouseId: '$$line.wareHouseId',
                commodityType: '$$line.commodityType',
                numberOfPackages: '$$line.numberOfPackages',
                itemName: '$$line.itemName',
                itemDescription: '$$line.itemDescription',
                batchNumber: '$$line.batchNumber',
                lotNumber: '$$line.lotNumber',
                serialNumber: '$$line.serialNumber',
                packageType: '$$line.packageType',
                packageWeight: '$$line.packageWeight',
                length: '$$line.length',
                width: '$$line.width',
                height: '$$line.height',
                specialInstructions: '$$line.specialInstructions',
                hzgoods: '$$line.hzgoods',
              },
            },
          },
        },
      },
      {
        $unwind: '$lines',
      },
      {
        $replaceRoot: { newRoot: '$lines' },
      },
    ]);

    return res.status(200).json({
      data,
    });
  } catch (error: any) {
    console.error('Space Utilization Error:', error);
    return res.status(500).json({
      status: false,
      msg: error.message,
    });
  }
};


public getWarehouseSpaceUtilization = async (
  req: Request,
  res: Response
) => {
  try {
    const session = this.securityContext.session(req);
    if (!session) {
      return res.status(401).json({ status: false, msg: 'Unauthorized' });
    }

    if (session.getOperationType() !== 'wareHouse') {
      return res.status(403).json({
        status: false,
        msg: 'Access denied',
      });
    }

    const { wareHouseBookingReferenceNumber } = req.query;

    const organizationName = session.getOrganizationName();
    const organizationId = session.getOrganizationId();

    const matchStage: any = {
      $or: [
        { 'lines.wareHouseName': new RegExp(`^${organizationName}$`, 'i') },
        { 'lines.wareHouseId': organizationId },
      ],
    };

    if (wareHouseBookingReferenceNumber) {
      matchStage.wareHouseBookingReferenceNumber = wareHouseBookingReferenceNumber;
    }

    const data = await WareHouse.aggregate([
      {
        $match: matchStage,
      },
      {
        $project: {
          _id: 0,
          wareHouseBookingReferenceNumber: 1,
          lines: {
            $map: {
              input: '$lines',
              as: 'line',
              in: {
                wareHouseName: '$$line.wareHouseName',
                wareHouseId: '$$line.wareHouseId',
                commodityType: '$$line.commodityType',
                numberOfPackages: '$$line.numberOfPackages',
                itemName: '$$line.itemName',
                itemDescription: '$$line.itemDescription',
                batchNumber: '$$line.batchNumber',
                lotNumber: '$$line.lotNumber',
                serialNumber: '$$line.serialNumber',
                packageType: '$$line.packageType',
                packageWeight: '$$line.packageWeight',
                length: '$$line.length',
                width: '$$line.width',
                height: '$$line.height',
                specialInstructions: '$$line.specialInstructions',
                hzgoods: '$$line.hzgoods',
              },
            },
          },
        },
      },
      { $unwind: '$lines' },
      { $replaceRoot: { newRoot: '$lines' } },
    ]);

    return res.status(200).json(
      data,
    );

  } catch (error: any) {
    console.error('Warehouse Space Utilization Error:', error);
    return res.status(500).json({
      status: false,
      msg: error.message,
    });
  }
};






}

export default truckDetailsController;
