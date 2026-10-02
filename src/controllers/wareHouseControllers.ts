import { Request, Response, NextFunction } from 'express';
import WareHouseRequestModel from '../models/wareHouseModel/wareHouseRequestModel';
import { SecurityContext } from '../security/SecurityContext';
import mongoose from 'mongoose';

class WareHouseController {
  public securityContext = new SecurityContext();

  constructor() { }


  public pendingWareHouseRequests = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const session = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ success: false, msg: 'Unauthorized' });
      }

      // const { checkInDate, checkOutDate } = req.query;
      const operationType = session.getOperationType();
      const organizationName = session.getOrganizationName();
      const organizationId = session.getOrganizationId?.() || '';
      const fullName = session.getFullName();
      const username = session.getUsername?.();

      const match: any = {
        requestStatus: 'Pending',
      };

      if (operationType === 'wareHouse') {
        match.wareHouseName = organizationName;
      } else {
        match.$or = [
          { requestedBy: fullName },
          { requestedByUser: organizationId },
        ];
      }

      // if (checkInDate && checkOutDate) {
      //   const from = new Date(checkInDate as string);
      //   const to = new Date(checkOutDate as string);

      //   match.$and = [
      //     {
      //       $or: [
      //         { checkInDate: null },
      //         { checkInDate: { $lte: to } }
      //       ]
      //     },
      //     {
      //       $or: [
      //         { checkOutDate: null },
      //         { checkOutDate: { $gte: from } }
      //       ]
      //     }
      //   ];
      // }

      const pendingRequests = await WareHouseRequestModel.aggregate([
        { $match: match },
        {
          $lookup: {
            from: 'contractresponses',
            localField: 'shipmentId',
            foreignField: 'shipmentId',
            as: 'contract',
          },
        },
        {
          $addFields: {
            containerNumber: { $arrayElemAt: ['$contract.containerNumber', 0] },
            mblNumber: { $arrayElemAt: ['$contract.mblNumber', 0] },
          },
        },
        { $project: { contract: 0 } },
        { $sort: { createdAt: -1 } },
      ]);

      return res.status(200).json({ success: true, data: pendingRequests });
    } catch (error: any) {
      return res.status(error?.status || 500).json({
        success: false,
        msg: error?.message || 'Internal Server Error'
      });
    }
  };

  public updateWareHouseRequestStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const session = this.securityContext.session(req);
      if (!session) {
        return res.status(401).json({ success: false, msg: 'Unauthorized' });
      }

      const requestId = req.params.id;
      const { status } = req.body;

      if (!requestId || !status) {
        return res.status(400).json({
          success: false,
          msg: 'requestId and status are required',
        });
      }

      if (!['Confirmed'].includes(status)) {
        return res.status(400).json({
          success: false,
          msg: 'Invalid status',
        });
      }

      if (!mongoose.Types.ObjectId.isValid(requestId)) {
        return res.status(400).json({
          success: false,
          msg: 'Invalid requestId',
        });
      }

      const existingRequest = await WareHouseRequestModel.findById(requestId);

      if (!existingRequest) {
        return res.status(404).json({
          success: false,
          msg: 'Request not found',
        });
      }

      const fullName =
        session.getFullName() || session.getUsername();

      const organizationName = session.getOrganizationName();

      const updatePayload: any = {
        requestStatus: status,
        updatedAt: new Date(),
      };

      if (status === 'Confirmed') {
        updatePayload.approvedBy = fullName;
        updatePayload.approvedByOrganization = organizationName;
      }

      const updated = await WareHouseRequestModel.findByIdAndUpdate(
        requestId,
        updatePayload,
        { new: true }
      );

      return res.status(200).json({
        success: true,
        msg: `Request ${status.toLowerCase()} successfully`,
        data: updated,
      });

    } catch (error) {
      next(error);
    }
  };

  public ConfirmedWareHouseRequests = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = this.securityContext.session(req);
    if (!session) {
      return res.status(401).json({ success: false, msg: 'Unauthorized' });
    }

    const operationType = session.getOperationType();
    const organizationName = session.getOrganizationName();
    const fullName =
      session.getFullName() || session.getUsername();
    const organizationId = session.getOrganizationId();

    const filter: any = {
      requestStatus: 'Confirmed',
    };

    if (operationType === 'wareHouse') {
      filter.wareHouseName = organizationName;
    } else {
      filter.$or = [
        { requestedBy: fullName },
        { requestedByUser: organizationId },
      ];
    }

    const confirmedRequests = await WareHouseRequestModel
      .find(filter)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: confirmedRequests,
    });

  } catch (error) {
    next(error);
  }
};





}

export default WareHouseController;
