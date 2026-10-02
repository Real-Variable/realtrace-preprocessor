import { NextFunction, Request, response, Response } from 'express';
import purchaseOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import bookingRequestModel from '../models/bookingRequestsModel/bookingRequestsModel';
import carrierBookingsModel from '../models/carrierBookingsModel/carrierBookingsModel';
import inTransitEventsModel from '../models/inTransitEventsModel/inTransitEventsModel';
import carrierBookingLinesModel from '../models/carrierBookingsModel/carrierBookingLinesModel';
import bookingRequestLinesModel from '../models/bookingRequestsModel/bookingRequestLinesModel';
import { SecurityContext } from '../security/SecurityContext';
import { today } from '@/utils/util';
import moment from 'moment';
import { filter } from 'compression';
import partyMasterModel from '../models/partyMasterModel';
import masterEventsModel from '../models/masterEvents';
import groupArray from 'group-array';
import { HttpException } from '../exceptions/HttpException';
import DashboardService from '../services/dashboardService';
import purchaseOrderLinesModel from '../models/purchasOrderModel/purchaseOrderLinesModel';

class DashBoardController {
  public securityContext = new SecurityContext();
  public DashboardService = new DashboardService();

  public dashboardCounts = async (req: Request, res: Response, next: NextFunction) => {
    // dev;
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    // let clientRoles = session.getClientRoles();
    // clientRoles = clientRoles[0].toLowerCase();

    //////local
    // const userName = 'demo1';
    // const clientRoles: any = 'shipper';

    if (!req.query.filterOn) return res.status(400).json({ status: false, msg: 'Invalid request' });

    let filter: any = {
      filterOn: req.query.filterOn,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      shipmentMode: req.query.shipmentType
    };

    const startOfYear = moment().startOf('year').toISOString();
    const endOfYear = moment().endOf('year').toISOString();

    const startOfMonth = moment().startOf('month').toISOString();
    const endOfMonth = moment().endOf('month').toISOString();

    const startOfQuarter = moment().startOf('quarter').toISOString();
    const endOfQuarter = moment().endOf('quarter').toISOString();

    let filterObj: any = {};

    const startDate: any = filter.startDate;
    const endDate: any = filter.endDate;

    if (filter.filterOn === 'YTD') {
      filterObj = {
        filterOn: 'YTD',
        startDate: startOfYear,
        endDate: endOfYear
      };
    } else if (filter.filterOn === 'QTD') {
      filterObj = {
        filterOn: 'QTD',
        startDate: startOfQuarter,
        endDate: endOfQuarter
      };
    } else if (filter.filterOn === 'MTD') {
      filterObj = {
        filterOn: 'MTD',
        startDate: startOfMonth,
        endDate: endOfMonth
      };
    } else if (filter.filterOn === 'CUSTOM') {
      filterObj = {
        filterOn: 'CUSTOM',
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString()
      };
    }
    console.log('filterObj', filterObj);
    try {
      let key: any;
      let response: any = {};
      let totalOrderCount = 0;
      let pendingPickups: any = 0;
      let deliveredCount: any = 0;
      let preCarriageCount: any = 0;
      let onCarriageCount: any = 0;
      let onVesselCount: any = 0;
      let totalBookingRequestsCount: any = 0;
      let forwaderAcceptedCount: any = 0;
      let carrierConfirmedCount: any = 0;
      let pendingCarrierConfirmationCount: any = 0;
      let timeDelayCount: any = [];
      let delayCount: any = 0;
      let inTransitEventsCount: any = [];
      let arrivingToday: any = 0;
      let arrivingNextDay: any = 0;
      let arrivingNext7Days: any = 0;
      let greaterThan7Days: any = 0;
      let between2days: any = 0;
      let betweenWeek: any = 0;
      let betweenMonth: any = 0;
      let greaterThanMonth: any = 0;
      let exportclearanceCompletedCount: any = 0;
      let exportclearancePendingCount: any = 0;
      let importclearanceCompletedCount: any = 0;
      let importclearancePendingCount: any = 0;
      let onTimeIntransitShipment: any = 0;
      let totalEtaDeviationCount: any = 0;
      let deliverdShipmentDeviation: any = [];
      let deliveredOnTime: any = 0;
      let deliveredBetween2days: any = 0;
      let deliveredBetweenWeek: any = 0;
      let deliveredBetweenMonth: any = 0;
      let deliveredGreaterThanMonth: any = 0;

      //Air Related Keys
      let between2Hours: any = 0;
      let between2To12Hours: any = 0;
      let between12To24Hours: any = 0;
      let greaterThan24Hours: any = 0;
      let greaterThan48Hours: any = 0;

      let arrivingNext2Hours: any = 0;
      let arrivingNext2To12Hours: any = 0;
      let arrivingNext12To24Hours: any = 0;
      let arrivingGreaterThan24Hours: any = 0;

      let deliveredOn2Hours: any = 0;
      let deliveredBetween2To12Hours: any = 0;
      let deliveredBetween12To24Hours: any = 0;
      let deliveredGreater24Hours: any = 0;

      // key = 'createdBy';
      key = 'authorizedUserIds';
      //modified code for event counts
      if (filter.shipmentMode === "Ocean") {
        let shipmentData: any = await await carrierBookingsModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) },
            },
          },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "carrierLines"
            }
          },
          { $unwind: '$carrierLines' },
          {
            $match: {
              'carrierLines.brStatus': { $in: ['cleared', 'accepted'] },
              'carrierLines.shipmentStatus': { $not: { $in: ['delivered'] } },
            },
          },
          {
            $project: {
              data: '$carrierLines',
              _id: 0,
            },
          },
        ]);

        let carrierData: any = []
        shipmentData.map((obj: any) => carrierData.filter((key: any) => key.data.mblNumber === obj.data.mblNumber && key.data.invoiceNumber === obj.data.invoiceNumber && key.data.docReference === obj.data.docReference).length > 0 ? null : carrierData.push(obj));
        shipmentData = carrierData
        console.log('shipments', shipmentData);
        if (shipmentData.length > 0) {
          for (const shipment of shipmentData) {

            let eventData: any = await this.getEventData({ invoiceId: shipment.data.invoiceNumber, MBLId: shipment.data.mblNumber, shipmentMode: filter.shipmentMode, createdBy: userName });

            if (eventData.length === 0) {
              pendingPickups++;
            }
            else if (eventData.length > 0) {
              // for (let event of eventData) {
              eventData = eventData.filter((obj: any, index: any) => {
                return index === eventData.findIndex((o: any) => obj.invoiceId === o.invoiceId && obj.HBLId === o.HBLId && obj.MBLId === o.MBLId && obj.containerId === o.containerId && obj.eventGroup === o.eventGroup)
              })
              console.log("event data", eventData)
              eventData = eventData.reduce((latest: any, current: any) => { return current.shipmentEventDate > latest.shipmentEventDate ? current : latest }, eventData[0])
              if (!Array.isArray(eventData)) {
                eventData = [eventData]
              }
              console.log("EventData after filter", eventData)
              eventData.filter((key: any) => {
                if (key.eventGroup === 'Pre Carriage') {
                  preCarriageCount++;
                } else if (key.eventGroup === 'On Carriage') {
                  onCarriageCount++;
                } else if (key.eventGroup === 'On Vessel') {
                  onVesselCount++;
                } else if (key.eventGroup === 'Export Clearance Completed') {
                  exportclearanceCompletedCount++;
                } else if (key.eventGroup === 'Export Clearance Pending') {
                  exportclearancePendingCount++;
                } else if (key.eventGroup === 'Import Clearence Pending') {
                  importclearancePendingCount++;
                } else if (key.eventGroup === 'Import Clearence Completed') {
                  importclearanceCompletedCount++;

                }
              })

              // }

            }
          }
        }

        console.log('pie chart');
        //pie chart
        const carrierConfirmedData = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName, createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) } } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.brStatus': { $in: ['clear', 'accepted'] },
              'bookingLines.shipmentStatus': { $not: { $in: ['delivered'] } }
            },
          },
        ]);

        // const carrierConfirmedDataKeys = carrierConfirmedData.map(obj => obj.bookingReference);
        carrierConfirmedCount = carrierConfirmedData.length;
        // time deviation  -- ceta - eta
        timeDelayCount = await await carrierBookingsModel.aggregate([
          { $match: { [key]: userName, createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) } } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.brStatus': { $in: ['cleared', 'accepted'] },
              'bookingLines.shipmentStatus': { $ne: 'delivered' },
              'bookingLines.eta': { $ne: '' },
              'bookingLines.changeInEta': { $ne: '' }
            },
          },
          {
            $project: {
              Start: '$bookingLines.eta',
              End: '$bookingLines.changeInEta',
              days: { $dateDiff: { startDate: '$bookingLines.eta', endDate: '$bookingLines.changeInEta', unit: 'day' } },
              _id: 0,
            },
          },
        ]);

        timeDelayCount.filter((item: any) => {
          if (item.days >= 1) {
            delayCount = delayCount + 1;
          }
        });
        //intransits shipment deviation between eta and ceta with percentage
        timeDelayCount.map((item: any) => {
          if (item.days > 0 && item.days <= 2) {
            between2days = between2days + 1;
            totalEtaDeviationCount = totalEtaDeviationCount + 1;
          } else if (item.days > 2 && item.days <= 7) {
            betweenWeek = betweenWeek + 1;
            totalEtaDeviationCount = totalEtaDeviationCount + 1;
          } else if (item.days > 7 && item.days <= 30) {
            betweenMonth = betweenMonth + 1;
            totalEtaDeviationCount = totalEtaDeviationCount + 1;
          } else if (item.days > 30) {
            greaterThanMonth = greaterThanMonth + 1;
            totalEtaDeviationCount = totalEtaDeviationCount + 1;
          }
        });


        //Intransit shipments -- ceta-current date donut
        inTransitEventsCount = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName, createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) } } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.brStatus': { $in: ['cleared', 'accepted'] },
              'bookingLines.shipmentStatus': { $ne: 'delivered' },
              'bookingLines.eta': { $ne: '' },
              'bookingLines.changeInEta': { $ne: '' }
            },
          },
          {
            $project: {
              Start: new Date(),
              End: '$bookingLines.changeInEta',
              days: { $dateDiff: { startDate: new Date(), endDate: '$bookingLines.changeInEta', unit: 'day' } },
              _id: 0,
            },
          },
        ]);

        inTransitEventsCount.map((item: any) => {
          // if (item.days >= 0) {
          if (item.days === 0) {
            arrivingToday = arrivingToday + 1;
          }
          else if (item.days === 1) {
            arrivingNextDay = arrivingNextDay + 1;
          }
          else if (item.days > 1 && item.days <= 7) {
            arrivingNext7Days = arrivingNext7Days + 1;
          }
          else if (item.days > 7) {
            greaterThan7Days = greaterThan7Days + 1;
          }
          // }
          if (!item.End) {
            onTimeIntransitShipment = onTimeIntransitShipment + 1;
          }
        });

        //delivered count
        deliveredCount = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.shipmentStatus': { $eq: 'delivered' },
              'bookingLines.deliveredDate': { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) },
            },
          },
        ]);
        deliveredCount = deliveredCount.length;

        //Deliverd Shipment Deviation
        deliverdShipmentDeviation = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.brStatus': { $in: ['cleared', 'accepted'] },
              'bookingLines.shipmentStatus': { $eq: 'delivered' },
              'bookingLines.eta': { $ne: '' },
              'bookingLines.deliveredDate': { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) },
            },
          },
          {
            $project: {
              Start: '$bookingLines.eta',
              End: `$bookingLines.deliveredDate`,
              days: { $dateDiff: { startDate: `$bookingLines.eta`, endDate: '$bookingLines.deliveredDate', unit: 'day' } },
              _id: 0,
            },
          },
        ]);

        deliverdShipmentDeviation.map((item: any) => {
          if (item.days == 0) {
            deliveredOnTime = deliveredOnTime + 1;
          } else if (item.days > 0 && item.days <= 2) {
            deliveredBetween2days = deliveredBetween2days + 1;
          } else if (item.days > 2 && item.days <= 7) {
            deliveredBetweenWeek = deliveredBetweenWeek + 1;
          } else if (item.days > 7 && item.days <= 30) {
            deliveredBetweenMonth = deliveredBetweenMonth + 1;
          } else if (item.days > 30) {
            deliveredGreaterThanMonth = deliveredGreaterThanMonth + 1;
          }
        });
        response = {
          ordersCount: {
            totalOrders: totalOrderCount,
            pendingPickup: pendingPickups
            // Accepted: accepted,
            // Rejected: rejected,
            // Pending: pending,
          },
          preCarriageCount: preCarriageCount,
          onCarraigeCount: onCarriageCount,
          onVesselCount: onVesselCount,
          etaDeviationCount: totalEtaDeviationCount,
          deliveredCount: deliveredCount,
          exportclearanceCompletedCount: exportclearanceCompletedCount,
          exportclearancePendingCount: exportclearancePendingCount,
          importclearanceCompletedCount: importclearanceCompletedCount,
          importclearancePendingCount: importclearancePendingCount,

          pieChart: {
            totalPendingBookingRequestsCount: totalBookingRequestsCount,
            forwaderAcceptedCount: forwaderAcceptedCount,
            carrierConfirmedCount: carrierConfirmedCount,
            pendingCarrierConfirmationCount: pendingCarrierConfirmationCount
          },

          inTransitEventShipment: {
            arrivingToday: arrivingToday,
            arrivingNextDay: arrivingNextDay,
            arrivingNext7Days: arrivingNext7Days,
            greaterThan7Days: greaterThan7Days,
            onTimeIntransitShipment: onTimeIntransitShipment,
          },

          inTransitEventShipmentDeviation: {
            between2days: between2days,
            betweenWeek: betweenWeek,
            betweenMonth: betweenMonth,
            greaterThanMonth: greaterThanMonth,
            totalEtaDeviationCount: totalEtaDeviationCount,
            between2daysPercentage: between2days !== 0 ? ((between2days / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
            betweenWeekPercentage: betweenWeek !== 0 ? ((betweenWeek / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
            betweenMonthPercentage: betweenMonth !== 0 ? ((betweenMonth / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
            greaterThanMonthPercentage: greaterThanMonth !== 0 ? ((greaterThanMonth / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
            TotalEtaPercentage: totalEtaDeviationCount !== 0 ? ((totalEtaDeviationCount / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
          },

          deliveredShipmentDeviation: {
            deliveredOnTime: deliveredOnTime,
            deliveredBetween2days: deliveredBetween2days,
            deliveredBetweenWeek: deliveredBetweenWeek,
            deliveredBetweenMonth: deliveredBetweenMonth,
            deliveredGreaterThanMonth: deliveredGreaterThanMonth,
          },
        };
      }
      if (filter.shipmentMode === "Air") {
        //modified code for event counts
        let shipmentData: any = await carrierBookingsModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) }
            },
          },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "carrierLines"
            }
          },
          { $unwind: '$carrierLines' },
          {
            $match: {
              'carrierLines.brStatus': { $in: ['cleared', 'accepted'] },
              'carrierLines.shipmentStatus': { $not: { $in: ['delivered'] } },
            },
          },
          {
            $project: {
              data: '$carrierLines',
              _id: 0,
            },
          },
        ]);

        let carrierData: any = []
        shipmentData.map((obj: any) => carrierData.filter((key: any) => key.data.awbNumber === obj.data.awbNumber && key.data.invoiceNumber === obj.data.invoiceNumber && key.data.shipmentReference === obj.data.shipmentReference).length > 0 ? null : carrierData.push(obj));
        shipmentData = carrierData
        console.log('shipments', shipmentData);
        if (shipmentData.length > 0) {
          for (const shipment of shipmentData) {
            let eventData: any = await this.getEventData({ awbNumber: shipment.data.awbNumber, shipmentReference: shipment.data.shipmentReference, shipmentMode: filter.shipmentMode, createdBy: userName });

            if (eventData.length === 0) {
              pendingPickups++;
            }
            else if (eventData.length > 0) {
              // for (let event of eventData) {
              eventData = eventData.filter((obj: any, index: any) => {
                return index === eventData.findIndex((o: any) => obj.invoiceId === o.invoiceId && obj.awbNumber === o.awbNumber && obj.shipmentReference === o.shipmentReference && obj.eventGroup === o.eventGroup)
              })
              console.log("event data", eventData)
              eventData = eventData.reduce((latest: any, current: any) => { return current.shipmentEventDate > latest.shipmentEventDate ? current : latest }, eventData[0])
              if (!Array.isArray(eventData)) {
                eventData = [eventData]
              }
              console.log("EventData after filter", eventData)
              eventData.filter((key: any) => {
                if (key.eventGroup === 'Pre Carriage') {
                  preCarriageCount++;
                } else if (key.eventGroup === 'On Carriage') {
                  onCarriageCount++;

                } else if (key.eventGroup === 'On Flight') {
                  onVesselCount++;

                } else if (key.eventGroup === 'Export Customs Completed') {
                  exportclearanceCompletedCount++;

                } else if (key.eventGroup === 'Export Customs Pending') {
                  exportclearancePendingCount++;

                } else if (key.eventGroup === 'Import Customs Pending') {
                  importclearancePendingCount++;

                } else if (key.eventGroup === 'Import Customs Completed') {
                  importclearanceCompletedCount++;

                }
              })

              // }

            }
          }
        }

        console.log('pie chart');
        //pie chart
        const carrierConfirmedData = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName, createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) } } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.brStatus': { $in: ['clear', 'accepted'] },
              'bookingLines.shipmentStatus': { $not: { $in: ['delivered'] } }
            },
          },
        ]);

        // const carrierConfirmedDataKeys = carrierConfirmedData.map(obj => obj.bookingReference);
        carrierConfirmedCount = carrierConfirmedData.length;
        // time deviation  -- ceta - eta
        timeDelayCount = await await carrierBookingsModel.aggregate([
          { $match: { [key]: userName, createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) } } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.brStatus': { $in: ['cleared', 'accepted'] },
              'bookingLines.shipmentStatus': { $ne: 'delivered' },
              'bookingLines.eta': { $ne: '' },
              'bookingLines.changeInEta': { $ne: '' }
            },
          },
          {
            $project: {
              Start: '$bookingLines.eta',
              End: '$bookingLines.changeInEta',
              hours: { $dateDiff: { startDate: '$bookingLines.eta', endDate: '$bookingLines.changeInEta', unit: 'hour' } },
              _id: 0,
            },
          },
        ]);

        timeDelayCount.filter((item: any) => {
          if (item.hours >= 1) {
            delayCount = delayCount + 1;
          }
        });
        //intransits shipment deviation between eta and ceta with percentage
        timeDelayCount.map((item: any) => {
          if (item.hours > 0 && item.hours <= 2) {
            between2Hours = between2Hours + 1;
            totalEtaDeviationCount = totalEtaDeviationCount + 1;
          } else if (item.hours > 2 && item.hours <= 12) {
            between2To12Hours = between2To12Hours + 1;
            totalEtaDeviationCount = totalEtaDeviationCount + 1;
          } else if (item.hours > 12 && item.hours <= 24) {
            between12To24Hours = between12To24Hours + 1;
            totalEtaDeviationCount = totalEtaDeviationCount + 1;
          } else if (item.hours > 24) {
            greaterThan24Hours = greaterThan24Hours + 1;
            totalEtaDeviationCount = totalEtaDeviationCount + 1;
          }
          else if (item.hours > 48) {
            greaterThan48Hours = greaterThan48Hours + 1;
            totalEtaDeviationCount = totalEtaDeviationCount + 1;
          }
        });

        //Intransit shipments -- ceta-current date donut
        inTransitEventsCount = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName, createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) } } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.brStatus': { $in: ['cleared', 'accepted'] },
              'bookingLines.shipmentStatus': { $ne: 'delivered' },
              'bookingLines.changeInEta': { $ne: '' }
            },
          },
          {
            $project: {
              Start: new Date(),
              End: '$bookingLines.changeInEta',
              hours: { $dateDiff: { startDate: new Date(), endDate: '$bookingLines.changeInEta', unit: 'hour' } },
              _id: 0,
            },
          },
        ]);

        inTransitEventsCount.map((item: any) => {
          // if (item.days >= 0) {
          if (item.hours > 0 && item.hours <= 2) {
            arrivingNext2Hours = arrivingNext2Hours + 1;
          }
          else if (item.hours > 2 && item.hours <= 12) {
            arrivingNext2To12Hours = arrivingNext2To12Hours + 1;
          }
          else if (item.hours > 12 && item.hours <= 24) {
            arrivingNext12To24Hours = arrivingNext12To24Hours + 1;
          }
          else if (item.hours > 24) {
            arrivingGreaterThan24Hours = arrivingGreaterThan24Hours + 1;
          }
          // }
        });

        //delivered count
        deliveredCount = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.shipmentStatus': { $eq: 'delivered' },
              'bookingLines.deliveredDate': { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) },
            },
          },
        ]);
        deliveredCount = deliveredCount.length;

        //Deliverd Shipment Deviation
        deliverdShipmentDeviation = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName } },
          {
            $lookup: {
              from: "carrierBookingLines",
              "let": {
                "docReference": "$docReference"
              },
              "pipeline": [
                {
                  "$match": {
                    "$expr": {
                      "$and": [
                        {
                          "$eq": [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          "$eq": [
                            "$modeOfShipment",
                            req.query.shipmentType
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              "as": "bookingLines"
            }
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.brStatus': { $in: ['cleared', 'accepted'] },
              'bookingLines.shipmentStatus': { $eq: 'delivered' },
              'bookingLines.eta': { $ne: '' },
              'bookingLines.deliveredDate': { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) },
            },
          },
          {
            $project: {
              Start: '$bookingLines.eta',
              End: `$bookingLines.deliveredDate`,
              hours: { $dateDiff: { startDate: `$bookingLines.eta`, endDate: '$bookingLines.deliveredDate', unit: 'hour' } },
              _id: 0,
            },
          },
        ]);

        deliverdShipmentDeviation.map((item: any) => {
          if (item.hours > 0 && item.hours <= 2) {
            deliveredOn2Hours = deliveredOn2Hours + 1;
          } else if (item.hours > 2 && item.hours <= 12) {
            deliveredBetween2To12Hours = deliveredBetween2To12Hours + 1;
          } else if (item.hours > 12 && item.hours <= 24) {
            deliveredBetween12To24Hours = deliveredBetween12To24Hours + 1;
          } else if (item.hours > 24) {
            deliveredGreater24Hours = deliveredGreater24Hours + 1;
          }
        });

        response = {
          ordersCount: {
            totalOrders: totalOrderCount,
            pendingPickup: pendingPickups
          },
          preCarriageCount: preCarriageCount,
          onCarraigeCount: onCarriageCount,
          onFlightCount: onVesselCount,
          etaDeviationCount: totalEtaDeviationCount,
          deliveredCount: deliveredCount,
          exportclearanceCompletedCount: exportclearanceCompletedCount,
          exportclearancePendingCount: exportclearancePendingCount,
          importclearanceCompletedCount: importclearanceCompletedCount,
          importclearancePendingCount: importclearancePendingCount,

          pieChart: {
            totalPendingBookingRequestsCount: totalBookingRequestsCount,
            forwaderAcceptedCount: forwaderAcceptedCount,
            carrierConfirmedCount: carrierConfirmedCount,
            pendingCarrierConfirmationCount: pendingCarrierConfirmationCount
          },

          inTransitEventShipment: {
            arrivingNext2Hours: arrivingNext2Hours,
            arrivingNext2To12Hours: arrivingNext2To12Hours,
            arrivingNext12To24Hours: arrivingNext12To24Hours,
            arrivingGreaterThan24Hours: arrivingGreaterThan24Hours
          },

          inTransitEventShipmentDeviation: {
            between2Hours: between2Hours,
            between2To12Hours: between2To12Hours,
            between12To24Hours: between12To24Hours,
            greaterThan24Hours: greaterThan24Hours,
            noUpdate: greaterThan48Hours,
            totalEtaDeviationCount: totalEtaDeviationCount,
            between2HoursPercentage: between2Hours !== 0 ? ((between2Hours / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
            between2To12HoursPercentage: between2To12Hours !== 0 ? ((between2To12Hours / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
            between12To24HoursPercentage: between12To24Hours !== 0 ? ((between12To24Hours / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
            greaterThan24HoursPercentage: greaterThan24Hours !== 0 ? ((greaterThan24Hours / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
            noUpdatePercentage: greaterThan48Hours !== 0 ? ((greaterThan48Hours / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
            TotalEtaPercentage: totalEtaDeviationCount !== 0 ? ((totalEtaDeviationCount / totalEtaDeviationCount) * 100).toFixed(2) : 0.00,
          },

          deliveredShipmentDeviation: {
            deliveredOn2Hours: deliveredOn2Hours,
            deliveredBetween2To12Hours: deliveredBetween2To12Hours,
            deliveredBetween12To24Hours: deliveredBetween12To24Hours,
            deliveredGreater24Hours: deliveredGreater24Hours,
          },
        };
      }

      return res.status(200).json({ status: true, data: response });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };

  //Analytics - Inner pages
  //ROLE AND COUNTRY DROPDOWNS
  public etaAnalyticsFilterForRole = async (req: Request, res: Response, next: NextFunction) => {
    //////dev
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    ////local
    // const userName = 'carrier001';
    // const clientRoles: any = 'carrier';

    try {
      let data = [];

      if (clientRoles === 'consignee') {
        data = await partyMasterModel.find({ partyType: { $in: ['shipper'] } });
      } else if (clientRoles === 'shipper') {
        data = await partyMasterModel.find({ partyType: { $in: ['consignee'] } });
      } else if (clientRoles === 'forwarder') {
        data = await partyMasterModel.find({ partyType: { $not: { $in: ['forwarder', 'cha', 'wh'] } } });
      } else if (clientRoles === 'carrier') {
        data = await partyMasterModel.find({ partyType: { $not: { $in: ['carrier', 'forwarder', 'cha', 'wh'] } } });
      } else {
        return res.status(400).json({ status: false, msg: 'Invalid request' });
      }

      const response = data;
      return res.status(200).json({ status: true, data: response });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };
  public etaAnalyticsFilterForCountry = async (req: Request, res: Response, next: NextFunction) => {
    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    /*local*/
    // const userName = 'consignee001';
    // const clientRoles: any = 'consignee';

    const filterOnShipperId = req.query.filterOnShipperId;
    const filterOnConsigneeId = req.query.filterOnConsigneeId;

    try {
      let data: any = [];

      if (clientRoles === 'consignee') {
        data = await carrierBookingsModel.find({ shipperId: filterOnShipperId }).distinct('dropoffCountry');
      } else if (clientRoles === 'shipper') {
        data = await carrierBookingsModel.find({ consigneeId: filterOnConsigneeId }).distinct('pickupCountry');
      } else if (clientRoles === 'forwarder') {
        data = await carrierBookingsModel.aggregate([
          {
            $match: {
              shipperId: filterOnShipperId,
              consigneeId: filterOnConsigneeId,
            },
          },
          {
            $project: {
              _id: 0,
              pickupCountry: '$pickupCountry',
              dropoffCountry: '$dropoffCountry',
            },
          },
        ]);

        const uniquePickupCountry = [...new Set(data.map(obj => obj.pickupCountry))];
        const uniqueDropoffCountry = [...new Set(data.map(obj => obj.dropoffCountry))];

        const tmpObj = {
          pickUpCountry: uniquePickupCountry,
          dropOffCountry: uniqueDropoffCountry,
        };
        data = tmpObj;
      } else if (clientRoles === 'carrier') {
        console.log('carrier does not select countries');
      } else {
        return res.status(400).json({ status: false, msg: 'Invalid request' });
      }

      const response = data;
      return res.status(200).json({ status: true, data: response });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };

  //Delivered shipment deviation analytics  -- using
  public deliveredShipmentAnalytics = async (req: Request, res: Response, next: NextFunction) => {
    //consignee - pickup country
    //shipper - dropoff country
    //forwarder -  dropoff country
    //carrier - dropoff country

    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    /*local*/
    // const userName = 'carrier001';
    // const clientRoles: any = 'carrier';

    if (!req.query.status) return res.status(400).json({ status: false, msg: 'Invalid request' });

    // const startDate = new Date();
    // startDate.setDate(startDate.getDate() - 1);
    // console.log('startDate', startDate);
    // const endDate = new Date();

    try {
      let deliveredKey: any;
      let deliverdShipmentDeviation: any = [];

      const shipmentByCountryArray: any = [];
      const shipmentByCountry: any = {};

      const data: any = [];

      if (clientRoles.includes('consignee')) {
        deliveredKey = 'consigneeId';
      }
      if (clientRoles.includes('shipper')) {
        deliveredKey = 'shipperId';
      }
      if (clientRoles.includes('forwarder')) {
        deliveredKey = 'createdBy';
      }
      if (clientRoles.includes('carrier')) {
        deliveredKey = 'carrierId';
      }

      //Deliverd Shipment Deviation
      deliverdShipmentDeviation = await carrierBookingsModel.aggregate([
        {
          $match: { [deliveredKey]: userName },
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docRef: '$docReference',
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: ['$docReference', '$$docRef'],
                      },
                    ],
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
        { $match: { 'carrierLines.brStatus': { $in: ['cleared', 'accepted'] }, 'carrierLines.shipmentStatus': { $in: ['delivered'] } } },
        {
          $project: {
            shipperId: '$shipperId',
            shipperName: '$shipperName',
            consigneeId: '$consigneeId',
            consigneeName: '$consigneeName',
            pickupCountry: '$pickupCountry',
            dropoffCountry: '$dropoffCountry',
            carrierId: '$carrierLines.carrierId',
            carrierName: '$carrierName',
            Start: '$carrierLines.eta',
            End: `$carrierLines.deliveredDate`,
            days: { $dateDiff: { startDate: `$carrierLines.eta`, endDate: '$carrierLines.deliveredDate', unit: 'day' } },
            // days: { $dateDiff: { startDate: startDate, endDate: endDate, unit: 'day' } },
            data: '$carrierLines',
          },
        },
      ]);

      // console.log('deliverdShipmentDeviation', deliverdShipmentDeviation);

      deliverdShipmentDeviation.map((item: any) => {
        if (item.days == 0) {
          // deliveredOnTime
          if (req.query.status == 'deliveredOnTime') {
            data.push(item.data);
          }
        } else if (item.days > 0 && item.days <= 2) {
          // deliveredBetween2days
          if (req.query.status == 'deliveredBetween2days') {
            data.push(item.data);
          }
        } else if (item.days > 2 && item.days <= 7) {
          // deliveredBetweenWeek
          if (req.query.status == 'deliveredBetweenWeek') {
            data.push(item.data);
          }
        } else if (item.days > 7 && item.days <= 30) {
          // deliveredBetweenMonth
          if (req.query.status == 'deliveredBetweenMonth') {
            data.push(item.data);
          }
        } else if (item.days > 30) {
          // deliveredGreaterThanMonth
          if (req.query.status == 'deliveredGreaterThanMonth') {
            data.push(item.data);
          }
        }
      });

      // console.log('data', data);

      //shipment by country
      if (clientRoles.includes('consignee')) {
        data.forEach(function (x) {
          shipmentByCountry[x.pickupCountry] = (shipmentByCountry[x.pickupCountry] || 0) + 1;
        });
      }

      if (clientRoles.includes('shipper') || clientRoles.includes('forwarder') || clientRoles.includes('carrier')) {
        data.forEach(function (x) {
          shipmentByCountry[x.dropoffCountry] = (shipmentByCountry[x.dropoffCountry] || 0) + 1;
        });
      }
      console.log('shipmentByCountry', shipmentByCountry);

      for (const key in shipmentByCountry) {
        let avgDelayinDays = 0;
        if (clientRoles.includes('consignee')) {
          deliverdShipmentDeviation.map(item => {
            if (item.pickupCountry === key) {
              avgDelayinDays = avgDelayinDays + item.days;
            }
          });
        }
        if (clientRoles.includes('shipper') || clientRoles.includes('forwarder') || clientRoles.includes('carrier')) {
          deliverdShipmentDeviation.map(item => {
            if (item.dropoffCountry === key) {
              avgDelayinDays = avgDelayinDays + item.days;
            }
          });
        }

        const country = {
          country: key,
          Shipments: {
            count: shipmentByCountry[key],
            percentage: (shipmentByCountry[key] / data.length) * 100,
            //avgDelayinDays: avgDelayinDays / data.length,
          },
        };
        shipmentByCountryArray.push(country);
      }

      const shipmentByCarrierArray = deliverdShipmentDeviation.map(element => {
        return {
          pickupCountry: element.pickupCountry,
          dropoffCountry: element.dropoffCountry,
          carrierId: element.carrierId,
          consigneeId: element.consigneeId,
          consigneeName: element.consigneeName,
          shipperId: element.shipperId,
          shipperName: element.shipperName,
        };
      });

      const response = {
        shipmentByCountry: shipmentByCountryArray,
        shipmentByCarrier: shipmentByCarrierArray,
      };

      return res.status(200).json({ status: true, data: response });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };
  public deliveredShipmentByCarrierAnalytics = async (req: Request, res: Response, next: NextFunction) => {
    //filters
    // consignee login -> shipper - origin country
    // shipper login - > consignee - destination country
    // forwarder login - > consignee -shipper -origin -destination
    //carrier login -> consignee - shipper

    console.log('req.query.status', req.query.status);
    //////dev
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    ////local
    // const userName = 'shipper001';
    // const clientRoles: any = 'shipper';

    if (!req.query.status) return res.status(400).json({ status: false, msg: 'Invalid request' });

    const shipmentByCarrierArray: any = [];
    const shipmentByCarrier: any = {};

    const filterOnShipperId = req.query.filterOnShipperId;
    const filterOnCarrierId = req.query.filterOnCarrierId;

    const filterOnConsigneeId = req.query.filterOnConsigneeId;
    const filterOnPickUpCountry = req.query.filterOnPickUpCountry;
    const filterOnDropOffCountry = req.query.filterOnDropOffCountry;

    console.log('filterOnDropOffCountry', filterOnDropOffCountry);

    try {
      let deliveredKey: any;
      let deliverdShipmentDeviation: any = [];

      // eslint-disable-next-line prefer-const
      let data: any = [];

      if (clientRoles.includes('consignee')) {
        deliveredKey = 'consigneeId';
      }
      if (clientRoles.includes('shipper')) {
        deliveredKey = 'shipperId';
      }
      if (clientRoles.includes('forwarder')) {
        deliveredKey = 'createdBy';
      }
      if (clientRoles.includes('carrier')) {
        deliveredKey = 'carrierId';
      }

      console.log('deliveredKey', deliveredKey);

      deliverdShipmentDeviation = await carrierBookingsModel.aggregate([
        {
          $match: { [deliveredKey]: userName, cbrStatus: 'processed' },
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docRef: '$docReference',
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: ['$docReference', '$$docRef'],
                      },
                    ],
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
          $match: {
            'carrierLines.carrierId': filterOnCarrierId ? filterOnCarrierId : { $not: { $in: [] } },
            'carrierLines.shipmentStatus': {
              $in: ['delivered'],
            },
            'carrierLines.brStatus': {
              $in: ['cleared', 'accepted'],
            },
          },
        },
        {
          $project: {
            shipperId: '$shipperId',
            consigneeId: '$consigneeId',
            pickupCountry: '$pickupCountry',
            dropoffCountry: '$dropoffCountry',
            carrierId: '$carrierLines.carrierId',
            Start: '$carrierLines.eta',
            End: `$carrierLines.deliveredDate`,
            days: { $dateDiff: { startDate: `$carrierLines.eta`, endDate: '$carrierLines.deliveredDate', unit: 'day' } },
            data: '$carrierLines',
          },
        },
        {
          $match: {
            shipperId:
              (clientRoles === 'carrier' || clientRoles === 'forwarder' || clientRoles === 'consignee') && filterOnShipperId
                ? filterOnShipperId
                : { $not: { $in: [] } },
            consigneeId:
              (clientRoles === 'carrier' || clientRoles === 'forwarder' || clientRoles === 'shipper') && filterOnConsigneeId
                ? filterOnConsigneeId
                : { $not: { $in: [] } },
            pickupCountry:
              (clientRoles === 'forwarder' || clientRoles === 'consignee') && filterOnPickUpCountry ? filterOnPickUpCountry : { $not: { $in: [] } },
            dropoffCountry:
              (clientRoles === 'forwarder' || clientRoles === 'shipper') && filterOnDropOffCountry ? filterOnDropOffCountry : { $not: { $in: [] } },
          },
        },
      ]);

      deliverdShipmentDeviation.map((item: any) => {
        if (item.days == 0) {
          // deliveredOnTime
          if (req.query.status == 'deliveredOnTime') {
            data.push(item.data);
          }
        } else if (item.days > 0 && item.days <= 2) {
          // deliveredBetween2days
          if (req.query.status == 'deliveredBetween2days') {
            data.push(item.data);
          }
        } else if (item.days > 2 && item.days <= 7) {
          // deliveredBetweenWeek
          if (req.query.status == 'deliveredBetweenWeek') {
            data.push(item.data);
          }
        } else if (item.days > 7 && item.days <= 30) {
          // deliveredBetweenMonth
          if (req.query.status == 'deliveredBetweenMonth') {
            data.push(item.data);
          }
        } else if (item.days > 30) {
          // deliveredGreaterThanMonth
          if (req.query.status == 'deliveredGreaterThanMonth') {
            data.push(item.data);
          }
        }
      });

      //// shipment by carrier
      data.forEach(function (x) {
        shipmentByCarrier[x.carrierName] = (shipmentByCarrier[x.carrierName] || 0) + 1;
      });

      for (const key in shipmentByCarrier) {
        const shipmentsData = [];
        for (const elm of data) {
          if (elm.carrierName == key) {
            shipmentsData.push(elm);
          }
        }
        const carrier = {
          carrierName: key,
          count: shipmentByCarrier[key],
          percentage: (shipmentByCarrier[key] / data.length) * 100,
          shipmentsData: shipmentsData,
        };
        shipmentByCarrierArray.push(carrier);
      }

      const response = shipmentByCarrierArray;

      return res.status(200).json({ status: true, data: response });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };
  public deliveredShipmentReliability = async (req: Request, res: Response, next: NextFunction) => {
    //delivered shipment reliablity only applicable for delivered on time shipments
    // date1 ->  container gate in date and time(Gate Appointment for Container Pickup) event <= pickup date
    //date -> delivered date <= eta
    //check data and data1 in project

    console.log('req.query.status', req.query.status);
    //////dev
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    ////local
    // const userName = 'consignee001';
    // const clientRoles: any = 'consignee';

    if (!req.query.status) return res.status(400).json({ status: false, msg: 'Invalid request' });

    const filterOnCarrierId = req.query.filterOnCarrierId;
    try {
      let deliveredKey: any;
      let deliverdShipmentDeviation: any = [];

      // eslint-disable-next-line prefer-const
      let data: any = [];

      if (clientRoles.includes('consignee')) {
        deliveredKey = 'consigneeId';
      }
      if (clientRoles.includes('shipper')) {
        deliveredKey = 'shipperId';
      }
      if (clientRoles.includes('forwarder')) {
        deliveredKey = 'createdBy';
      }
      if (clientRoles.includes('carrier')) {
        deliveredKey = 'carrierId';
      }

      console.log('deliveredKey', deliveredKey);

      deliverdShipmentDeviation = await carrierBookingsModel.aggregate([
        {
          $match: { [deliveredKey]: userName, cbrStatus: 'processed' },
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docRef: '$docReference',
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: ['$docReference', '$$docRef'],
                      },
                    ],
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
          $match: {
            'carrierLines.carrierId': filterOnCarrierId ? filterOnCarrierId : { $not: { $in: [] } },
            'carrierLines.shipmentStatus': {
              $in: ['delivered'],
            },
            'carrierLines.brStatus': {
              $in: ['cleared', 'accepted'],
            },
          },
        },
        {
          $lookup: {
            from: 'intransitEvents',
            let: {
              carrierReference: '$carrierReference',
              invoiceNumber: '$invoiceNumber',
              carrierId: '$carrierId',
              hscode: '$carrierLines.hscode',
              hblNumber: '$carrierLines.hblNumber',
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: ['$carrierID', '$$carrierId'],
                      },
                      {
                        $eq: ['$invoiceId', '$$invoiceNumber'],
                      },
                      {
                        $eq: ['$carrierReferenceId', '$$carrierReference'],
                      },
                      {
                        $eq: ['$hscode', '$$hscode'],
                      },
                      {
                        $eq: ['$HBLId', '$$hblNumber'],
                      },
                      {
                        $eq: ['$shipmentEventName', 'Gate Appointment for Container Pickup'],
                      },
                    ],
                  },
                },
              },
            ],
            as: 'events',
          },
        },
        {
          $addFields: {
            events: {
              $arrayElemAt: ['$events', 0],
            },
          },
        },
        {
          $project: {
            carrierName: '$carrierName',
            shipperId: '$shipperId',
            consigneeId: '$consigneeId',
            pickupCountry: '$pickupCountry',
            dropoffCountry: '$dropoffCountry',
            carrierId: '$carrierLines.carrierId',
            Start: '$carrierLines.eta',
            End: `$carrierLines.deliveredDate`,
            eventDate: '$events.shipmentEventDate',
            eta: '$carrierLines.eta',
            days1: { $dateDiff: { startDate: `$carrierLines.eta`, endDate: '$events.shipmentEventDate', unit: 'day' } },
            days: { $dateDiff: { startDate: `$carrierLines.eta`, endDate: '$carrierLines.deliveredDate', unit: 'day' } },
            data: '$carrierLines',
          },
        },
      ]);

      deliverdShipmentDeviation.map((item: any) => {
        if (item.days <= 0) {
          // deliveredOnTime
          if (req.query.status == 'deliveredOnTime') {
            data.push(item);
          }
        }
      });

      const dropOffReliability = {
        carrierName: deliverdShipmentDeviation[0].carrierName,
        dropOffReliability: 0,
        otherDropOffReliability: 0,
      };
      const pickUpReliability = {
        carrierName: deliverdShipmentDeviation[0].carrierName,
        pickUpReliability: 0,
        otherPickUpReliability: 0,
      };
      const overAllReliability = {
        carrierName: deliverdShipmentDeviation[0].carrierName,
        overAllReliability: 0,
        otherOverAllReliability: 0,
      };
      for (const item of data) {
        //console.log(item);
        if (item.days1 >= -365 && item.days1 <= 0) {
          pickUpReliability.pickUpReliability = pickUpReliability.pickUpReliability + 1;
          overAllReliability.overAllReliability = overAllReliability.overAllReliability + 1;
        } else {
          pickUpReliability.otherPickUpReliability = pickUpReliability.otherPickUpReliability + 1;
          overAllReliability.otherOverAllReliability = overAllReliability.otherOverAllReliability + 1;
        }
      }

      if (!data.length) {
        (dropOffReliability.dropOffReliability = 0), (dropOffReliability.otherDropOffReliability = 0);
      } else {
        (dropOffReliability.dropOffReliability = data.length), (dropOffReliability.otherDropOffReliability = 0);
      }
      const response = {
        dropOffReliability: dropOffReliability,
        pickUpReliability: pickUpReliability,
        overAllReliability: overAllReliability,
      };
      return res.status(200).json({ status: true, data: response });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };

  //Eta DeviationAnalytics  -- (changeInEta) - (eta)
  public etaDeviationAnalytics = async (req: Request, res: Response, next: NextFunction) => {
    console.log('req.query.status', req.query.status);
    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    /*local*/
    // const userName = 'consignee001';
    // const clientRoles: any = 'consignee';

    if (!req.query.status) return res.status(400).json({ status: false, msg: 'Invalid request' });
    try {
      let timeDelayKey: any;
      let timeDelayCount: any = [];
      // eslint-disable-next-line prefer-const
      let data: any = [];
      const shipmentsLatestEvents: any = [];

      if (clientRoles.includes('consignee')) {
        timeDelayKey = 'consigneeId';
      }
      if (clientRoles.includes('shipper')) {
        timeDelayKey = 'shipperId';
      }
      if (clientRoles.includes('forwarder')) {
        timeDelayKey = 'createdBy';
      }
      if (clientRoles.includes('carrier')) {
        timeDelayKey = 'carrierId';
      }

      // time deviation  -- ceta - eta
      timeDelayCount = await await carrierBookingsModel.aggregate([
        { $match: { [timeDelayKey]: userName } },
        {
          $lookup: {
            from: 'carrierBookingLines',
            localField: 'docReference',
            foreignField: 'docReference',
            as: 'bookingLines',
          },
        },
        { $unwind: '$bookingLines' },
        {
          $match: {
            'bookingLines.brStatus': { $in: ['cleared', 'accepted'] },
            'bookingLines.shipmentStatus': { $not: { $in: ['delivered'] } },
          },
        },
        {
          $project: {
            Start: '$bookingLines.eta',
            End: '$bookingLines.changeInEta',
            days: { $dateDiff: { startDate: '$bookingLines.eta', endDate: '$bookingLines.changeInEta', unit: 'day' } },
            _id: 0,
            data: '$bookingLines',
          },
        },
      ]);

      // console.log('timeDelayCount', timeDelayCount);

      timeDelayCount.map((item: any) => {
        if (item.days >= 0 && item.days <= 2) {
          if (req.query.status == 'between2days') {
            data.push(item.data);
          }
        } else if (item.days > 2 && item.days <= 7) {
          if (req.query.status == 'betweenWeek') {
            data.push(item.data);
          }
        } else if (item.days > 7 && item.days <= 30) {
          if (req.query.status == 'betweenMonth') {
            data.push(item.data);
          }
        } else if (item.days > 30) {
          if (req.query.status == 'greaterThanMonth') {
            data.push(item.data);
          }
        }
      });

      console.log(data.length);
      //build logic here

      const shipmentData = data.map(element => {
        const obj: any = {
          mblNumber: element.mblNumber,
          containerNumber: element.containerNumber,
          carrierId: element.carrierId,
        };
        if (clientRoles == 'consignee') {
          obj.country = element.pickupCountry;
        }
        if (clientRoles == 'shipper' || clientRoles == 'forwarder' || clientRoles == 'carrier') {
          obj.country = element.dropoffCountry;
        }
        return obj;
      });

      // console.log('shipmentData', shipmentData);

      for (const shipment of shipmentData) {
        const eventData: any = await this.getEventData({ MBLId: shipment.data.mblNumber, containerId: shipment.data.containerNumber, carrierID: shipment.data.carrierId, createdBy: userName });
        if (eventData.length > 0) {
          for (let event of eventData) {
            event.country = shipment.country;
            shipmentsLatestEvents.push(event);
          }

        }
      }
      const groupedByCountry: any = groupArray(shipmentsLatestEvents, 'country');
      const eventData: any = [];
      for (const key in groupedByCountry) {
        // console.log('Key', key);
        const eventmappings: any = [...new Set(groupedByCountry[key].map(item => item.eventMapping))];
        const events = [];
        eventmappings.forEach(item => {
          const filterItem = item === undefined ? 'ignore' : item;
          const count = groupedByCountry[key].filter(event => event.eventMapping === item);
          const eventObj = {
            eventmapping: filterItem,
            count: count.length,
          };
          events.push(eventObj);
        });
        eventData.push({
          country: key,
          events: events,
        });
      }
      const summary: any = {};
      if (
        req.query.status == 'between2days' ||
        req.query.status == 'betweenWeek' ||
        req.query.status == 'betweenMonth' ||
        req.query.status == 'greaterThanMonth'
      ) {
        summary.emptyPickUp = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Empty Truck Pick Up').length;
        summary.gateIn = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Gate In').length;
        summary.exportclearance = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Export Custom Clearance').length;
        summary.vesselLoad = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Loaded On Vessel').length;
        summary.vesselMovement = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Vessel Movement').length;
        summary.vesselDischarge = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Discharged Fromm Vessel').length;
        summary.importClearance = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Import Clearence').length;
        summary.gateOut = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Gate Out').length;
        summary.atWareHouse = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'At WH').length;
        summary.outForDelivery = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Out For Delivery').length;
        summary.delivered = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Delivered').length;
      }

      const shipmentByEventType = shipmentsLatestEvents.map(element => {
        return {
          country: element.country,
          eventMapping: element.eventMapping ? element.eventMapping : 'ignore',
          consigneeID: element.consigneeID,
          consigneeName: element.consigneeName,
          shipperID: element.shipperID,
          shipperName: element.shipperName,
        };
      });

      const response = {
        summary: summary,
        countryEvents: eventData,
        shipmentByEventType: shipmentByEventType,
      };

      return res.status(200).json({ status: true, data: response, totalShipments: shipmentData.length });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };


  async getEventData(obj: any) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log("request", obj)
        let inTransitEvent: any = await inTransitEventsModel.find(obj)
        if (inTransitEvent.length > 0) {
          return resolve(inTransitEvent);
        } else {
          return resolve([]);
        }
      } catch (error) {
        reject(error)
      }
    })
  }

  // getEventData = async (mblNumber, containerNumber, carrierId, createdBy) => {
  //   let inTransitEvent: any = await inTransitEventsModel.find({ MBLId: mblNumber, containerId: containerNumber, carrierID: carrierId, createdBy: createdBy })
  //   if (inTransitEvent.length > 0) {
  //     return inTransitEvent;
  //   } else {
  //     return [];
  //   }
  // };

  //In-TransitShipmentEventAnalytics  -- DONUT--(currentDate) - (changeInEta)
  public inTransitShipmentEventAnalytics = async (req: Request, res: Response, next: NextFunction) => {
    console.log('req.query.status', req.query.status);
    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    /*local*/
    // const userName = 'carrier001';
    // const clientRoles: any = 'carrier';

    if (!req.query.status) return res.status(400).json({ status: false, msg: 'Invalid request' });

    try {
      const data = [];
      let intransitShipments: any = [];
      let intransitKey: any;
      const shipmentsLatestEvents: any = [];

      //  const currentDate = new Date('2023-01-01T06:23:38.985Z');

      if (clientRoles.includes('consignee')) {
        intransitKey = 'consigneeId';
      } else if (clientRoles.includes('shipper')) {
        intransitKey = 'shipperId';
      } else if (clientRoles.includes('forwarder')) {
        intransitKey = 'createdBy';
      } else if (clientRoles.includes('carrier')) {
        intransitKey = 'carrierId';
      }

      intransitShipments = await await carrierBookingsModel.aggregate([
        { $match: { [intransitKey]: userName } },
        {
          $lookup: {
            from: 'carrierBookingLines',
            localField: 'docReference',
            foreignField: 'docReference',
            as: 'carrierLines',
          },
        },
        { $unwind: '$carrierLines' },
        { $match: { 'carrierLines.brStatus': { $in: ['cleared', 'accepted'] }, 'carrierLines.shipmentStatus': { $not: { $in: ['delivered'] } } } },
        {
          $project: {
            Start: new Date(),
            End: '$carrierLines.changeInEta',
            days: { $dateDiff: { startDate: '$carrierLines.changeInEta', endDate: new Date(), unit: 'day' } },
            data: '$carrierLines',
            _id: 0,
          },
        },
      ]);
      intransitShipments.map((item: any) => {
        if (item.days > 0) {
          if (item.days == 0) {
            console.log('arriving today');
            if (req.query.status == 'arrivingToday') {
              data.push(item.data);
            }
          } else if (item.days == 1) {
            console.log('arriving next day');
            if (req.query.status == 'arrivingNextDay') {
              data.push(item.data);
            }
          } else {
            console.log('arrivingNext7Days');
            if (req.query.status == 'arrivingNext7Days') {
              data.push(item.data);
            }
          }
        }
      });

      const shipmentData = data.map(element => {
        const obj: any = {
          mblNumber: element.mblNumber,
          containerNumber: element.containerNumber,
          carrierId: element.carrierId,
        };
        if (clientRoles == 'consignee') {
          obj.country = element.pickupCountry;
        }
        if (clientRoles == 'shipper' || clientRoles == 'forwarder' || clientRoles == 'carrier') {
          obj.country = element.dropoffCountry;
        }
        return obj;
      });

      //

      for (const shipment of shipmentData) {
        const eventData: any = await this.getEventData({ MBLId: shipment.data.mblNumber, containerId: shipment.data.containerNumber, carrierID: shipment.data.carrierId, createdBy: userName });
        if (eventData.length > 0) {
          for (let event of eventData) {
            event.country = shipment.country;
            shipmentsLatestEvents.push(event);
          }

        }
      }
      //
      const groupedByCountry: any = groupArray(shipmentsLatestEvents, 'country');
      const eventData: any = [];
      for (const key in groupedByCountry) {
        // console.log('Key', key);
        const eventmappings: any = [...new Set(groupedByCountry[key].map(item => item.eventMapping))];
        const events = [];
        eventmappings.forEach(item => {
          const filterItem = item === undefined ? 'ignore' : item;
          const count = groupedByCountry[key].filter(event => event.eventMapping === item);
          const eventObj = {
            eventmapping: filterItem,
            count: count.length,
          };
          events.push(eventObj);
        });
        eventData.push({
          country: key,
          events: events,
        });
      }

      const summary: any = {
        atWareHouse: shipmentsLatestEvents.filter(elm => elm.eventMapping === 'At WH').length,
        outForDelivery: shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Out For Delivery').length,
        delivered: shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Delivered').length,
      };
      if (req.query.status == 'arrivingNextDay' || req.query.status == 'arrivingNext7Days') {
        (summary.importClearance = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Import Clearence').length),
          (summary.gateOut = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Gate Out').length);
      }
      if (req.query.status == 'arrivingNext7Days') {
        summary.importClearance = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Import Clearence').length;
        (summary.gateOut = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Gate Out').length),
          (summary.emptyPickUp = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Empty Truck Pick Up').length),
          (summary.gateIn = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Gate In').length),
          (summary.exportclearance = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Export Custom Clearance').length),
          (summary.vesselLoad = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Loaded On Vessel').length),
          (summary.vesselMovement = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Vessel Movement').length);
        summary.vesselDischarge = shipmentsLatestEvents.filter(elm => elm.eventMapping === 'Discharged Fromm Vessel').length;
      }

      const shipmentByEventType = shipmentsLatestEvents.map(element => {
        return {
          country: element.country,
          eventMapping: element.eventMapping ? element.eventMapping : 'ignore',
          consigneeID: element.consigneeID,
          consigneeName: element.consigneeName,
          shipperID: element.shipperID,
          shipperName: element.shipperName,
        };
      });

      const response = {
        summary: summary,
        countryEvents: eventData,
        shipmentByEventType: shipmentByEventType,
      };

      return res.status(200).json({ status: true, data: response, totalShipments: shipmentData.length });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Internal server error' });
    }
  };

  //Pie Chart
  //shipmentLifeCycleWidgets
  public shipmentLifeCycleWidgets = async (req: Request, res: Response, next: NextFunction) => {
    console.log('req.query.status', req.query.status);
    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    /*local*/
    // const userName = 'demo1';
    // const clientRoles: any = 'shipper';

    try {
      if (!req.query.status) throw new HttpException(400, 'Invalid request');
      if (req.query.status == 'bookingRequests') {
        const bookingRequestWidgets = await this.DashboardService.lifeCycleBookingRequestWidgets(userName, clientRoles);
        return res.status(200).json({ status: true, data: bookingRequestWidgets });
      } else if (req.query.status == 'acceptedByForwarder') {
        const acceptedByForwarderWidgets = await this.DashboardService.lifeCycleAcceptedByForwarderWidgets(userName, clientRoles);
        return res.status(200).json({ status: true, data: acceptedByForwarderWidgets });
      } else if (req.query.status == 'confirmedByCarrier') {
        const confirmedByCarrierWidgets = await this.DashboardService.lifeCycleConfirmedByCarrierWidgets(userName, clientRoles);
        return res.status(200).json({ status: true, data: confirmedByCarrierWidgets });
      } else {
        throw new HttpException(400, 'Invalid request');
      }
    } catch (err) {
      console.log(err);
      next(err);
    }
  };
  //shipment life cycle top forwarder and carrier responses
  public LifeCycleTopResponsesGraph = async (req: Request, res: Response, next: NextFunction) => {
    console.log('req.query.status', req.query.status);
    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    /*local*/
    // const userName = 'demo1';
    // const clientRoles: any = 'shipper';

    const dateFilterOn = req.query.dateFilterOn;
    try {
      if (!req.query.status) throw new HttpException(400, 'Invalid request');
      if (req.query.status == 'bookingRequests') {
        const forwardersTotalBookings = await this.DashboardService.forwardersTotalBookings(userName, clientRoles, dateFilterOn);
        return res.status(200).json({ status: true, data: forwardersTotalBookings });
      } else if (req.query.status == 'acceptedByForwarder') {
        const forwardersResponse = await this.DashboardService.forwardersResponse(userName, clientRoles, dateFilterOn);
        return res.status(200).json({ status: true, data: forwardersResponse });
      } else if (req.query.status == 'confirmedByCarrier') {
        const carriersResponse = await this.DashboardService.carriersResponse(userName, clientRoles, dateFilterOn);
        return res.status(200).json({ status: true, data: carriersResponse });
      } else {
        throw new HttpException(400, 'Invalid request');
      }
    } catch (err) {
      console.log(err);
      next(err);
    }
  };
  //shipment life cycle top forwarder and carrier <3h booking responses
  public LifeCycleReponseInThreeHrGraph = async (req: Request, res: Response, next: NextFunction) => {
    console.log('calling?');
    console.log('req.query', req.query);
    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    /*local*/
    // const userName = 'consignee001';
    // const clientRoles: any = 'consignee';

    const dateFilterOn = req.query.dateFilterOn;

    try {
      if (!req.query.status) throw new HttpException(400, 'Invalid request');
      if (req.query.status == 'bookingRequests') {
        const forwardersPendingBookings = await this.DashboardService.forwardersPendingBookings(userName, clientRoles, dateFilterOn);
        return res.status(200).json({ status: true, data: forwardersPendingBookings });
      } else if (req.query.status == 'acceptedByForwarder') {
        const forwardersResponseInThreeHr = await this.DashboardService.forwardersResponseInThreeHr(userName, clientRoles, dateFilterOn);
        return res.status(200).json({ status: true, data: forwardersResponseInThreeHr });
      } else if (req.query.status == 'confirmedByCarrier') {
        const carriersResponseInThreeHr = await this.DashboardService.carriersResponseInThreeHr(userName, clientRoles, dateFilterOn);
        return res.status(200).json({ status: true, data: carriersResponseInThreeHr });
      } else {
        throw new HttpException(400, 'Invalid request');
      }
    } catch (err) {
      console.log(err);
      next(err);
    }
  };
  //month on month trend -- only for accepted by fwder and cnfrmd by carrier
  public lifeCycleMonthTrend = async (req: Request, res: Response, next: NextFunction) => {
    console.log('req.query', req.query);
    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    let clientRoles = session.getClientRoles();
    clientRoles = clientRoles[0].toLowerCase();

    /*local*/
    // const userName = 'consignee001';
    // const clientRoles: any = 'consignee';

    try {
      if (!req.query.status) throw new HttpException(400, 'Invalid request');
      if (req.query.status == 'bookingRequests') {
        throw new HttpException(400, 'Invalid request');
      }

      if (req.query.status == 'acceptedByForwarder') {
        const forwardersResponseMonthTrend = await this.DashboardService.forwardersResponseMonthTrend(userName, clientRoles);
        return res.status(200).json({ status: true, data: forwardersResponseMonthTrend });
      } else if (req.query.status == 'confirmedByCarrier') {
        const carriersResponseMonthTrend = await this.DashboardService.carriersResponseMonthTrend(userName, clientRoles);
        return res.status(200).json({ status: true, data: carriersResponseMonthTrend });
      } else {
        throw new HttpException(400, 'Invalid request');
      }
    } catch (err) {
      console.log(err);
      next(err);
    }
  };




  public bookingRequestInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('bookingRequestInsights,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'shipper_site_25_09';
      // const clientRoles: any = 'shipper';
      const result = await this.DashboardService.getBookingRequestInsights(userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public bookingRequestBarChart = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('bookingRequestBarChart, req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'fwd-003';
      // const clientRoles: any = 'forwarder';
      if (!req.query.dateCode) throw new HttpException(400, 'Invalid request');
      let dateCode = Number(req.query.dateCode);
      const result = await this.DashboardService.getBookingRequestBarChart(dateCode, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public accBRMonthOnMonthTrend = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('accBRMonthOnMonthTrend, req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'fwd-003';
      // const clientRoles: any = 'forwarder';
      const result = await this.DashboardService.getAccBRMonthOnMonthTrend(userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public carrierBookingRequestInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('carrierBookingRequestInsights,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'fwd-003';
      // const clientRoles: any = 'forwarder';
      const result = await this.DashboardService.getCarrierBookingRequestInsights(userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public carrierBookingRequestBarChart = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('carrierBookingRequestBarChart, req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'fwd-003';
      // const clientRoles: any = 'forwarder';
      if (!req.query.dateCode) throw new HttpException(400, 'Invalid request');
      let dateCode = Number(req.query.dateCode);
      const result = await this.DashboardService.getCarrierBookingRequestBarChart(dateCode, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public accCarrierBRMonthOnMonthTrend = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('accCarrierBRMonthOnMonthTrend, req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'fwd-003';
      // const clientRoles: any = 'forwarder';
      const result = await this.DashboardService.getAccCarrierBRMonthOnMonthTrend(userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public inTransitShipmentInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('inTransitShipmentInsights,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'abc electronics ltd.';
      // const clientRoles: any = 'forwarder';

      if (!req.query.dataCode || !req.query.shipmentType || !req.query.country) throw new HttpException(400, 'Invalid request');
      let dataCode = Number(req.query.dataCode);
      let shipmentType = String(req.query.shipmentType);
      let country: any = String(req.query.country);
      let filterDetails: any = req.query.filterDetails

      const result = await this.DashboardService.getInTransitShipmentInsightsNew(filterDetails, shipmentType, country, dataCode, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  //not in use
  public inTransitShipmentDonut = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('inTransitShipmentDonut,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'fwd-003';
      // const clientRoles: any = 'forwarder';

      const result = await this.DashboardService.getInTransitShipmentDonut(userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  //not in use
  public inTransitShipmentCountryWiseInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('inTransitShipmentCountryWiseInsights,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'fwd-003';
      // const clientRoles: any = 'forwarder';

      if (!req.query.dataCode) throw new HttpException(400, 'Invalid request');
      let dataCode = Number(req.query.dataCode);

      const result = await this.DashboardService.getInTransitShipmentCountryWiseInsights(dataCode, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  //not in use
  public inTransitShipmentConsigneeWiseInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('inTransitShipmentConsigneeWiseInsights,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'fwd-003';
      // const clientRoles: any = 'forwarder';

      if (!req.query.consigneeId || !req.query.country) throw new HttpException(400, 'Invalid request');
      let data = {
        dataCode: req.query.dataCode,
        consigneeId: req.query.consigneeId,
        country: req.query.country
      }

      const result = await this.DashboardService.getInTransitShipmentConsigneeWiseInsights(data, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public etaDeviationShipmentInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('etaDeviationShipmentInsights,  req.query', req.query);
      // /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'bwl';
      // const clientRoles: any = 'forwarder';

      if (!req.query.shipmentType) throw new HttpException(400, 'Invalid request');
      let dataCode = Number(req.query.dataCode);
      let shipmentType = String(req.query.shipmentType);
      let filterDetails = req.query.filterDetails;

      const result = await this.DashboardService.getEtaDeviationShipmentInsightsNewDevelopment(filterDetails, shipmentType, dataCode, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public etaDeviationShipmentCountryWiseInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('etaDeviationShipmentCountryWiseInsights,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'bwl';
      // const clientRoles: any = 'forwarder';

      if (!req.query.shipmentType) throw new HttpException(400, 'Invalid request');
      let dataCode = Number(req.query.dataCode);
      let shipmentType = String(req.query.shipmentType);
      let filterDetails = req.query.filterDetails;

      const result = await this.DashboardService.getEtaDeviationCountryWiseShipmentsInsights(filterDetails, shipmentType, dataCode, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };


  //not in use
  public etaDeviationShipmentConsigneeWiseInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('etaDeviationShipmentConsigneeWiseInsights,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'bwl';
      // const clientRoles: any = 'forwarder';

      if (!req.query.consigneeId || !req.query.country) throw new HttpException(400, 'Invalid request');
      let data = {
        dataCode: req.query.dataCode,
        consigneeId: req.query.consigneeId,
        country: req.query.country
      }

      const result = await this.DashboardService.getEtaDeviationShipmentConsigneeWiseInsights(data, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public deliveredDeviationShipmentCountryWiseInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('deliveredDeviationShipmentCountryWiseInsights,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'aaa electronics ltd.';
      // const clientRoles: any = 'forwarder';

      if (!req.query.shipmentType) throw new HttpException(400, 'Invalid request');
      let shipmentType = String(req.query.shipmentType);
      let filterDetails = req.query.filterDetails;


      const result = await this.DashboardService.getDeliveredDeviationShipmentCountryWiseInsights(filterDetails, shipmentType, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  //not in use
  public deliveredDeviationShipmentConsigneeWiseInsights = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('deliveredDeviationShipmentConsigneeWiseInsights,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'fwd-003';
      // const clientRoles: any = 'forwarder';


      const result = await this.DashboardService.getDeliveredDeviationShipmentConsigneeWiseInsights(userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };

  public dropOffTrend = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('dropOffTrend,  req.query', req.query);
      /*dev*/
      const session: any = this.securityContext.session(req);
      if (!session) {
        return res.status(401).send({ status: false, msg: 'Unauthorized' });
      }
      const userName = session.getUsername();
      let clientRoles = session.getClientRoles();
      clientRoles = clientRoles[0].toLowerCase();

      /*local*/
      // const userName = 'aaa electronics ltd.';
      // const clientRoles: any = 'forwarder';

      if (!req.query.countryCode || !req.query.shipmentType) throw new HttpException(400, 'Invalid request');
      let shipmentType = String(req.query.shipmentType);
      let countryCode = String(req.query.countryCode);
      let filterDetails = req.query.filterDetails;


      const result = await this.DashboardService.getDropOffTrend(filterDetails, countryCode,shipmentType, userName, clientRoles);
      return res.status(200).json({ status: true, data: result });
    } catch (err) {
      console.log(err);
      next(err);
    }
  };



}
export default DashBoardController;
