import { HttpException } from '../exceptions/HttpException';
import purchaseOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import bookingRequestModel from '../models/bookingRequestsModel/bookingRequestsModel';
import bookingRequestLinesModel from '../models/bookingRequestsModel/bookingRequestLinesModel';
import { resolve } from 'path';
import { rejections } from 'winston';
import inTransitEventsModel from '../models/inTransitEventsModel/inTransitEventsModel';

class MobileService {
  public purchaseOrderModel = purchaseOrderModel;
  public bookingRequestModel = bookingRequestModel;
  public bookingRequestLinesModel = bookingRequestLinesModel;
  public inTransitEventsModel = inTransitEventsModel;

  public getAllEvents = async (mblNumber, containerNumber, carrierId) => {
    const inTransitEvent = await inTransitEventsModel
      .find({
        MBLId: mblNumber,
        containerId: containerNumber,
        carrierID: carrierId,
      })
      .sort({ createdDate: -1 });
    if (inTransitEvent.length > 0) {
      return inTransitEvent;
    } else {
      return [];
    }
  };

  public findEventForPOH = async (qrid: string): Promise<any> => {
    return new Promise(async (resolve, reject) => {
      try {
        const qrId = qrid;
        const uuidDetails = await this.purchaseOrderModel.findOne({ uuid: qrId });
        const purchaseOrderData = await this.purchaseOrderModel.aggregate([
          { $match: { uuid: qrId } },
          {
            $lookup: {
              from: 'bookingRequestHeader',
              let: {
                poNumber: '$purchaseOrderNumber',
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [{ $eq: ['$purchaseOrderNumber', '$$poNumber'] }],
                    },
                  },
                },
              ],
              as: 'bookingRequest',
            },
          },
          {
            $unwind: '$bookingRequest',
          },
          {
            $lookup: {
              from: 'carrierBookingLines',
              let: {
                fbrNumber: '$bookingRequest.forwarderBookingReference',
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [{ $eq: ['$bookingReference', '$$fbrNumber'] }],
                    },
                  },
                },
              ],
              as: 'carrierLines',
            },
          },
          {
            $unwind: '$carrierLines',
          },
          {
            $project: {
              mblNumber: '$carrierLines.mblNumber',
              containerNumber: '$carrierLines.containerNumber',
              carrierId: '$carrierLines.carrierId',
            },
          },
        ]);
        if (!purchaseOrderData.length) throw new HttpException(400, 'No data found');
        const getEvents = await this.getAllEvents(
          purchaseOrderData[0].mblNumber,
          purchaseOrderData[0].containerNumber,
          purchaseOrderData[0].carrierId,
        );
        if (!getEvents.length) return resolve({ uuidDetails: uuidDetails, events: [] });
        return resolve({ uuidDetails: uuidDetails, events: getEvents });
      } catch (error) {
        console.log('error', error);
        return reject(error);
      }
    });
  };

  public findEventForBRH = async (qrid: string): Promise<any> => {
    return new Promise(async (resolve, reject) => {
      try {
        const qrId = qrid;
        const uuidDetails = await this.bookingRequestModel.findOne({ uuid: qrId });
        const bookingRequestData = await this.bookingRequestModel.aggregate([
          { $match: { uuid: qrId } },
          {
            $lookup: {
              from: 'carrierBookingLines',
              let: {
                fbrNumber: '$forwarderBookingReference',
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [{ $eq: ['$bookingReference', '$$fbrNumber'] }],
                    },
                  },
                },
              ],
              as: 'carrierLines',
            },
          },
          {
            $unwind: '$carrierLines',
          },
          {
            $project: {
              mblNumber: '$carrierLines.mblNumber',
              containerNumber: '$carrierLines.containerNumber',
              carrierId: '$carrierLines.carrierId',
            },
          },
        ]);
        if (!bookingRequestData.length) return resolve({ uuidDetails: uuidDetails, events: [] });
        const getEvents = await this.getAllEvents(
          bookingRequestData[0].mblNumber,
          bookingRequestData[0].containerNumber,
          bookingRequestData[0].carrierId,
        );
        if (!getEvents.length) return resolve({ uuidDetails: uuidDetails, events: [] });
        return resolve({ uuidDetails: uuidDetails, events: getEvents });
      } catch (error) {
        console.log(error);
        return reject(error);
      }
    });
  };
  public findEventForBRL = async (qrid: string): Promise<any> => {
    return new Promise(async (resolve, reject) => {
      try {
        const qrId = qrid;
        const uuidDetails = await this.bookingRequestLinesModel.findOne({ uuid: qrId });
        const bookingRequestLinesData = await this.bookingRequestLinesModel.aggregate([
          { $match: { uuid: qrId } },
          {
            $lookup: {
              from: 'carrierBookingLines',
              let: {
                fbrNumber: '$forwarderBookingReference',
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [{ $eq: ['$bookingReference', '$$fbrNumber'] }],
                    },
                  },
                },
              ],
              as: 'carrierLines',
            },
          },
          {
            $unwind: '$carrierLines',
          },
          {
            $project: {
              mblNumber: '$carrierLines.mblNumber',
              containerNumber: '$carrierLines.containerNumber',
              carrierId: '$carrierLines.carrierId',
            },
          },
        ]);
        if (!bookingRequestLinesData.length) return resolve({ uuidDetails: uuidDetails, events: [] });
        const getEvents = await this.getAllEvents(
          bookingRequestLinesData[0].mblNumber,
          bookingRequestLinesData[0].containerNumber,
          bookingRequestLinesData[0].carrierId,
        );
        if (!getEvents.length) return resolve({ uuidDetails: uuidDetails, events: [] });
        return resolve({ uuidDetails: uuidDetails, events: getEvents });
      } catch (error) {
        console.log(error);
        return reject(error);
      }
    });
  };
}

export default MobileService;
