import { NextFunction, Request, Response } from 'express';
import { SecurityContext } from '../security/SecurityContext';
import MobileService from '../services/mobileService';
import { HttpException } from '../exceptions/HttpException';
import carrierBookingLinesModel from '../models/carrierBookingsModel/carrierBookingLinesModel';
import masterCarrierListModel from '../models/masterCarrierList';

class MobileController {
  public securityContext = new SecurityContext();
  public mobileService = new MobileService();
  public getQRdata = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const qrId = req.params.qrId;
      if (!qrId) throw new HttpException(400, 'Invalid request');
      const qrIdArray = qrId.split('-');
      if (qrIdArray.includes('POH')) {
        const qrData = await this.mobileService.findEventForPOH(qrId);
        return res.status(200).json({ status: true, data: qrData });
      } else if (qrIdArray.includes('BRH')) {
        const qrData = await this.mobileService.findEventForBRH(qrId);
        return res.status(200).json({ status: true, data: qrData });
      } else if (qrIdArray.includes('BRL')) {
        const qrData = await this.mobileService.findEventForBRL(qrId);
        return res.status(200).json({ status: true, data: qrData });
      } else {
        throw new HttpException(400, 'Invalid request');
      }
    } catch (error) {
      console.log(error);
      next(error);
    }
  };
}

export default MobileController;
