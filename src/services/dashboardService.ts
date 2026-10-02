import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import fileManagerModel from '../models/fileuploads.model';
import uploadLogsModel from '../models/uploadLogsModel';
import { isEmpty } from '../utils/util';

import mongoose from 'mongoose';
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

class DashboardService {
  public fileManager = fileManagerModel;
  public uploadLogsModel = uploadLogsModel;

  public lifeCycleBookingRequestWidgets = async (username: any, clientRoles: any) => {
    try {
      const userName = username;
      console.log("client Roles", clientRoles)
      let key: any;
      let totalOrders: any = [];

      let current: any = []
      let threeMonths: any = [];
      let sixMonths: any = [];
      let year: any = [];

      let currentMonth: any = [];
      let currentMonthTotalBookings: any = 0;
      let currentMonthPendingBookings: any = 0;
      let currentMonthAcceptedBookings: any = 0;
      let currentMonthOverAllApprovalTimeInHrs: any = 0;

      let last3Months: any = [];
      let last3MonthsTotalBookings: any = 0;
      let last3MonthsPendingBookings: any = 0;
      let last3MonthsAcceptedBookings: any = 0;
      let last3MonthsOverAllApprovalTimeInHrs: any = 0;

      let last6Months: any = [];
      let last6MonthsTotalBookings: any = 0;
      let last6MonthsPendingBookings: any = 0;
      let last6MonthsAcceptedBookings: any = 0;
      let last6MonthsOverAllApprovalTimeInHrs: any = 0;

      let last12Months: any = [];
      let last12MonthsTotalBookings: any = 0;
      let last12MonthsPendingBookings: any = 0;
      let last12MonthsAcceptedBookings: any = 0;
      let last12MonthsOverAllApprovalTimeInHrs: any = 0;

      let greaterThan12Months: any = [];
      let greaterThan12MonthsTotalBookings: any = 0;
      let greaterThan12MonthsPendingBookings: any = 0;
      let greaterThan12MonthsAcceptedBookings: any = 0;
      let greaterThan12MonthsOverAllApprovalTimeInHrs: any = 0;

      if (clientRoles === 'consignee' || clientRoles === 'shipper') {
        if (clientRoles.includes('consignee')) {
          key = 'consigneeID';
        } else if (clientRoles.includes('shipper')) {
          key = 'createdBy';
        }

        current = await bookingRequestModel.aggregate([
          {
            $match: {
              [key]: userName,
            },
          },
          {
            $lookup: {
              from: 'bookingRequestLines',
              let: { "docReference": "$docReference" },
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
                          "$gte": [
                            "$createdDate",
                            new Date(new Date().setMonth(new Date().getMonth() - 1))
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              as: 'bookingLines',
            }
          },
          { $unwind: '$bookingLines' },
          {
            $project: {
              orders: '$bookingLines',
              _id: 0
            }
          }
        ]);
        threeMonths = await bookingRequestModel.aggregate([
          {
            $match: {
              [key]: userName,
            },
          },
          {
            $lookup: {
              from: 'bookingRequestLines',
              let: { "docReference": "$docReference" },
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
                          "$gte": [
                            "$createdDate",
                            new Date(new Date().setMonth(new Date().getMonth() - 3))
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              as: 'bookingLines',
            }
          },
          { $unwind: '$bookingLines' },
          {
            $project: {
              orders: '$bookingLines',
              _id: 0
            }
          }
        ]);

        sixMonths = await bookingRequestModel.aggregate([
          {
            $match: {
              [key]: userName,
            },
          },
          {
            $lookup: {
              from: 'bookingRequestLines',
              let: { "docReference": "$docReference" },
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
                          "$gte": [
                            "$createdDate",
                            new Date(new Date().setMonth(new Date().getMonth() - 6))
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              as: 'bookingLines',
            }
          },
          { $unwind: '$bookingLines' },
          {
            $project: {
              orders: '$bookingLines',
              _id: 0
            }
          }
        ]);

        year = await bookingRequestModel.aggregate([
          {
            $match: {
              [key]: userName,
            },
          },
          {
            $lookup: {
              from: 'bookingRequestLines',
              let: { "docReference": "$docReference" },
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
                          "$gte": [
                            "$createdDate",
                            new Date(new Date().setMonth(new Date().getMonth() - 12))
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              as: 'bookingLines',
            }
          },
          { $unwind: '$bookingLines' },
          {
            $project: {
              orders: '$bookingLines',
              _id: 0
            }
          }
        ]);

        // totalOrders = await bookingRequestModel.aggregate([
        //   { $match: { [key]: userName } },
        //   {
        //     $lookup: {
        //       from: 'bookingRequestLines',
        //       let: { "docReference": "$docReference" },
        //       "pipeline": [
        //         {
        //           "$match": {
        //             "$expr": {
        //               "$and": [
        //                 {
        //                   "$eq": [
        //                     "$docReference",
        //                     "$$docReference"
        //                   ]
        //                 }
        //               ]
        //             }
        //           }
        //         }
        //       ],
        //       as: 'bookingLines',
        //     },
        //   },
        //   { $unwind: '$bookingLines' },
        //   {
        //     $project: {
        //       Start: '$bookingLines.createdDate',
        //       End: new Date(),
        //       hoursStart: '$bookingLines.createdDate',
        //       hoursEnd: '$bookingLines.modifiedDate',
        //       months: { $dateDiff: { startDate: '$bookingLines.createdDate', endDate: new Date(), unit: 'month' } },
        //       hours: { $dateDiff: { startDate: '$bookingLines.modifiedDate', endDate: '$bookingLines.createdDate', unit: 'hour' } },
        //       orders: '$bookingLines',
        //     },
        //   },
        // ]);
      }

      if (clientRoles.includes('forwarder')) {
        // key = 'forwarderID';

        key = "createdBy"

        // current = await bookingRequestLinesModel.aggregate([
        //   {
        //     $match: {
        //       [key]: userName,
        //       createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 1)) }
        //     },
        //   },
        //   {
        //     $project: {
        //       orders: '$$ROOT',
        //       _id: 0
        //     }
        //   }
        // ]);
        // threeMonths = await bookingRequestLinesModel.aggregate([
        //   {
        //     $match: {
        //       [key]: userName,
        //       createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 3)) }
        //     },
        //   },
        //   {
        //     $project: {
        //       orders: '$$ROOT',
        //       _id: 0
        //     }
        //   }
        // ]);

        // sixMonths = await bookingRequestLinesModel.aggregate([
        //   {
        //     $match: {
        //       [key]: userName,
        //       createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) }
        //     },
        //   },
        //   {
        //     $project: {
        //       orders: '$$ROOT',
        //       _id: 0
        //     }
        //   }
        // ])

        // year = await bookingRequestLinesModel.aggregate([
        //   {
        //     $match: {
        //       [key]: userName,
        //       createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)) }
        //     },
        //   },
        //   {
        //     $project: {
        //       orders: '$$ROOT',
        //       _id: 0
        //     }
        //   }
        // ])

        current = await carrierBookingLinesModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 1)) }
            },
          },
          {
            $project: {
              orders: '$$ROOT',
              _id: 0
            }
          }
        ]);
        threeMonths = await carrierBookingLinesModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 3)) }
            },
          },
          {
            $project: {
              orders: '$$ROOT',
              _id: 0
            }
          }
        ]);

        sixMonths = await carrierBookingLinesModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) }
            },
          },
          {
            $project: {
              orders: '$$ROOT',
              _id: 0
            }
          }
        ])

        year = await carrierBookingLinesModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)) }
            },
          },
          {
            $project: {
              orders: '$$ROOT',
              _id: 0
            }
          }
        ])



        // totalOrders = await bookingRequestLinesModel.aggregate([
        //   {
        //     $match: {
        //       [key]: userName,
        //       // brStatus: 'open',
        //     },
        //   },
        //   {
        //     $project: {
        //       Start: 'createdDate',
        //       End: new Date(),
        //       hoursStart: 'createdDate',
        //       hoursEnd: 'modifiedDate',
        //       months: { $dateDiff: { startDate: '$createdDate', endDate: new Date(), unit: 'month' } },
        //       hours: { $dateDiff: { startDate: '$modifiedDate', endDate: '$createdDate', unit: 'hour' } },
        //       orders: '$$ROOT',
        //     },
        //   },
        // ]);
      }
      if (clientRoles.includes('carrier')) {
        key = 'carrierId';
        console.log('key', key);
        current = await carrierBookingLinesModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 1)) }
            },
          },
          {
            $project: {
              orders: '$$ROOT',
              _id: 0
            }
          }
        ]);
        threeMonths = await carrierBookingLinesModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 3)) }
            },
          },
          {
            $project: {
              orders: '$$ROOT',
              _id: 0
            }
          }
        ]);

        sixMonths = await carrierBookingLinesModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) }
            },
          },
          {
            $project: {
              orders: '$$ROOT',
              _id: 0
            }
          }
        ])

        year = await carrierBookingLinesModel.aggregate([
          {
            $match: {
              [key]: userName,
              createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)) }
            },
          },
          {
            $project: {
              orders: '$$ROOT',
              _id: 0
            }
          }
        ])
        // totalOrders = await carrierBookingLinesModel.aggregate([
        //   {
        //     $match: {
        //       [key]: userName,
        //     },
        //   },
        //   {
        //     $project: {
        //       Start: '$createdDate',
        //       End: new Date(),
        //       hoursStart: '$createdDate',
        //       hoursEnd: '$modifiedDate',
        //       months: { $dateDiff: { startDate: '$createdDate', endDate: new Date(), unit: 'month' } },
        //       hours: { $dateDiff: { startDate: '$modifiedDate', endDate: '$createdDate', unit: 'hour' } },
        //       orders: '$$ROOT',
        //     },
        //   },
        // ]);
      }

      // console.log('Months Wise', current[0].currentMonth, threeMonths[0].threeMonths, sixMonths[0].sixMonths, year[0].year);
      console.log("totalOrderData", totalOrders)



      if (current.length > 0) {
        for (let item of current) {
          currentMonth.push(item);
          currentMonthTotalBookings = currentMonthTotalBookings + 1;
        }

      }
      if (threeMonths.length > 0) {
        for (let item of threeMonths) {
          last3Months.push(item);
          last3MonthsTotalBookings = last3MonthsTotalBookings + 1;
        }
      }
      if (sixMonths.length > 0) {
        for (let item of sixMonths) {
          last6Months.push(item);
          last6MonthsTotalBookings = last6MonthsTotalBookings + 1;
        }
      }
      if (year.length > 0) {
        for (let item of year) {
          last12Months.push(item);
          last12MonthsTotalBookings = last12MonthsTotalBookings + 1;
        }
      }

      // totalOrders.map(item => {
      //   // if (item.months >= 0) {
      //   if (item.months >= 0 && item.months <= 1) {
      //     currentMonth.push(item);
      //     currentMonthTotalBookings = currentMonthTotalBookings + 1;
      //   }
      //   if (item.months > 1 && item.months <= 3) {
      //     last3Months.push(item);
      //     last3MonthsTotalBookings = last3MonthsTotalBookings + 1;
      //   }
      //   if (item.months > 3 && item.months <= 6) {
      //     last6Months.push(item);
      //     last6MonthsTotalBookings = last6MonthsTotalBookings + 1;
      //   }
      //   if (item.months > 6 && item.months <= 12) {
      //     last12Months.push(item);
      //     last12MonthsTotalBookings = last12MonthsTotalBookings + 1;
      //   }
      //   if (item.months > 12) {
      //     greaterThan12Months.push(item);
      //     greaterThan12MonthsTotalBookings = greaterThan12MonthsTotalBookings + 1;
      //   }
      //   // }
      // });
      console.log("array", currentMonth, last3Months, last6Months, last12Months)
      //current month data
      for (let elm of currentMonth) {
        if (clientRoles.includes('consignee') || clientRoles.includes('shipper')) {
          if (elm.orders.brStatus == 'open') {
            currentMonthPendingBookings = currentMonthPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            currentMonthAcceptedBookings = currentMonthAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            currentMonthOverAllApprovalTimeInHrs = currentMonthOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles.includes('forwarder')) {
          if (elm.orders.brStatus == 'open') {
            currentMonthPendingBookings = currentMonthPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            currentMonthAcceptedBookings = currentMonthAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            currentMonthOverAllApprovalTimeInHrs = currentMonthOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles.includes('carrier')) {
          if (elm.orders.brStatus == 'open') {
            currentMonthPendingBookings = currentMonthPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            currentMonthAcceptedBookings = currentMonthAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            currentMonthOverAllApprovalTimeInHrs = currentMonthOverAllApprovalTimeInHrs + difference;
          }
        }
      }

      //last 3 month data
      for (let elm of last3Months) {
        if (clientRoles.includes('consignee') || clientRoles.includes('shipper')) {
          if (elm.orders.brStatus == 'open') {
            last3MonthsPendingBookings = last3MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            last3MonthsAcceptedBookings = last3MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            last3MonthsOverAllApprovalTimeInHrs = last3MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles.includes('forwarder')) {
          if (elm.orders.brStatus == 'open') {
            last3MonthsPendingBookings = last3MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            last3MonthsAcceptedBookings = last3MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            last3MonthsOverAllApprovalTimeInHrs = last3MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles.includes('carrier')) {
          if (elm.orders.cbrStatus == 'open') {
            last3MonthsPendingBookings = last3MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            last3MonthsAcceptedBookings = last3MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            last3MonthsOverAllApprovalTimeInHrs = last3MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
      }

      //last 6 month data
      for (let elm of last6Months) {
        if (clientRoles.includes('consignee') || clientRoles.includes('shipper')) {
          if (elm.orders.brStatus == 'open') {
            last6MonthsPendingBookings = last6MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            last6MonthsAcceptedBookings = last6MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            last6MonthsOverAllApprovalTimeInHrs = last6MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles == 'forwarder') {
          if (elm.orders.brStatus == 'open') {
            last6MonthsPendingBookings = last6MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            last6MonthsAcceptedBookings = last6MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            last6MonthsOverAllApprovalTimeInHrs = last6MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles == 'carrier') {
          if (elm.orders.cbrStatus == 'open') {
            last6MonthsPendingBookings = last6MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            last6MonthsAcceptedBookings = last6MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            last6MonthsOverAllApprovalTimeInHrs = last6MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
      }

      //last 12 month data
      for (let elm of last12Months) {
        if (clientRoles.includes('consignee') || clientRoles.includes('shipper')) {
          if (elm.orders.brStatus == 'open') {
            last12MonthsPendingBookings = last12MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            last12MonthsAcceptedBookings = last12MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            last12MonthsOverAllApprovalTimeInHrs = last12MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles == 'forwarder') {
          if (elm.orders.brStatus == 'open') {
            last12MonthsPendingBookings = last12MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            last12MonthsAcceptedBookings = last12MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            last12MonthsOverAllApprovalTimeInHrs = last12MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles == 'carrier') {
          if (elm.orders.cbrStatus == 'open') {
            last12MonthsPendingBookings = last12MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            last12MonthsAcceptedBookings = last12MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            last12MonthsOverAllApprovalTimeInHrs = last12MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
      }

      // greater Than 12 month data
      for (let elm of greaterThan12Months) {
        if (clientRoles.includes('consignee') || clientRoles.includes('shipper')) {
          if (elm.orders.brStatus == 'open') {
            greaterThan12MonthsPendingBookings = last12MonthsPendingBookings + 1;
          }
          if (elm.orders.brStatus == 'cleared' || elm.orders.brStatus == 'accepted') {
            greaterThan12MonthsAcceptedBookings = greaterThan12MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            greaterThan12MonthsOverAllApprovalTimeInHrs = greaterThan12MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles == 'forwarder') {
          if (elm.orders.fbrStatus == 'open') {
            greaterThan12MonthsPendingBookings = last12MonthsPendingBookings + 1;
          }
          if (elm.orders.fbrStatus == 'processed') {
            greaterThan12MonthsAcceptedBookings = greaterThan12MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            greaterThan12MonthsOverAllApprovalTimeInHrs = greaterThan12MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
        if (clientRoles == 'carrier') {
          if (elm.orders.cbrStatus == 'open') {
            greaterThan12MonthsPendingBookings = last12MonthsPendingBookings + 1;
          }
          if (elm.orders.cbrStatus == 'processed') {
            greaterThan12MonthsAcceptedBookings = greaterThan12MonthsAcceptedBookings + 1;
            var date1: any = new Date(elm.orders.createdDate).getTime() / 1000;
            var date2: any = new Date(elm.orders.modifiedDate).getTime() / 1000;
            var difference: any = (date1 - date2) / 60 / 60;
            console.log("dateDifference", difference)
            greaterThan12MonthsOverAllApprovalTimeInHrs = greaterThan12MonthsOverAllApprovalTimeInHrs + difference;
          }
        }
      }
      console.log("timeInhrs", currentMonthOverAllApprovalTimeInHrs, last3MonthsOverAllApprovalTimeInHrs, last6MonthsOverAllApprovalTimeInHrs, last12MonthsOverAllApprovalTimeInHrs)

      // (totalBookings.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //         totalBookings.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (totalBookings.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //           totalBookings.filter(booking => booking.forwarderId === item).length)
      let currentMonthAvgApprovalTimeInhrs = currentMonthOverAllApprovalTimeInHrs / currentMonth.length ? currentMonthOverAllApprovalTimeInHrs / currentMonth.length : 0;
      let last3MonthsAvgApprovalTimeInhrs = last3MonthsOverAllApprovalTimeInHrs / last3Months.length ? last3MonthsOverAllApprovalTimeInHrs / last3Months.length : 0;
      let last6MonthsAvgApprovalTimeInhrs = last6MonthsOverAllApprovalTimeInHrs / last6Months.length ? last6MonthsOverAllApprovalTimeInHrs / last6Months.length : 0;
      let last12MonthsAvgApprovalTimeInhrs = last12MonthsOverAllApprovalTimeInHrs / last12Months.length ? last12MonthsOverAllApprovalTimeInHrs / last12Months.length : 0;


      // let currentMonthAvgApprovalTimeInhrs = 0
      // let last3MonthsAvgApprovalTimeInhrs = 0
      // let last6MonthsAvgApprovalTimeInhrs = 0
      // let last12MonthsAvgApprovalTimeInhrs = 0
      // let totalTime = 0;
      // let uniqueForwarders: any = [...new Set(currentMonth.map((element: any) => element.forwarderId))];
      // uniqueForwarders.forEach((item: any) => {
      //   currentMonthAvgApprovalTimeInhrs = (currentMonth.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //     currentMonth.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (currentMonth.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //       currentMonth.filter(booking => booking.forwarderId === item).length)


      //   last3MonthsAvgApprovalTimeInhrs = (last3Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //     last3Months.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (last3Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //       last3Months.filter(booking => booking.forwarderId === item).length)


      //   last6MonthsAvgApprovalTimeInhrs = (last6Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //     last6Months.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (last6Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //       last6Months.filter(booking => booking.forwarderId === item).length)

      //   last12MonthsAvgApprovalTimeInhrs = (last12Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //     last12Months.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (last12Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //       last12Months.filter(booking => booking.forwarderId === item).length)
      // })

      let greaterThan12MonthsAvgApprovalTimeInhrs =
        greaterThan12MonthsOverAllApprovalTimeInHrs / greaterThan12Months.length
          ? greaterThan12MonthsOverAllApprovalTimeInHrs / greaterThan12Months.length
          : 0;

      console.log("avgTimeInhrs", currentMonthAvgApprovalTimeInhrs, last3MonthsAvgApprovalTimeInhrs, last6MonthsAvgApprovalTimeInhrs, last12MonthsAvgApprovalTimeInhrs)

      let currentMonthData = {
        currentMonthTotalBookings: currentMonth.length,
        currentMonthPendingBookings: currentMonthPendingBookings,
        currentMonthAcceptedBookings: currentMonthAcceptedBookings,
        currentMonthAvgApprovalTimeInhrs: currentMonthAvgApprovalTimeInhrs <= 0 ? 0 : currentMonthAvgApprovalTimeInhrs,
      };
      let last3MonthsData = {
        last3MonthsTotalBookings: last3Months.length,
        last3MonthsPendingBookings: last3MonthsPendingBookings,
        last3MonthsAcceptedBookings: last3MonthsAcceptedBookings,
        last3MonthsAvgApprovalTimeInhrs: last3MonthsAvgApprovalTimeInhrs <= 0 ? 0 : last3MonthsAvgApprovalTimeInhrs,
      };
      let last6MonthsData = {
        last6MonthsTotalBookings: last6Months.length,
        last6MonthsPendingBookings: last6MonthsPendingBookings,
        last6MonthsAcceptedBookings: last6MonthsAcceptedBookings,
        last6MonthsAvgApprovalTimeInhrs: last6MonthsAvgApprovalTimeInhrs <= 0 ? 0 : last6MonthsAvgApprovalTimeInhrs,
      };
      let last12MonthsData = {
        last12MonthsTotalBookings: last12Months.length,
        last12MonthsPendingBookings: last12MonthsPendingBookings,
        last12MonthsAcceptedBookings: last12MonthsAcceptedBookings,
        last12MonthsAvgApprovalTimeInhrs: last12MonthsAvgApprovalTimeInhrs <= 0 ? 0 : last12MonthsAvgApprovalTimeInhrs,
      };

      let greaterThan12MonthsData = {
        greaterThan12MonthsTotalBookings: greaterThan12Months.length,
        greaterThan12MonthsPendingBookings: greaterThan12MonthsPendingBookings,
        greaterThan12MonthsAcceptedBookings: greaterThan12MonthsAcceptedBookings,
        greaterThan12MonthsAvgApprovalTimeInhrs: greaterThan12MonthsAvgApprovalTimeInhrs,
      };

      let widgetsData = {
        currentMonthData: currentMonthData,
        last3MonthsData: last3MonthsData,
        last6MonthsData: last6MonthsData,
        last12MonthsData: last12MonthsData,
        // greaterThan12MonthsData: greaterThan12MonthsData,
      };

      const response = widgetsData;
      return response;
      //return res.status(200).json({ status: true, data: response });
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public lifeCycleAcceptedByForwarderWidgets = async (username: any, clientroles: any) => {
    const userName = username;
    const clientRoles = clientroles;

    try {
      let key: any;
      let bookingRequestsData: any = [];

      let currentMonth: any = [];
      let last3Months: any = [];
      let last6Months: any = [];
      let last12Months: any = [];

      let current: any = []
      let threeMonths: any = [];
      let sixMonths: any = [];
      let year: any = [];

      let currentMonthShipmentCount = 0;
      let currentMonthOverAllApprovalTimeInHrs = 0;
      let currentMonthLessThan3hrsShipment = 0;

      let last3MonthsShipmentCount = 0;
      let last3MonthsOverAllApprovalTimeInHrs = 0;
      let last3MonthsLessThan3hrsShipment = 0;

      let last6MonthsShipmentCount = 0;
      let last6MonthsOverAllApprovalTimeInHrs = 0;
      let last6MonthsLessThan3hrsShipment = 0;

      let last12MonthsShipmentCount = 0;
      let last12MonthsOverAllApprovalTimeInHrs = 0;
      let last12MonthsLessThan3hrsShipment = 0;

      if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
        console.log('login user');
        if (clientRoles.includes('consignee')) {
          key = 'consigneeID';
        } else if (clientRoles.includes('shipper')) {
          key = 'createdBy';
        } else if (clientRoles.includes('forwarder')) {
          key = 'forwarderID';
        }
      } else {
        return {};
      }

      current = await bookingRequestModel.aggregate([
        {
          $match: {
            [key]: userName,
          },
        },
        {
          $lookup: {
            from: 'bookingRequestLines',
            let: { "docReference": "$docReference" },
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
                      { '$in': ['$brStatus', ['cleared', 'accepted']] },
                      {
                        "$gte": [
                          "$createdDate",
                          new Date(new Date().setMonth(new Date().getMonth() - 1))
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            as: 'bookingLines',
          },
        },
        {
          $unwind: '$bookingLines',
        },
        {
          $project: {
            data: "$bookingLines",
            _id: 0
          }
        }
      ]);

      threeMonths = await bookingRequestModel.aggregate([
        {
          $match: {
            [key]: userName,
          },
        },
        {
          $lookup: {
            from: 'bookingRequestLines',
            let: { "docReference": "$docReference" },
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
                      { '$in': ['$brStatus', ['cleared', 'accepted']] },
                      {
                        "$gte": [
                          "$createdDate",
                          new Date(new Date().setMonth(new Date().getMonth() - 3))
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            as: 'bookingLines',
          },
        },
        {
          $unwind: '$bookingLines',
        },
        {
          $project: {
            data: "$bookingLines",
            _id: 0
          }
        }
      ]);

      sixMonths = await bookingRequestModel.aggregate([
        {
          $match: {
            [key]: userName,
          },
        },
        {
          $lookup: {
            from: 'bookingRequestLines',
            let: { "docReference": "$docReference" },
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
                      { '$in': ['$brStatus', ['cleared', 'accepted']] },
                      {
                        "$gte": [
                          "$createdDate",
                          new Date(new Date().setMonth(new Date().getMonth() - 6))
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            as: 'bookingLines',
          },
        },
        {
          $unwind: '$bookingLines',
        },
        {
          $project: {
            data: "$bookingLines",
            _id: 0
          }
        }
      ]);

      year = await bookingRequestModel.aggregate([
        {
          $match: {
            [key]: userName,
          },
        },
        {
          $lookup: {
            from: 'bookingRequestLines',
            let: { "docReference": "$docReference" },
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
                      { '$in': ['$brStatus', ['cleared', 'accepted']] },
                      {
                        "$gte": [
                          "$createdDate",
                          new Date(new Date().setMonth(new Date().getMonth() - 12))
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            as: 'bookingLines',
          },
        },
        {
          $unwind: '$bookingLines',
        },
        {
          $project: {
            data: "$bookingLines",
            _id: 0
          }
        }
      ]);

      // bookingRequestsData = await bookingRequestModel.aggregate([
      //   { $match: { [key]: userName } },
      //   {
      //     $lookup: {
      //       from: 'bookingRequestLines',
      //       let: {
      //         docRef: '$docReference',
      //       },
      //       pipeline: [
      //         {
      //           $match: {
      //             $expr: {
      //               $and: [
      //                 {
      //                   $eq: ['$docReference', '$$docRef'],
      //                 },
      //               ],
      //             },
      //           },
      //         },
      //       ],
      //       as: 'bookingLines',
      //     },
      //   },
      //   { $match: { 'bookingLines.brStatus': { $in: ['cleared', 'accepted'] } } },
      //   {
      //     $unwind: '$bookingLines',
      //   },
      //   {
      //     $project: {
      //       shipperId: '$createdBy',
      //       consigneeId: '$consigneeID',
      //       forwarderId: '$forwarderID',
      //       pickupCountry: '$pickupCountry',
      //       dropoffCountry: '$dropoffCountry',
      //       Start: new Date(),
      //       End: '$bookingLines.modifiedDate',
      //       hoursStart: '$bookingLines.createdDate',
      //       hoursEnd: '$bookingLines.modifiedDate',
      //       months: { $dateDiff: { startDate: '$bookingLines.modifiedDate', endDate: new Date(), unit: 'month' } },
      //       hours: { $dateDiff: { startDate: '$bookingLines.createdDate', endDate: '$bookingLines.modifiedDate', unit: 'hour' } },
      //       data: '$bookingLines',
      //       _id: 0,
      //     },
      //   },
      // ]);
      if (current.length > 0) {
        for (let item of current) {
          currentMonth.push(item);
          currentMonthShipmentCount = currentMonthShipmentCount + 1;
        }

      }
      if (threeMonths.length > 0) {
        for (let item of threeMonths) {
          last3Months.push(item);
          last3MonthsShipmentCount = last3MonthsShipmentCount + 1;
        }
      }
      if (sixMonths.length > 0) {
        for (let item of sixMonths) {
          last6Months.push(item);
          last6MonthsShipmentCount = last6MonthsShipmentCount + 1;
        }
      }
      if (year.length > 0) {
        for (let item of year) {
          last12Months.push(item);
          last12MonthsShipmentCount = last12MonthsShipmentCount + 1;
        }
      }
      // bookingRequestsData.map(item => {
      //   if (item.months >= 0) {
      //     if (item.months >= 0 && item.months <= 1) {
      //       currentMonth.push(item);
      //       currentMonthShipmentCount = currentMonthShipmentCount + 1;
      //     }
      //     if (item.months >= 1 && item.months <= 3) {
      //       last3Months.push(item);
      //       last3MonthsShipmentCount = last3MonthsShipmentCount + 1;
      //     }
      //     if (item.months >= 3 && item.months <= 6) {
      //       last6Months.push(item);
      //       last6MonthsShipmentCount = last6MonthsShipmentCount + 1;
      //     }
      //     if (item.months >= 6 && item.months <= 12) {
      //       last12Months.push(item);
      //       last12MonthsShipmentCount = last12MonthsShipmentCount + 1;
      //     }
      //   }
      // });

      //current month data
      for (let elm of currentMonth) {
        var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
        var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
        var difference: any = (date1 - date2) / 60 / 60;
        elm['hours'] = difference
        if (difference < 3) {
          currentMonthLessThan3hrsShipment = currentMonthLessThan3hrsShipment + 1;
        }
        currentMonthOverAllApprovalTimeInHrs = currentMonthOverAllApprovalTimeInHrs + elm.hours;
      }
      //last 3 month data
      for (let elm of last3Months) {
        var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
        var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
        var difference: any = (date1 - date2) / 60 / 60;
        elm['hours'] = difference
        if (difference < 3) {
          last3MonthsLessThan3hrsShipment = last3MonthsLessThan3hrsShipment + 1;
        }
        last3MonthsOverAllApprovalTimeInHrs = last3MonthsOverAllApprovalTimeInHrs + elm.hours;
      }
      //last 6 month data
      for (let elm of last6Months) {
        var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
        var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
        var difference: any = (date1 - date2) / 60 / 60;
        elm['hours'] = difference
        if (difference < 3) {
          last6MonthsLessThan3hrsShipment = last6MonthsLessThan3hrsShipment + 1;
        }
        last6MonthsOverAllApprovalTimeInHrs = last6MonthsOverAllApprovalTimeInHrs + elm.hours;
      }
      //last 12 month data
      for (let elm of last12Months) {
        var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
        var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
        var difference: any = (date1 - date2) / 60 / 60;
        elm['hours'] = difference
        if (difference < 3) {
          last12MonthsLessThan3hrsShipment = last12MonthsLessThan3hrsShipment + 1;
        }
        last12MonthsOverAllApprovalTimeInHrs = last12MonthsOverAllApprovalTimeInHrs + elm.hours;
      }


      let currentMonthAvgTimeForApprovalInhrs = currentMonthOverAllApprovalTimeInHrs / currentMonth.length ? currentMonthOverAllApprovalTimeInHrs / currentMonth.length : 0;
      let last3MonthsAvgTimeForApprovalInhrs = last3MonthsOverAllApprovalTimeInHrs / last3Months.length ? last3MonthsOverAllApprovalTimeInHrs / last3Months.length : 0;
      let last6MonthsAvgTimeForApprovalInhrs = last6MonthsOverAllApprovalTimeInHrs / last6Months.length ? last6MonthsOverAllApprovalTimeInHrs / last6Months.length : 0;
      let last12MonthsAvgTimeForApprovalInhrs = last12MonthsOverAllApprovalTimeInHrs / last12Months.length ? last12MonthsOverAllApprovalTimeInHrs / last12Months.length : 0;
      // let totalTime = 0;
      // let uniqueForwarders: any = [...new Set(currentMonth.map((element: any) => element.forwarderId))];
      // // currentMonthAvgTimeForApprovalInhrs = currentMonthOverAllApprovalTimeInHrs / currentMonthShipmentCount ? currentMonthOverAllApprovalTimeInHrs / currentMonthShipmentCount : 0;
      // uniqueForwarders.forEach((item: any) => {
      //   currentMonthAvgTimeForApprovalInhrs = (currentMonth.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //     currentMonth.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (currentMonth.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //       currentMonth.filter(booking => booking.forwarderId === item).length)

      //   last3MonthsAvgTimeForApprovalInhrs = (last3Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //     last3Months.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (last3Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //       last3Months.filter(booking => booking.forwarderId === item).length)

      //   last6MonthsAvgTimeForApprovalInhrs = (last6Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //     last6Months.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (last6Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //       last6Months.filter(booking => booking.forwarderId === item).length)

      //   last12MonthsAvgTimeForApprovalInhrs = (last12Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //     last12Months.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (last12Months.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
      //       last12Months.filter(booking => booking.forwarderId === item).length)
      // })

      // let currentMonthlessThan3hrsApprovedShipment =(currentMonthLessThan3hrsShipment / currentMonthShipmentCount) * 100 ? (currentMonthLessThan3hrsShipment / currentMonthShipmentCount) * 100 : 0;
      let currentMonthlessThan3hrsApprovedShipment = currentMonthLessThan3hrsShipment ? currentMonthLessThan3hrsShipment : 0;



      // let last3MonthslessThan3hrsApprovedShipment =(last3MonthsLessThan3hrsShipment / last3MonthsShipmentCount) * 100 ? (last3MonthsLessThan3hrsShipment / last3MonthsShipmentCount) * 100 : 0;
      let last3MonthslessThan3hrsApprovedShipment = last3MonthsLessThan3hrsShipment ? last3MonthsLessThan3hrsShipment : 0;



      // let last6MonthslessThan3hrsApprovedShipment = (last6MonthsLessThan3hrsShipment / last6MonthsShipmentCount) * 100 ? (last6MonthsLessThan3hrsShipment / last6MonthsShipmentCount) * 100 : 0;

      let last6MonthslessThan3hrsApprovedShipment = last6MonthsLessThan3hrsShipment ? last6MonthsLessThan3hrsShipment : 0;




      // let last12MonthslessThan3hrsApprovedShipment =(last12MonthsLessThan3hrsShipment / last12MonthsShipmentCount) * 100 ? (last12MonthsLessThan3hrsShipment / last12MonthsShipmentCount) * 100 : 0;

      let last12MonthslessThan3hrsApprovedShipment = last12MonthsLessThan3hrsShipment ? last12MonthsLessThan3hrsShipment : 0;


      let currentMonthData = {
        currentMonthShipmentCount: currentMonth.length,
        currentMonthAvgTimeForApprovalInhrs: currentMonthAvgTimeForApprovalInhrs < 0 ? 0 : currentMonthAvgTimeForApprovalInhrs,
        currentMonthlessThan3hrsApprovedShipmentPerc: currentMonthlessThan3hrsApprovedShipment,
      };
      let last3MonthsData = {
        last3MonthsShipmentCount: last3Months.length,
        last3MonthsAvgTimeForApprovalInhrs: last3MonthsAvgTimeForApprovalInhrs < 0 ? 0 : last3MonthsAvgTimeForApprovalInhrs,
        last3MonthslessThan3hrsApprovedShipmentPerc: last3MonthslessThan3hrsApprovedShipment,
      };
      let last6MonthsData = {
        last6MonthsShipmentCount: last6Months.length,
        last6MonthsAvgTimeForApprovalInhrs: last6MonthsAvgTimeForApprovalInhrs < 0 ? 0 : last6MonthsAvgTimeForApprovalInhrs,
        last6MonthslessThan3hrsApprovedShipmentPerc: last6MonthslessThan3hrsApprovedShipment,
      };
      let last12MonthsData = {
        last12MonthsShipmentCount: last12Months.length,
        last12MonthsAvgTimeForApprovalInhrs: last12MonthsAvgTimeForApprovalInhrs < 0 ? 0 : last12MonthsAvgTimeForApprovalInhrs,
        last12MonthslessThan3hrsApprovedShipmentPerc: last12MonthslessThan3hrsApprovedShipment,
      };
      let widgetsData = {
        currentMonthData: currentMonthData,
        last3MonthsData: last3MonthsData,
        last6MonthsData: last6MonthsData,
        last12MonthsData: last12MonthsData,
      };

      let response = widgetsData;
      return response;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public lifeCycleConfirmedByCarrierWidgets = async (username: any, clientroles: any) => {
    const userName = username;
    const clientRoles = clientroles;

    try {
      let key: any;
      let carrierBookingsData: any = [];

      let currentMonth: any = [];
      let last3Months: any = [];
      let last6Months: any = [];
      let last12Months: any = [];

      let current: any = []
      let threeMonths: any = [];
      let sixMonths: any = [];
      let year: any = [];

      let currentMonthShipmentCount = 0;
      let currentMonthOverAllApprovalTimeInHrs = 0;
      let currentMonthLessThan3hrsShipment = 0;

      let last3MonthsShipmentCount = 0;
      let last3MonthsOverAllApprovalTimeInHrs = 0;
      let last3MonthsLessThan3hrsShipment = 0;

      let last6MonthsShipmentCount = 0;
      let last6MonthsOverAllApprovalTimeInHrs = 0;
      let last6MonthsLessThan3hrsShipment = 0;

      let last12MonthsShipmentCount = 0;
      let last12MonthsOverAllApprovalTimeInHrs = 0;
      let last12MonthsLessThan3hrsShipment = 0;

      if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder' || clientRoles == 'carrier') {
        console.log('login user');
        if (clientRoles.includes('consignee')) {
          key = 'consigneeId';
        } else if (clientRoles.includes('shipper')) {
          key = 'shipperId';
        } else if (clientRoles.includes('forwarder')) {
          key = 'createdBy';
        } else if (clientRoles.includes('carrier')) {
          key = 'carrierId';
        }
      }

      current = await carrierBookingsModel.aggregate([
        { $match: { [key]: userName } },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: { "docReference": "$docReference" },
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
                      { '$in': ['$brStatus', ['cleared', 'accepted']] },
                      {
                        "$gte": [
                          "$createdDate",
                          new Date(new Date().setMonth(new Date().getMonth() - 1))
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            as: 'carrierLines',
          },
        },
        {
          $unwind: '$carrierLines',
        },
        {
          $project: {
            data: '$carrierLines',
            _id: 0,
          },
        }
      ]);

      threeMonths = await carrierBookingsModel.aggregate([
        { $match: { [key]: userName } },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: { "docReference": "$docReference" },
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
                      { '$in': ['$brStatus', ['cleared', 'accepted']] },
                      {
                        "$gte": [
                          "$createdDate",
                          new Date(new Date().setMonth(new Date().getMonth() - 3))
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            as: 'carrierLines',
          },
        },
        {
          $unwind: '$carrierLines',
        },
        {
          $project: {
            data: '$carrierLines',
            _id: 0,
          },
        }
      ]);

      sixMonths = await carrierBookingsModel.aggregate([
        { $match: { [key]: userName } },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: { "docReference": "$docReference" },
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
                      { '$in': ['$brStatus', ['cleared', 'accepted']] },
                      {
                        "$gte": [
                          "$createdDate",
                          new Date(new Date().setMonth(new Date().getMonth() - 6))
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            as: 'carrierLines',
          },
        },
        {
          $unwind: '$carrierLines',
        },
        {
          $project: {
            data: '$carrierLines',
            _id: 0,
          },
        }
      ]);

      year = await carrierBookingsModel.aggregate([
        { $match: { [key]: userName } },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: { "docReference": "$docReference" },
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
                      { '$in': ['$brStatus', ['cleared', 'accepted']] },
                      {
                        "$gte": [
                          "$createdDate",
                          new Date(new Date().setMonth(new Date().getMonth() - 12))
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            as: 'carrierLines',
          },
        },
        {
          $unwind: '$carrierLines',
        },
        {
          $project: {
            data: '$carrierLines',
            _id: 0,
          },
        }
      ]);

      // carrierBookingsData = await carrierBookingsModel.aggregate([
      //   { $match: { [key]: userName } },

      //   {
      //     $lookup: {
      //       from: 'carrierBookingLines',
      //       localField: 'docReference',
      //       foreignField: 'docReference',
      //       as: 'carrierLines',
      //     },
      //   },
      //   { $match: { 'carrierLines.brStatus': { $in: ['cleared', 'accepted'] } } },
      //   {
      //     $unwind: '$carrierLines',
      //   },
      //   {
      //     $project: {
      //       shipperId: '$shipperId',
      //       consigneeId: '$consigneeId',
      //       forwarderId: '$createdBy',
      //       carrierId: '$carrierId',
      //       pickupCountry: '$pickupCountry',
      //       dropoffCountry: '$dropoffCountry',
      //       Start: new Date(),
      //       End: '$carrierLines.modifiedDate',
      //       hoursStart: '$carrierLines.createdDate',
      //       hoursEnd: '$carrierLines.modifiedDate',
      //       months: { $dateDiff: { startDate: '$carrierLines.modifiedDate', endDate: new Date(), unit: 'month' } },
      //       hours: { $dateDiff: { startDate: '$carrierLines.createdDate', endDate: '$carrierLines.modifiedDate', unit: 'hour' } },
      //       data: '$carrierLines',
      //       _id: 0,
      //     },
      //   },
      // ]);

      // console.log('carrierBookingsData', carrierBookingsData);

      if (current.length > 0) {
        for (let item of current) {
          currentMonth.push(item);
          currentMonthShipmentCount = currentMonthShipmentCount + 1;
        }

      }
      if (threeMonths.length > 0) {
        for (let item of threeMonths) {
          last3Months.push(item);
          last3MonthsShipmentCount = last3MonthsShipmentCount + 1;
        }
      }
      if (sixMonths.length > 0) {
        for (let item of sixMonths) {
          last6Months.push(item);
          last6MonthsShipmentCount = last6MonthsShipmentCount + 1;
        }
      }
      if (year.length > 0) {
        for (let item of year) {
          last12Months.push(item);
          last12MonthsShipmentCount = last12MonthsShipmentCount + 1;
        }
      }

      // carrierBookingsData.map(item => {
      //   // if (item.months >= 0) {
      //   if (item.months > 0 && item.months <= 1) {
      //     currentMonth.push(item);
      //     currentMonthShipmentCount = currentMonthShipmentCount + 1;
      //   }
      //   if (item.months > 1 && item.months <= 3) {
      //     last3Months.push(item);
      //     last3MonthsShipmentCount = last3MonthsShipmentCount + 1;
      //   }
      //   if (item.months > 3 && item.months <= 6) {
      //     last6Months.push(item);
      //     last6MonthsShipmentCount = last6MonthsShipmentCount + 1;
      //   }
      //   if (item.months > 6 && item.months <= 12) {
      //     last12Months.push(item);
      //     last12MonthsShipmentCount = last12MonthsShipmentCount + 1;
      //   }
      //   // }
      // });

      //current month data
      for (let elm of currentMonth) {
        var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
        var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
        var difference: any = (date2 - date1) / 60 / 60;
        elm['hours'] = difference
        if (difference < 3) {
          currentMonthLessThan3hrsShipment = currentMonthLessThan3hrsShipment + 1;
        }
        currentMonthOverAllApprovalTimeInHrs = currentMonthOverAllApprovalTimeInHrs + elm.hours;
      }
      //last 3 month data
      for (let elm of last3Months) {
        var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
        var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
        var difference: any = (date2 - date1) / 60 / 60;
        elm['hours'] = difference
        if (difference < 3) {
          last3MonthsLessThan3hrsShipment = last3MonthsLessThan3hrsShipment + 1;
        }
        last3MonthsOverAllApprovalTimeInHrs = last3MonthsOverAllApprovalTimeInHrs + elm.hours;
      }
      //last 6 month data
      for (let elm of last6Months) {
        var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
        var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
        var difference: any = (date2 - date1) / 60 / 60;
        elm['hours'] = difference
        if (difference < 3) {
          last6MonthsLessThan3hrsShipment = last6MonthsLessThan3hrsShipment + 1;
        }
        last6MonthsOverAllApprovalTimeInHrs = last6MonthsOverAllApprovalTimeInHrs + elm.hours;
      }
      //last 12 month data
      for (let elm of last12Months) {
        var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
        var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
        var difference: any = (date2 - date1) / 60 / 60;
        elm['hours'] = difference
        if (difference < 3) {
          last12MonthsLessThan3hrsShipment = last12MonthsLessThan3hrsShipment + 1;
        }
        last12MonthsOverAllApprovalTimeInHrs = last12MonthsOverAllApprovalTimeInHrs + elm.hours;
      }

      let currentMonthAvgTimeForApprovalInhrs = currentMonthOverAllApprovalTimeInHrs / currentMonth.length ? currentMonthOverAllApprovalTimeInHrs / currentMonth.length : 0;
      let last3MonthsAvgTimeForApprovalInhrs = last3MonthsOverAllApprovalTimeInHrs / last3Months.length ? last3MonthsOverAllApprovalTimeInHrs / last3Months.length : 0;
      let last6MonthsAvgTimeForApprovalInhrs = last6MonthsOverAllApprovalTimeInHrs / last6Months.length ? last6MonthsOverAllApprovalTimeInHrs / last6Months.length : 0;
      let last12MonthsAvgTimeForApprovalInhrs = last12MonthsOverAllApprovalTimeInHrs / last12Months.length ? last12MonthsOverAllApprovalTimeInHrs / last12Months.length : 0;

      // let currentMonthAvgTimeForApprovalInhrs = currentMonthOverAllApprovalTimeInHrs / currentMonthShipmentCount ? currentMonthOverAllApprovalTimeInHrs / currentMonthShipmentCount : 0;

      // let currentMonthlessThan3hrsApprovedShipment =(currentMonthLessThan3hrsShipment / currentMonthShipmentCount) * 100 ? (currentMonthLessThan3hrsShipment / currentMonthShipmentCount) * 100 : 0;
      let currentMonthlessThan3hrsApprovedShipment = currentMonthLessThan3hrsShipment ? currentMonthLessThan3hrsShipment : 0;

      // let last3MonthsAvgTimeForApprovalInhrs = last3MonthsOverAllApprovalTimeInHrs / last3MonthsShipmentCount ? last3MonthsOverAllApprovalTimeInHrs / last3MonthsShipmentCount : 0;

      // let last3MonthslessThan3hrsApprovedShipment =(last3MonthsLessThan3hrsShipment / last3MonthsShipmentCount) * 100 ? (last3MonthsLessThan3hrsShipment / last3MonthsShipmentCount) * 100 : 0;
      let last3MonthslessThan3hrsApprovedShipment = last3MonthsLessThan3hrsShipment ? last3MonthsLessThan3hrsShipment : 0;

      // let last6MonthsAvgTimeForApprovalInhrs = last6MonthsOverAllApprovalTimeInHrs / last6MonthsShipmentCount ? last6MonthsOverAllApprovalTimeInHrs / last6MonthsShipmentCount : 0;

      // let last6MonthslessThan3hrsApprovedShipment = (last6MonthsLessThan3hrsShipment / last6MonthsShipmentCount) * 100 ? (last6MonthsLessThan3hrsShipment / last6MonthsShipmentCount) * 100 : 0;

      let last6MonthslessThan3hrsApprovedShipment = last6MonthsLessThan3hrsShipment ? last6MonthsLessThan3hrsShipment : 0;


      // let last12MonthsAvgTimeForApprovalInhrs = last12MonthsOverAllApprovalTimeInHrs / last12MonthsShipmentCount ? last12MonthsOverAllApprovalTimeInHrs / last12MonthsShipmentCount : 0;

      // let last12MonthslessThan3hrsApprovedShipment =(last12MonthsLessThan3hrsShipment / last12MonthsShipmentCount) * 100 ? (last12MonthsLessThan3hrsShipment / last12MonthsShipmentCount) * 100 : 0;

      let last12MonthslessThan3hrsApprovedShipment = last12MonthsLessThan3hrsShipment ? last12MonthsLessThan3hrsShipment : 0;

      let currentMonthData = {
        currentMonthShipmentCount: currentMonth.length,
        currentMonthAvgTimeForApprovalInhrs: currentMonthAvgTimeForApprovalInhrs < 0 ? 0 : currentMonthAvgTimeForApprovalInhrs,
        currentMonthlessThan3hrsApprovedShipmentPerc: currentMonthlessThan3hrsApprovedShipment,
      };
      let last3MonthsData = {
        last3MonthsShipmentCount: last3Months.length,
        last3MonthsAvgTimeForApprovalInhrs: last3MonthsAvgTimeForApprovalInhrs < 0 ? 0 : last3MonthsAvgTimeForApprovalInhrs,
        last3MonthslessThan3hrsApprovedShipmentPerc: last3MonthslessThan3hrsApprovedShipment,
      };
      let last6MonthsData = {
        last6MonthsShipmentCount: last6Months.length,
        last6MonthsAvgTimeForApprovalInhrs: last6MonthsAvgTimeForApprovalInhrs < 0 ? 0 : last6MonthsAvgTimeForApprovalInhrs,
        last6MonthslessThan3hrsApprovedShipmentPerc: last6MonthslessThan3hrsApprovedShipment,
      };
      let last12MonthsData = {
        last12MonthsShipmentCount: last12Months.length,
        last12MonthsAvgTimeForApprovalInhrs: last12MonthsAvgTimeForApprovalInhrs < 0 ? 0 : last12MonthsAvgTimeForApprovalInhrs,
        last12MonthslessThan3hrsApprovedShipmentPerc: last12MonthslessThan3hrsApprovedShipment,
      };
      let widgetsData = {
        currentMonthData: currentMonthData,
        last3MonthsData: last3MonthsData,
        last6MonthsData: last6MonthsData,
        last12MonthsData: last12MonthsData,
      };

      let response = widgetsData;
      return response;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public forwardersTotalBookings = async (username: any, clientroles: any, datefilteron) => {
    // currently we are showing fwd response only for shipper and consignee
    console.log('forwardersTotalBookings');
    const userName = username;
    const clientRoles = clientroles;

    let startOfMonth = moment().startOf('month').toISOString();
    let endOfMonth = moment().endOf('month').toISOString();

    const dateFilterOn = datefilteron;

    if (dateFilterOn === 'currentMonth') {
      startOfMonth = moment().startOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last3Months') {
      startOfMonth = moment(startOfMonth).subtract(3, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last6Months') {
      startOfMonth = moment(startOfMonth).subtract(6, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last12Months') {
      startOfMonth = moment(startOfMonth).subtract(12, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else {
      throw new HttpException(400, 'Invalid date filter');
    }

    console.log('startOfMonth', startOfMonth);
    console.log('endOfMonth', endOfMonth);

    try {
      let key: any;
      let totalBookings: any = [];
      const forwardersArray: any = [];
      let response: any = [];
      let carriersArray: any = [];
      let currentMonth: any = [];
      let last3Months: any = [];
      let last6Months: any = [];
      let last12Months: any = [];

      let current: any = []
      let threeMonths: any = [];
      let sixMonths: any = [];
      let year: any = [];

      if (clientRoles == 'forwarder') {
        console.log('login user');
        // if (clientRoles.includes('consignee')) {
        //   key = 'consigneeId';
        // } else if (clientRoles.includes('shipper')) {
        //   key = 'shipperId';
        // }
        if (clientRoles.includes('forwarder')) {
          key = 'forwarderID';
        }



        let carrierBookingsData: any = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName } },

          {
            $lookup: {
              from: 'carrierBookingLines',
              localField: 'docReference',
              foreignField: 'docReference',
              as: 'carrierLines',
            },
          },
          {
            $unwind: '$carrierLines',
          },
          {
            $match: {
              'carrierLines.createdDate': { $gte: new Date(startOfMonth), $lte: new Date(endOfMonth) },
            },
          },
          {
            $project: {
              shipperId: '$shipperId',
              consigneeId: '$consigneeId',
              forwarderId: '$createdBy',
              carrierId: '$carrierId',
              pickupCountry: '$pickupCountry',
              dropoffCountry: '$dropoffCountry',
              Start: new Date(),
              End: '$carrierLines.modifiedDate',
              hoursStart: '$carrierLines.createdDate',
              hoursEnd: '$carrierLines.modifiedDate',
              months: { $dateDiff: { startDate: '$carrierLines.modifiedDate', endDate: new Date(), unit: 'month' } },
              hours: { $dateDiff: { startDate: '$carrierLines.modifiedDate', endDate: '$carrierLines.createdDate', unit: 'hour' } },
              data: '$carrierLines',
              _id: 0,
            },
          },
        ]);

        if (!carrierBookingsData.length) return response;
        let uniqueCarriers: any = [...new Set(carrierBookingsData.map((element: any) => element.carrierId))];
        uniqueCarriers.forEach(item => {
          let totalTime = 0;
          let carrier = {
            carrierId: item,
            totalBookingsCount: carrierBookingsData.filter(booking => booking.carrierId === item).length,
            pendingBookingsCount: carrierBookingsData.filter(booking => booking.data.brStatus === "open").length,
            AvgBookingResponseTimeInHrs:
              (carrierBookingsData.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
                carrierBookingsData.filter(booking => booking.carrierId === item).length) < 0 ? 0 : (carrierBookingsData.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
                  carrierBookingsData.filter(booking => booking.carrierId === item).length),
          };

          carriersArray.push(carrier);
        });

        response = carriersArray;
      }

      if (clientRoles === 'consignee' || clientRoles === 'shipper') {
        if (clientRoles.includes('consignee')) {
          key = 'consigneeID';
        }
        if (clientRoles.includes('shipper')) {
          key = 'createdBy';
        }
        // else if (clientRoles.includes('forwarder')) {
        //   key = 'forwarderID';
        // }



        totalBookings = await bookingRequestModel.aggregate([
          { $match: { [key]: userName } },
          {
            $lookup: {
              from: 'bookingRequestLines',
              localField: 'docReference',
              foreignField: 'docReference',
              as: 'bookingLines',
            },
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.createdDate': { $gte: new Date(startOfMonth), $lte: new Date(endOfMonth) },
            },
          },
          {
            $project: {
              shipperId: '$createdBy',
              consigneeId: '$consigneeID',
              forwarderId: '$forwarderID',
              pickupCountry: '$pickupCountry',
              dropoffCountry: '$dropoffCountry',
              Start: new Date(),
              End: '$bookingLines.modifiedDate',
              hoursStart: '$bookingLines.createdDate',
              hoursEnd: '$bookingLines.modifiedDate',
              months: { $dateDiff: { startDate: '$bookingLines.modifiedDate', endDate: new Date(), unit: 'month' } },
              hours: { $dateDiff: { startDate: '$bookingLines.modifiedDate', endDate: '$bookingLines.createdDate', unit: 'hour' } },
              data: '$bookingLines',
              _id: 0,
            },
          },
        ]);
        // console.log('totalBookings', totalBookings);
        // console.log('totalBookings.length', totalBookings.length);
        if (!totalBookings.length) return response;
        const uniqueForwarders = [...new Set(totalBookings.map((element: any) => element.forwarderId))];
        uniqueForwarders.forEach(item => {
          const totalTime = 0;
          const forwarder = {
            forwarderId: item,
            totalBookingsCount: totalBookings.filter(booking => booking.forwarderId === item).length,
            pendingBookingsCount: totalBookings.filter(booking => booking.data.brStatus === "open").length,
            AvgBookingResponseTimeInHrs: (totalBookings.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
              totalBookings.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (totalBookings.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
                totalBookings.filter(booking => booking.forwarderId === item).length)

          };
          console.log('totalTime', totalTime);
          console.log('forwarder', forwarder);
          forwardersArray.push(forwarder);
        });

        response = forwardersArray;
      }

      return response;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };
  public forwardersResponse = async (username: any, clientroles: any, datefilteron) => {
    console.log('forwardersResponse');
    const userName = username;
    const clientRoles = clientroles;

    let startOfMonth = moment().startOf('month').toISOString();
    let endOfMonth = moment().endOf('month').toISOString();

    const dateFilterOn = datefilteron;

    if (dateFilterOn === 'currentMonth') {
      startOfMonth = moment().startOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last3Months') {
      startOfMonth = moment(startOfMonth).subtract(3, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last6Months') {
      startOfMonth = moment(startOfMonth).subtract(6, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last12Months') {
      startOfMonth = moment(startOfMonth).subtract(12, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else {
      throw new HttpException(400, 'Invalid date filter');
    }

    console.log('startOfMonth', startOfMonth);
    console.log('endOfMonth', endOfMonth);

    try {
      let key: any;
      let totalBookings: any = [];
      const forwardersArray: any = [];
      let response: any = [];

      let currentMonth: any = [];
      let last3Months: any = [];
      let last6Months: any = [];
      let last12Months: any = [];

      let current: any = []
      let threeMonths: any = [];
      let sixMonths: any = [];
      let year: any = [];

      let currentMonthLessThan3hrsShipment: any = 0;
      let last3MonthsLessThan3hrsShipment: any = 0;
      let last6MonthsLessThan3hrsShipment: any = 0;
      let last12MonthsLessThan3hrsShipment: any = 0;

      // if (clientRoles == 'forwarder' || clientRoles == 'carrier') {
      //   if (clientRoles.includes('forwarder')) {
      //     key = 'forwarderID';
      //   }
      //   return response;
      // }

      if (clientRoles === 'consignee' || clientRoles === 'shipper') {
        if (clientRoles.includes('consignee')) {
          key = 'consigneeID';
        }
        if (clientRoles.includes('shipper')) {
          key = 'createdBy';
        }
        // if (clientRoles.includes('forwarder')) {
        //   key = 'forwarderID';
        // }

        current = await bookingRequestModel.aggregate([
          {
            $match: {
              [key]: userName,
            },
          },
          {
            $lookup: {
              from: 'bookingRequestLines',
              let: { "docReference": "$docReference" },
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
                        { '$in': ['$brStatus', ['open']] },
                        {
                          "$gte": [
                            "$createdDate",
                            new Date(new Date().setMonth(new Date().getMonth() - 1))
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              as: 'bookingLines',
            },
          },
          {
            $unwind: '$bookingLines',
          },
          {
            $project: {
              data: "$bookingLines",
              _id: 0
            }
          }
        ]);

        threeMonths = await bookingRequestModel.aggregate([
          {
            $match: {
              [key]: userName,
            },
          },
          {
            $lookup: {
              from: 'bookingRequestLines',
              let: { "docReference": "$docReference" },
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
                        { '$in': ['$brStatus', ['open']] },
                        {
                          "$gte": [
                            "$createdDate",
                            new Date(new Date().setMonth(new Date().getMonth() - 3))
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              as: 'bookingLines',
            },
          },
          {
            $unwind: '$bookingLines',
          },
          {
            $project: {
              data: "$bookingLines",
              _id: 0
            }
          }
        ]);

        sixMonths = await bookingRequestModel.aggregate([
          {
            $match: {
              [key]: userName,
            },
          },
          {
            $lookup: {
              from: 'bookingRequestLines',
              let: { "docReference": "$docReference" },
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
                        { '$in': ['$brStatus', ['open']] },
                        {
                          "$gte": [
                            "$createdDate",
                            new Date(new Date().setMonth(new Date().getMonth() - 6))
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              as: 'bookingLines',
            },
          },
          {
            $unwind: '$bookingLines',
          },
          {
            $project: {
              data: "$bookingLines",
              _id: 0
            }
          }
        ]);

        year = await bookingRequestModel.aggregate([
          {
            $match: {
              [key]: userName,
            },
          },
          {
            $lookup: {
              from: 'bookingRequestLines',
              let: { "docReference": "$docReference" },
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
                        { '$in': ['$brStatus', ['open']] },
                        {
                          "$gte": [
                            "$createdDate",
                            new Date(new Date().setMonth(new Date().getMonth() - 12))
                          ]
                        }
                      ]
                    }
                  }
                }
              ],
              as: 'bookingLines',
            },
          },
          {
            $unwind: '$bookingLines',
          },
          {
            $project: {
              data: "$bookingLines",
              _id: 0
            }
          }
        ]);

        if (current.length > 0) {
          for (let item of current) {
            currentMonth.push(item);
          }

        }
        if (threeMonths.length > 0) {
          for (let item of threeMonths) {
            last3Months.push(item);
          }
        }
        if (sixMonths.length > 0) {
          for (let item of sixMonths) {
            last6Months.push(item);
          }
        }
        if (year.length > 0) {
          for (let item of year) {
            last12Months.push(item);
          }
        }

        //current month data
        for (let elm of currentMonth) {
          var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
          var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
          var difference: any = (date1 - date2) / 60 / 60;
          elm['hours'] = difference
          if (difference < 3) {
            currentMonthLessThan3hrsShipment = currentMonthLessThan3hrsShipment + 1;
          }
        }
        //last 3 month data
        for (let elm of last3Months) {
          var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
          var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
          var difference: any = (date1 - date2) / 60 / 60;
          elm['hours'] = difference
          if (difference < 3) {
            last3MonthsLessThan3hrsShipment = last3MonthsLessThan3hrsShipment + 1;
          }
        }
        //last 6 month data
        for (let elm of last6Months) {
          var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
          var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
          var difference: any = (date1 - date2) / 60 / 60;
          elm['hours'] = difference
          if (difference < 3) {
            last6MonthsLessThan3hrsShipment = last6MonthsLessThan3hrsShipment + 1;
          }
        }
        //last 12 month data
        for (let elm of last12Months) {
          var date1: any = new Date(elm.data.createdDate).getTime() / 1000;
          var date2: any = new Date(elm.data.modifiedDate).getTime() / 1000;
          var difference: any = (date1 - date2) / 60 / 60;
          elm['hours'] = difference
          if (difference < 3) {
            last12MonthsLessThan3hrsShipment = last12MonthsLessThan3hrsShipment + 1;
          }
        }

        let currentMonthlessThan3hrsApprovedShipment = currentMonthLessThan3hrsShipment ? currentMonthLessThan3hrsShipment : 0;
        let last3MonthslessThan3hrsApprovedShipment = last3MonthsLessThan3hrsShipment ? last3MonthsLessThan3hrsShipment : 0;
        let last6MonthslessThan3hrsApprovedShipment = last6MonthsLessThan3hrsShipment ? last6MonthsLessThan3hrsShipment : 0;
        let last12MonthslessThan3hrsApprovedShipment = last12MonthsLessThan3hrsShipment ? last12MonthsLessThan3hrsShipment : 0;
        let pendingBookingsCountArray = [{
          current: currentMonthlessThan3hrsApprovedShipment,
          lastThreeMonths: last3MonthslessThan3hrsApprovedShipment,
          lastSixMonths: last6MonthslessThan3hrsApprovedShipment,
          lastTweleveMonths: last12MonthslessThan3hrsApprovedShipment
        }]
        totalBookings = await bookingRequestModel.aggregate([
          { $match: { [key]: userName } },
          {
            $lookup: {
              from: 'bookingRequestLines',
              localField: 'docReference',
              foreignField: 'docReference',
              as: 'bookingLines',
            },
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.createdDate': { $gte: new Date(startOfMonth), $lte: new Date(endOfMonth) },
              'bookingLines.brStatus': { $in: ['cleared', 'accepted'] }
            }
          },
          {
            $project: {
              shipperId: '$createdBy',
              consigneeId: '$consigneeID',
              forwarderId: '$forwarderID',
              pickupCountry: '$pickupCountry',
              dropoffCountry: '$dropoffCountry',
              Start: new Date(),
              End: '$bookingLines.modifiedDate',
              hoursStart: '$bookingLines.createdDate',
              hoursEnd: '$bookingLines.modifiedDate',
              months: { $dateDiff: { startDate: '$bookingLines.modifiedDate', endDate: new Date(), unit: 'month' } },
              hours: { $dateDiff: { startDate: '$bookingLines.modifiedDate', endDate: '$bookingLines.createdDate', unit: 'hour' } },
              data: '$bookingLines',
              _id: 0,
            },
          },
        ]);
        // console.log('totalBookings', totalBookings);
        // console.log('totalBookings.length', totalBookings.length);
        if (!totalBookings.length) return response;

        const uniqueForwarders = [...new Set(totalBookings.map((element: any) => element.forwarderId))];
        uniqueForwarders.forEach(item => {
          const totalTime = 0;
          const forwarder = {
            forwarderId: item,
            totalBookingsCount: totalBookings.filter(booking => booking.forwarderId === item).length,
            pendingBookingsCount: pendingBookingsCountArray,
            AvgBookingResponseTimeInHrs:
              (totalBookings.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
                totalBookings.filter(booking => booking.forwarderId === item).length) < 0 ? 0 : (totalBookings.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
                  totalBookings.filter(booking => booking.forwarderId === item).length),
          };
          console.log('totalTime', totalTime);
          console.log('forwarder', forwarder);
          forwardersArray.push(forwarder);
        });

        response = forwardersArray;
      }
      return response;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };
  public carriersResponse = async (username: any, clientroles: any, datefilteron) => {
    console.log('carriersResponse');
    const userName = username;
    const clientRoles = clientroles;

    let startOfMonth = moment().startOf('month').toISOString();
    let endOfMonth = moment().endOf('month').toISOString();

    const dateFilterOn = datefilteron;

    if (dateFilterOn === 'currentMonth') {
      startOfMonth = moment().startOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last3Months') {
      startOfMonth = moment(startOfMonth).subtract(3, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last6Months') {
      startOfMonth = moment(startOfMonth).subtract(6, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last12Months') {
      startOfMonth = moment(startOfMonth).subtract(12, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else {
      throw new HttpException(400, 'Invalid date filter');
    }

    console.log('startOfMonth', startOfMonth);
    console.log('endOfMonth', endOfMonth);

    try {
      let key: any;
      const carriersArray: any = [];
      let response: any = [];

      if (clientRoles == 'carrier') {
        return response;
      }

      if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
        console.log('login user');
        if (clientRoles.includes('consignee')) {
          key = 'consigneeId';
        } else if (clientRoles.includes('shipper')) {
          key = 'shipperId';
        } else if (clientRoles.includes('forwarder')) {
          key = 'createdBy';
        }

        const carrierBookingsData = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName } },

          {
            $lookup: {
              from: 'carrierBookingLines',
              localField: 'docReference',
              foreignField: 'docReference',
              as: 'carrierLines',
            },
          },
          {
            $unwind: '$carrierLines',
          },
          {
            $match: {
              'carrierLines.createdDate': { $gte: new Date(startOfMonth), $lte: new Date(endOfMonth) },
              'carrierLines.brStatus': { $in: ['cleared', 'accepted'] }
            },
          },
          {
            $project: {
              shipperId: '$shipperId',
              consigneeId: '$consigneeId',
              forwarderId: '$createdBy',
              carrierId: '$carrierId',
              pickupCountry: '$pickupCountry',
              dropoffCountry: '$dropoffCountry',
              Start: new Date(),
              End: '$carrierLines.modifiedDate',
              hoursStart: '$carrierLines.createdDate',
              hoursEnd: '$carrierLines.modifiedDate',
              months: { $dateDiff: { startDate: '$carrierLines.modifiedDate', endDate: new Date(), unit: 'month' } },
              hours: { $dateDiff: { startDate: '$carrierLines.modifiedDate', endDate: '$carrierLines.createdDate', unit: 'hour' } },
              data: '$carrierLines',
              _id: 0,
            },
          },
        ]);

        if (!carrierBookingsData.length) return response;
        const uniqueCarriers = [...new Set(carrierBookingsData.map((element: any) => element.carrierId))];
        uniqueCarriers.forEach(item => {
          const totalTime = 0;
          const carrier = {
            carrierId: item,
            totalBookingsCount: carrierBookingsData.filter(booking => booking.carrierId === item).length,
            AvgBookingResponseTimeInHrs:
              (carrierBookingsData.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
                carrierBookingsData.filter(booking => booking.carrierId === item).length) < 0 ? 0 : (carrierBookingsData.reduce((accumulator, currentValue) => accumulator + currentValue.hours, totalTime) /
                  carrierBookingsData.filter(booking => booking.carrierId === item).length),
          };

          carriersArray.push(carrier);
        });

        response = carriersArray;
      }
      return response;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };
  public forwardersPendingBookings = async (username: any, clientroles: any, datefilteron) => {
    console.log('forwardersPendingBookings');

    // currently we are showing fwd response only for shipper and consignee
    console.log('forwardersTotalBookings');
    const userName = username;
    const clientRoles = clientroles;

    let startOfMonth = moment().startOf('month').toISOString();
    let endOfMonth = moment().endOf('month').toISOString();

    const dateFilterOn = datefilteron;

    if (dateFilterOn === 'currentMonth') {
      startOfMonth = moment().startOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last3Months') {
      startOfMonth = moment(startOfMonth).subtract(3, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last6Months') {
      startOfMonth = moment(startOfMonth).subtract(6, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last12Months') {
      startOfMonth = moment(startOfMonth).subtract(12, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else {
      throw new HttpException(400, 'Invalid date filter');
    }

    console.log('startOfMonth', startOfMonth);
    console.log('endOfMonth', endOfMonth);

    try {
      let key: any;
      const forwardersArray: any = [];
      let response: any = [];

      if (clientRoles == 'forwarder' || clientRoles == 'carrier') {
        return response;
      }

      if (clientRoles === 'consignee' || clientRoles === 'shipper') {
        if (clientRoles.includes('consignee')) {
          key = 'consigneeID';
        } else if (clientRoles.includes('shipper')) {
          key = 'createdBy';
        }

        const totalPendingBookings = await bookingRequestModel.aggregate([
          { $match: { [key]: userName } },
          {
            $lookup: {
              from: 'bookingRequestLines',
              localField: 'docReference',
              foreignField: 'docReference',
              as: 'bookingLines',
            },
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.createdDate': { $gte: new Date(startOfMonth), $lte: new Date(endOfMonth) },
            },
          },
          {
            $project: {
              shipperId: '$createdBy',
              consigneeId: '$consigneeID',
              forwarderId: '$forwarderID',
              pickupCountry: '$pickupCountry',
              dropoffCountry: '$dropoffCountry',
              Start: new Date(),
              End: '$bookingLines.modifiedDate',
              hoursStart: '$bookingLines.createdDate',
              hoursEnd: '$bookingLines.modifiedDate',
              months: { $dateDiff: { startDate: '$bookingLines.modifiedDate', endDate: new Date(), unit: 'month' } },
              hours: { $dateDiff: { startDate: '$bookingLines.createdDate', endDate: '$bookingLines.modifiedDate', unit: 'hour' } },
              data: '$bookingLines',
              _id: 0,
            },
          },
        ]);

        if (!totalPendingBookings.length) return response;
        const uniqueForwarders = [...new Set(totalPendingBookings.map((element: any) => element.forwarderId))];
        uniqueForwarders.forEach(item => {
          // const totalTime = 0;
          const forwarder = {
            forwarderId: item,
            totalPendingBookingsCount: totalPendingBookings.filter(booking => booking.forwarderId === item).length,
          };
          forwardersArray.push(forwarder);
        });
        response = forwardersArray;
      }

      /*
        // currently we are showing fwd response only for shipper and consignee
        if (clientRoles === 'forwarder') {
          key = 'createdBy';
  
          let totalBookingsCount = 0;
  
          totalBookings = await carrierBookingLinesModel.aggregate([
            {
              $match: {
                [key]: userName,
              },
            },
          ]);
          if (!totalBookings.length) return response;
          totalBookings.forEach(function (x) {
            carriers[x.carrierId] = (carriers[x.carrierId] || 0) + 1;
          });
          for (const key in carriers) {
            totalBookings.map(item => {
              if (item.carrierId === key) {
                totalBookingsCount = totalBookingsCount + 1;
              }
            });
            const carrier = {
              carrierId: key,
              totalBookingsCount: totalBookingsCount,
            };
            carriersArray.push(carrier);
          }
          response = carriersArray;
        }
        if (clientRoles == 'carrier') {
          key = 'carrierId';
  
          let totalBookingsCount = 0;
  
          totalBookings = await carrierBookingLinesModel.aggregate([
            {
              $match: {
                [key]: userName,
              },
            },
          ]);
          if (!totalBookings.length) return response;
          totalBookings.forEach(function (x) {
            forwarders[x.createdBy] = (forwarders[x.createdBy] || 0) + 1;
          });
          for (const key in forwarders) {
            totalBookings.map(item => {
              if (item.createdBy === key) {
                totalBookingsCount = totalBookingsCount + 1;
              }
            });
            const forwarder = {
              forwarderId: key,
              totalBookingsCount: totalBookingsCount,
            };
            forwardersArray.push(forwarder);
          }
          response = forwardersArray;
        }
        */

      return response;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };
  public forwardersResponseInThreeHr = async (username: any, clientroles: any, datefilteron) => {
    console.log('forwardersResponseInThreeHr');
    const userName = username;
    const clientRoles = clientroles;
    let startOfMonth = moment().startOf('month').toISOString();
    let endOfMonth = moment().endOf('month').toISOString();

    const dateFilterOn = datefilteron;

    if (dateFilterOn === 'currentMonth') {
      startOfMonth = moment().startOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last3Months') {
      startOfMonth = moment(startOfMonth).subtract(3, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last6Months') {
      startOfMonth = moment(startOfMonth).subtract(6, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last12Months') {
      startOfMonth = moment(startOfMonth).subtract(12, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else {
      throw new HttpException(400, 'Invalid date filter');
    }

    console.log('startOfMonth', startOfMonth);
    console.log('endOfMonth', endOfMonth);

    try {
      let key: any;
      let totalBookings: any = [];
      const forwardersArray: any = [];
      let response: any = [];
      if (clientRoles == 'forwarder' || clientRoles == 'carrier') {
        return response;
      }
      if (clientRoles === 'consignee' || clientRoles === 'shipper') {
        if (clientRoles.includes('consignee')) {
          key = 'consigneeID';
        } else if (clientRoles.includes('shipper')) {
          key = 'createdBy';
        }
        totalBookings = await bookingRequestModel.aggregate([
          { $match: { [key]: userName } },
          {
            $lookup: {
              from: 'bookingRequestLines',
              localField: 'docReference',
              foreignField: 'docReference',
              as: 'bookingLines',
            },
          },
          { $unwind: '$bookingLines' },
          {
            $match: {
              'bookingLines.createdDate': { $gte: new Date(startOfMonth), $lte: new Date(endOfMonth) },
            },
          },
          {
            $project: {
              shipperId: '$createdBy',
              consigneeId: '$consigneeID',
              forwarderId: '$forwarderID',
              pickupCountry: '$pickupCountry',
              dropoffCountry: '$dropoffCountry',
              Start: new Date(),
              End: '$bookingLines.modifiedDate',
              hoursStart: '$bookingLines.createdDate',
              hoursEnd: '$bookingLines.modifiedDate',
              months: { $dateDiff: { startDate: '$bookingLines.modifiedDate', endDate: new Date(), unit: 'month' } },
              hours: { $dateDiff: { startDate: '$bookingLines.createdDate', endDate: '$bookingLines.modifiedDate', unit: 'hour' } },
              data: '$bookingLines',
              _id: 0,
            },
          },
        ]);
        // console.log('totalBookings', totalBookings);
        // console.log('totalBookings.length', totalBookings.length);
        if (!totalBookings.length) return response;
        const uniqueForwarders = [...new Set(totalBookings.map((element: any) => element.forwarderId))];
        uniqueForwarders.forEach(item => {
          const forwarder = {
            forwarderId: item,
            totalBookingsCount: totalBookings.filter(booking => booking.forwarderId === item).length,
            lessThan3HrApprovedPercentage:
              (totalBookings.filter(booking => booking.hours < 3).length / totalBookings.filter(booking => booking.forwarderId === item).length) *
              100,
          };
          forwardersArray.push(forwarder);
        });
        response = forwardersArray;
      }
      return response;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };
  public carriersResponseInThreeHr = async (username: any, clientroles: any, datefilteron) => {
    console.log('carriersResponseInThreeHr');
    const userName = username;
    const clientRoles = clientroles;

    let startOfMonth = moment().startOf('month').toISOString();
    let endOfMonth = moment().endOf('month').toISOString();

    const dateFilterOn = datefilteron;

    if (dateFilterOn === 'currentMonth') {
      startOfMonth = moment().startOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last3Months') {
      startOfMonth = moment(startOfMonth).subtract(3, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last6Months') {
      startOfMonth = moment(startOfMonth).subtract(6, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else if (dateFilterOn === 'last12Months') {
      startOfMonth = moment(startOfMonth).subtract(12, 'months').endOf('month').toISOString();
      endOfMonth = moment().endOf('month').toISOString();
    } else {
      throw new HttpException(400, 'Invalid date filter');
    }

    console.log('startOfMonth', startOfMonth);
    console.log('endOfMonth', endOfMonth);

    try {
      let key: any;
      const carriersArray: any = [];
      let response: any = [];

      if (clientRoles == 'carrier') {
        return response;
      }

      if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
        console.log('login user');
        if (clientRoles.includes('consignee')) {
          key = 'consigneeId';
        } else if (clientRoles.includes('shipper')) {
          key = 'shipperId';
        } else if (clientRoles.includes('forwarder')) {
          key = 'createdBy';
        }

        const carrierBookingsData = await carrierBookingsModel.aggregate([
          { $match: { [key]: userName } },

          {
            $lookup: {
              from: 'carrierBookingLines',
              localField: 'docReference',
              foreignField: 'docReference',
              as: 'carrierLines',
            },
          },
          {
            $unwind: '$carrierLines',
          },
          {
            $match: {
              'carrierLines.createdDate': { $gte: new Date(startOfMonth), $lte: new Date(endOfMonth) },
            },
          },
          {
            $project: {
              shipperId: '$shipperId',
              consigneeId: '$consigneeId',
              forwarderId: '$createdBy',
              carrierId: '$carrierId',
              pickupCountry: '$pickupCountry',
              dropoffCountry: '$dropoffCountry',
              Start: new Date(),
              End: '$carrierLines.modifiedDate',
              hoursStart: '$carrierLines.createdDate',
              hoursEnd: '$carrierLines.modifiedDate',
              months: { $dateDiff: { startDate: '$carrierLines.modifiedDate', endDate: new Date(), unit: 'month' } },
              hours: { $dateDiff: { startDate: '$carrierLines.createdDate', endDate: '$carrierLines.modifiedDate', unit: 'hour' } },
              data: '$carrierLines',
              _id: 0,
            },
          },
        ]);

        if (!carrierBookingsData.length) return response;
        const uniqueCarriers = [...new Set(carrierBookingsData.map((element: any) => element.carrierId))];
        uniqueCarriers.forEach(item => {
          const carrier = {
            carrierId: item,
            totalBookingsCount: carrierBookingsData.filter(booking => booking.carrierId === item).length,
            lessThan3HrApprovedPercentage:
              (carrierBookingsData.filter(booking => booking.hours < 3).length /
                carrierBookingsData.filter(booking => booking.carrierId === item).length) *
              100,
          };

          carriersArray.push(carrier);
        });

        response = carriersArray;
      }
      return response;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public forwardersResponseMonthTrend = async (username: any, clientroles: any) => {
    console.log('forwardersResponseMonthTrend');
    const userName = username;
    const clientRoles = clientroles;
    try {
      let key: any;
      let bookingRequestsData: any = [];

      let lessThan3HrApprovedCountMomCurMon = 0;
      let avgTimeCountMomCurMon = 0;

      let lessThan3HrApprovedCountMomLastMon = 0;
      let avgTimeCountMomLastMon = 0;

      let lessThan3HrApprovedCountMomLast2Mon = 0;
      let avgTimeCountMomLast2Mon = 0;

      let lessThan3HrApprovedCountMomLast3Mon = 0;
      let avgTimeCountMomLast3Mon = 0;

      let lessThan3HrApprovedCountMomLast4Mon = 0;
      let avgTimeCountMomLast4Mon = 0;

      let lessThan3HrApprovedCountMomLast5Mon = 0;
      let avgTimeCountMomLast5Mon = 0;

      let lessThan3HrApprovedCountMomLast6Mon = 0;
      let avgTimeCountMomLast6Mon = 0;

      let lessThan3HrApprovedCountMomLast7Mon = 0;
      let avgTimeCountMomLast7Mon = 0;

      let lessThan3HrApprovedCountMomLast8Mon = 0;
      let avgTimeCountMomLast8Mon = 0;

      let lessThan3HrApprovedCountMomLast9Mon = 0;
      let avgTimeCountMomLast9Mon = 0;

      let lessThan3HrApprovedCountMomLast10Mon = 0;
      let avgTimeCountMomLast10Mon = 0;

      let lessThan3HrApprovedCountMomLast11Mon = 0;
      let avgTimeCountMomLast11Mon = 0;

      const currentMonthName = moment().format('MMMM');
      const previousMonthName = moment().subtract(1, 'month').format('MMMM');
      const last2MonthName = moment().subtract(2, 'month').format('MMMM');
      const last3MonthName = moment().subtract(3, 'month').format('MMMM');
      const last4MonthName = moment().subtract(4, 'month').format('MMMM');
      const last5MonthName = moment().subtract(5, 'month').format('MMMM');
      const last6MonthName = moment().subtract(6, 'month').format('MMMM');
      const last7MonthName = moment().subtract(7, 'month').format('MMMM');
      const last8MonthName = moment().subtract(8, 'month').format('MMMM');
      const last9MonthName = moment().subtract(9, 'month').format('MMMM');
      const last10MonthName = moment().subtract(10, 'month').format('MMMM');
      const last11MonthName = moment().subtract(11, 'month').format('MMMM');

      const resArray: any = [];

      if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
        if (clientRoles.includes('consignee')) {
          key = 'consigneeID';
        } else if (clientRoles.includes('shipper')) {
          key = 'createdBy';
        } else if (clientRoles.includes('forwarder')) {
          key = 'forwarderID';
        }
      } else {
        return resArray;
      }
      bookingRequestsData = await bookingRequestModel.aggregate([
        { $match: { [key]: userName } },
        {
          $lookup: {
            from: 'bookingRequestLines',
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
            as: 'bookingLines',
          },
        },
        {
          $unwind: '$bookingLines',
        },
        { $match: { 'bookingLines.brStatus': { $in: ['cleared', 'accepted'] } } },
        {
          $project: {
            shipperId: '$createdBy',
            consigneeId: '$consigneeID',
            forwarderId: '$forwarderID',
            pickupCountry: '$pickupCountry',
            dropoffCountry: '$dropoffCountry',
            Start: new Date(),
            End: '$bookingLines.modifiedDate',
            hoursStart: '$bookingLines.createdDate',
            hoursEnd: '$bookingLines.modifiedDate',
            monthName: { $month: '$bookingLines.modifiedDate' },
            months: { $dateDiff: { startDate: '$bookingLines.modifiedDate', endDate: new Date(), unit: 'month' } },
            hours: { $dateDiff: { startDate: '$bookingLines.createdDate', endDate: '$bookingLines.modifiedDate', unit: 'hour' } },
            data: '$bookingLines',
            _id: 0,
          },
        },
      ]);
      // console.log('bookingRequestsData', bookingRequestsData);
      console.log('bookingRequestsData.length', bookingRequestsData.length);
      bookingRequestsData.map(item => {
        if (item.months == 0) {
          avgTimeCountMomCurMon = avgTimeCountMomCurMon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomCurMon = lessThan3HrApprovedCountMomCurMon + 1;
          }
        }
        if (item.months == 1) {
          avgTimeCountMomLastMon = avgTimeCountMomLastMon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLastMon = lessThan3HrApprovedCountMomLastMon + 1;
          }
        }
        if (item.months == 2) {
          avgTimeCountMomLast2Mon = avgTimeCountMomLast2Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast2Mon = lessThan3HrApprovedCountMomLast2Mon + 1;
          }
        }
        if (item.months == 3) {
          avgTimeCountMomLast3Mon = avgTimeCountMomLast3Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast3Mon = lessThan3HrApprovedCountMomLast3Mon + 1;
          }
        }
        if (item.months == 4) {
          avgTimeCountMomLast4Mon = avgTimeCountMomLast4Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast4Mon = lessThan3HrApprovedCountMomLast4Mon + 1;
          }
        }
        if (item.months == 5) {
          avgTimeCountMomLast5Mon = avgTimeCountMomLast5Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast5Mon = lessThan3HrApprovedCountMomLast5Mon + 1;
          }
        }
        if (item.months == 6) {
          avgTimeCountMomLast6Mon = avgTimeCountMomLast6Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast6Mon = lessThan3HrApprovedCountMomLast6Mon + 1;
          }
        }
        if (item.months == 7) {
          avgTimeCountMomLast7Mon = avgTimeCountMomLast7Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast7Mon = lessThan3HrApprovedCountMomLast7Mon + 1;
          }
        }
        if (item.months == 8) {
          avgTimeCountMomLast8Mon = avgTimeCountMomLast8Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast8Mon = lessThan3HrApprovedCountMomLast8Mon + 1;
          }
        }
        if (item.months == 9) {
          avgTimeCountMomLast9Mon = avgTimeCountMomLast9Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast9Mon = lessThan3HrApprovedCountMomLast9Mon + 1;
          }
        }
        if (item.months == 10) {
          avgTimeCountMomLast10Mon = avgTimeCountMomLast10Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast10Mon = lessThan3HrApprovedCountMomLast10Mon + 1;
          }
        }
        if (item.months == 11) {
          avgTimeCountMomLast11Mon = avgTimeCountMomLast11Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast11Mon = lessThan3HrApprovedCountMomLast11Mon + 1;
          }
        }
      });
      const response = {
        currentMonth: {
          month: currentMonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomCurMon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomCurMon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomCurMon / bookingRequestsData.length ? avgTimeCountMomCurMon / bookingRequestsData.length : 0,
        },
        lastMonth: {
          month: previousMonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLastMon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLastMon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLastMon / bookingRequestsData.length ? avgTimeCountMomLastMon / bookingRequestsData.length : 0,
        },
        last2Month: {
          month: last2MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast2Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast2Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast2Mon / bookingRequestsData.length ? avgTimeCountMomLast2Mon / bookingRequestsData.length : 0,
        },
        last3Month: {
          month: last3MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast3Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast3Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast3Mon / bookingRequestsData.length ? avgTimeCountMomLast3Mon / bookingRequestsData.length : 0,
        },
        last4Month: {
          month: last4MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast4Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast4Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast4Mon / bookingRequestsData.length ? avgTimeCountMomLast4Mon / bookingRequestsData.length : 0,
        },
        last5Month: {
          month: last5MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast5Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast5Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast5Mon / bookingRequestsData.length ? avgTimeCountMomLast5Mon / bookingRequestsData.length : 0,
        },
        last6Month: {
          month: last6MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast6Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast6Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast6Mon / bookingRequestsData.length ? avgTimeCountMomLast6Mon / bookingRequestsData.length : 0,
        },
        last7Month: {
          month: last7MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast7Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast7Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast7Mon / bookingRequestsData.length ? avgTimeCountMomLast7Mon / bookingRequestsData.length : 0,
        },
        last8Month: {
          month: last8MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast8Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast8Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast8Mon / bookingRequestsData.length ? avgTimeCountMomLast8Mon / bookingRequestsData.length : 0,
        },
        last9Month: {
          month: last9MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast9Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast9Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast9Mon / bookingRequestsData.length ? avgTimeCountMomLast9Mon / bookingRequestsData.length : 0,
        },
        last10Month: {
          month: last10MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast10Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast10Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast10Mon / bookingRequestsData.length ? avgTimeCountMomLast10Mon / bookingRequestsData.length : 0,
        },
        last11Month: {
          month: last11MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast11Mon / bookingRequestsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast11Mon / bookingRequestsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast11Mon / bookingRequestsData.length ? avgTimeCountMomLast11Mon / bookingRequestsData.length : 0,
        },
      };
      for (const key in response) {
        resArray.push(response[key]);
      }
      return resArray;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public carriersResponseMonthTrend = async (username: any, clientroles: any) => {
    const userName = username;
    const clientRoles = clientroles;

    try {
      let key: any;
      let carrierBookingsData: any = [];

      let lessThan3HrApprovedCountMomCurMon = 0;
      let avgTimeCountMomCurMon = 0;

      let lessThan3HrApprovedCountMomLastMon = 0;
      let avgTimeCountMomLastMon = 0;

      let lessThan3HrApprovedCountMomLast2Mon = 0;
      let avgTimeCountMomLast2Mon = 0;

      let lessThan3HrApprovedCountMomLast3Mon = 0;
      let avgTimeCountMomLast3Mon = 0;

      let lessThan3HrApprovedCountMomLast4Mon = 0;
      let avgTimeCountMomLast4Mon = 0;

      let lessThan3HrApprovedCountMomLast5Mon = 0;
      let avgTimeCountMomLast5Mon = 0;

      let lessThan3HrApprovedCountMomLast6Mon = 0;
      let avgTimeCountMomLast6Mon = 0;

      let lessThan3HrApprovedCountMomLast7Mon = 0;
      let avgTimeCountMomLast7Mon = 0;

      let lessThan3HrApprovedCountMomLast8Mon = 0;
      let avgTimeCountMomLast8Mon = 0;

      let lessThan3HrApprovedCountMomLast9Mon = 0;
      let avgTimeCountMomLast9Mon = 0;

      let lessThan3HrApprovedCountMomLast10Mon = 0;
      let avgTimeCountMomLast10Mon = 0;

      let lessThan3HrApprovedCountMomLast11Mon = 0;
      let avgTimeCountMomLast11Mon = 0;

      const currentMonthName = moment().format('MMMM');
      const previousMonthName = moment().subtract(1, 'month').format('MMMM');
      const last2MonthName = moment().subtract(2, 'month').format('MMMM');
      const last3MonthName = moment().subtract(3, 'month').format('MMMM');
      const last4MonthName = moment().subtract(4, 'month').format('MMMM');
      const last5MonthName = moment().subtract(5, 'month').format('MMMM');
      const last6MonthName = moment().subtract(6, 'month').format('MMMM');
      const last7MonthName = moment().subtract(7, 'month').format('MMMM');
      const last8MonthName = moment().subtract(8, 'month').format('MMMM');
      const last9MonthName = moment().subtract(9, 'month').format('MMMM');
      const last10MonthName = moment().subtract(10, 'month').format('MMMM');
      const last11MonthName = moment().subtract(11, 'month').format('MMMM');

      const resArray: any = [];

      if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder' || clientRoles == 'carrier') {
        console.log('login user');
        if (clientRoles.includes('consignee')) {
          key = 'consigneeId';
        } else if (clientRoles.includes('shipper')) {
          key = 'shipperId';
        } else if (clientRoles.includes('forwarder')) {
          key = 'createdBy';
        } else if (clientRoles.includes('carrier')) {
          key = 'carrierId';
        }
      }

      carrierBookingsData = await carrierBookingsModel.aggregate([
        { $match: { [key]: userName } },

        {
          $lookup: {
            from: 'carrierBookingLines',
            localField: 'docReference',
            foreignField: 'docReference',
            as: 'carrierLines',
          },
        },
        {
          $unwind: '$carrierLines',
        },
        { $match: { 'carrierLines.brStatus': { $in: ['cleared', 'accepted'] } } },
        {
          $project: {
            shipperId: '$shipperId',
            consigneeId: '$consigneeId',
            forwarderId: '$createdBy',
            carrierId: '$carrierId',
            pickupCountry: '$pickupCountry',
            dropoffCountry: '$dropoffCountry',
            Start: new Date(),
            End: '$carrierLines.modifiedDate',
            hoursStart: '$carrierLines.createdDate',
            hoursEnd: '$carrierLines.modifiedDate',
            months: { $dateDiff: { startDate: '$carrierLines.modifiedDate', endDate: new Date(), unit: 'month' } },
            hours: { $dateDiff: { startDate: '$carrierLines.createdDate', endDate: '$carrierLines.modifiedDate', unit: 'hour' } },
            data: '$carrierLines',
            _id: 0,
          },
        },
      ]);

      // console.log('carrierBookingsData', carrierBookingsData);
      console.log('carrierBookingsData.length', carrierBookingsData);

      carrierBookingsData.map(item => {
        if (item.months == 0) {
          avgTimeCountMomCurMon = avgTimeCountMomCurMon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomCurMon = lessThan3HrApprovedCountMomCurMon + 1;
          }
        }
        if (item.months == 1) {
          avgTimeCountMomLastMon = avgTimeCountMomLastMon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLastMon = lessThan3HrApprovedCountMomLastMon + 1;
          }
        }
        if (item.months == 2) {
          avgTimeCountMomLast2Mon = avgTimeCountMomLast2Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast2Mon = lessThan3HrApprovedCountMomLast2Mon + 1;
          }
        }
        if (item.months == 3) {
          avgTimeCountMomLast3Mon = avgTimeCountMomLast3Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast3Mon = lessThan3HrApprovedCountMomLast3Mon + 1;
          }
        }
        if (item.months == 4) {
          avgTimeCountMomLast4Mon = avgTimeCountMomLast4Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast4Mon = lessThan3HrApprovedCountMomLast4Mon + 1;
          }
        }
        if (item.months == 5) {
          avgTimeCountMomLast5Mon = avgTimeCountMomLast5Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast5Mon = lessThan3HrApprovedCountMomLast5Mon + 1;
          }
        }
        if (item.months == 6) {
          avgTimeCountMomLast6Mon = avgTimeCountMomLast6Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast6Mon = lessThan3HrApprovedCountMomLast6Mon + 1;
          }
        }
        if (item.months == 7) {
          avgTimeCountMomLast7Mon = avgTimeCountMomLast7Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast7Mon = lessThan3HrApprovedCountMomLast7Mon + 1;
          }
        }
        if (item.months == 8) {
          avgTimeCountMomLast8Mon = avgTimeCountMomLast8Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast8Mon = lessThan3HrApprovedCountMomLast8Mon + 1;
          }
        }
        if (item.months == 9) {
          avgTimeCountMomLast9Mon = avgTimeCountMomLast9Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast9Mon = lessThan3HrApprovedCountMomLast9Mon + 1;
          }
        }
        if (item.months == 10) {
          avgTimeCountMomLast10Mon = avgTimeCountMomLast10Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast10Mon = lessThan3HrApprovedCountMomLast10Mon + 1;
          }
        }
        if (item.months == 11) {
          avgTimeCountMomLast11Mon = avgTimeCountMomLast11Mon + item.hours;
          if (item.hours < 3) {
            lessThan3HrApprovedCountMomLast11Mon = lessThan3HrApprovedCountMomLast11Mon + 1;
          }
        }
      });

      const response = {
        currentMonth: {
          month: currentMonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomCurMon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomCurMon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomCurMon / carrierBookingsData.length ? avgTimeCountMomCurMon / carrierBookingsData.length : 0,
        },
        lastMonth: {
          month: previousMonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLastMon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLastMon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLastMon / carrierBookingsData.length ? avgTimeCountMomLastMon / carrierBookingsData.length : 0,
        },
        last2Month: {
          month: last2MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast2Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast2Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast2Mon / carrierBookingsData.length ? avgTimeCountMomLast2Mon / carrierBookingsData.length : 0,
        },
        last3Month: {
          month: last3MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast3Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast3Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast3Mon / carrierBookingsData.length ? avgTimeCountMomLast3Mon / carrierBookingsData.length : 0,
        },
        last4Month: {
          month: last4MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast4Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast4Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast4Mon / carrierBookingsData.length ? avgTimeCountMomLast4Mon / carrierBookingsData.length : 0,
        },
        last5Month: {
          month: last5MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast5Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast5Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast5Mon / carrierBookingsData.length ? avgTimeCountMomLast5Mon / carrierBookingsData.length : 0,
        },
        last6Month: {
          month: last6MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast6Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast6Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast6Mon / carrierBookingsData.length ? avgTimeCountMomLast6Mon / carrierBookingsData.length : 0,
        },
        last7Month: {
          month: last7MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast7Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast7Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast7Mon / carrierBookingsData.length ? avgTimeCountMomLast7Mon / carrierBookingsData.length : 0,
        },
        last8Month: {
          month: last8MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast8Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast8Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast8Mon / carrierBookingsData.length ? avgTimeCountMomLast8Mon / carrierBookingsData.length : 0,
        },
        last9Month: {
          month: last9MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast9Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast9Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast9Mon / carrierBookingsData.length ? avgTimeCountMomLast9Mon / carrierBookingsData.length : 0,
        },
        last10Month: {
          month: last10MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast10Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast10Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast10Mon / carrierBookingsData.length ? avgTimeCountMomLast10Mon / carrierBookingsData.length : 0,
        },
        last11Month: {
          month: last11MonthName,
          lessThan3HrApprovedPercentage:
            (lessThan3HrApprovedCountMomLast11Mon / carrierBookingsData.length) * 100
              ? (lessThan3HrApprovedCountMomLast11Mon / carrierBookingsData.length) * 100
              : 0,
          avgTimeCount: avgTimeCountMomLast11Mon / carrierBookingsData.length ? avgTimeCountMomLast11Mon / carrierBookingsData.length : 0,
        },
      };

      for (const key in response) {
        resArray.push(response[key]);
      }
      return resArray;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };





  public getBookingRequestInsights = async (username: any, clientroles: any) => {
    try {
      console.log('getBookingRequestInsights called....')
      const userName = username;
      const clientRoles = clientroles;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeID';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'createdBy';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'forwarderID';
      //   }
      // } else {
      //   return [];
      // }

      // key = 'createdBy';
      key = 'authorizedUserIds';

      let lastTwelveMonthDate = new Date(new Date().setMonth(new Date().getMonth() - 11))
      let lastSixMonthDate = new Date(new Date().setMonth(new Date().getMonth() - 5))
      let lastThreeMonthDate = new Date(new Date().setMonth(new Date().getMonth() - 2))
      let currentMonthDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      return await bookingRequestModel.aggregate([
        {
          $match: {
            [key]: userName,
            createdDate: { $gte: lastTwelveMonthDate }
          }
        },
        {
          $lookup: {
            from: 'bookingRequestLines',
            let: {
              "docReference": "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $gte: [
                          "$createdDate",
                          lastTwelveMonthDate
                        ]
                      },
                    ]
                  }
                }
              },
              {
                $addFields: {
                  modifiedDate: {
                    $add: [
                      "$modifiedDate",
                      { $multiply: [5, 60, 60, 1000] }, // 5 hours in milliseconds
                      { $multiply: [30, 60, 1000] } // 30 minutes in milliseconds
                    ]
                  }
                }
              },
              {
                $addFields: {
                  bookingRespTime: {
                    $divide: [
                      { $subtract: ['$modifiedDate', '$createdDate'] },
                      3600000
                    ]
                  }
                }
              },
            ], as: 'bookingLines'
          }
        },
        {
          $unwind: '$bookingLines'
        },
        {
          $facet: {
            yearData: [
              {
                $match: {
                  'bookingLines.createdDate': { $gte: lastTwelveMonthDate }
                }
              },
              {
                $group: {
                  _id: null,
                  totalBookingCount: {
                    $sum: 1
                  },
                  pendingBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$bookingLines.brStatus', 'open']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$bookingLines.brStatus', ['cleared', 'accepted']]
                        },
                        1, 0
                      ]
                    }
                  },
                  rejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$bookingLines.brStatus', 'rejected']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedAndRejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$bookingLines.brStatus', ['cleared', 'accepted', 'rejected']]
                        },
                        1, 0
                      ]
                    }
                  },
                  bookingRespLessThan3hrs: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            {
                              $lte: ['$bookingLines.bookingRespTime', 3]
                            },
                            {
                              $ne: ['$bookingLines.brStatus', 'open']
                            }
                          ]
                        },
                        1, 0
                      ]
                    }
                  },
                  avgBookingRespTime: {
                    $sum: {
                      $cond: [
                        {
                          $ne: ['$bookingLines.brStatus', 'open']
                        },
                        '$bookingLines.bookingRespTime', 0
                      ]
                    }
                  }

                }
              },
              {
                $addFields: {
                  avgBookingRespTime: {
                    $divide: [
                      '$avgBookingRespTime',
                      {
                        $cond: [
                          {
                            $eq: ['$acceptedAndRejectedBookingsCount', 0]
                          },
                          1, '$acceptedAndRejectedBookingsCount'
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            halfYearData: [
              {
                $match: {
                  'bookingLines.createdDate': { $gte: lastSixMonthDate }
                }
              },
              {
                $group: {
                  _id: null,
                  totalBookingCount: {
                    $sum: 1
                  },
                  pendingBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$bookingLines.brStatus', 'open']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$bookingLines.brStatus', ['cleared', 'accepted']]
                        },
                        1, 0
                      ]
                    }
                  },
                  rejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$bookingLines.brStatus', 'rejected']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedAndRejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$bookingLines.brStatus', ['cleared', 'accepted', 'rejected']]
                        },
                        1, 0
                      ]
                    }
                  },
                  bookingRespLessThan3hrs: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            {
                              $lte: ['$bookingLines.bookingRespTime', 3]
                            },
                            {
                              $ne: ['$bookingLines.brStatus', 'open']
                            }
                          ]
                        },
                        1, 0
                      ]
                    }
                  },
                  avgBookingRespTime: {
                    $sum: {
                      $cond: [
                        {
                          $ne: ['$bookingLines.brStatus', 'open']
                        },
                        '$bookingLines.bookingRespTime', 0
                      ]
                    }
                  }

                }
              },
              {
                $addFields: {
                  avgBookingRespTime: {
                    $divide: [
                      '$avgBookingRespTime',
                      {
                        $cond: [
                          {
                            $eq: ['$acceptedAndRejectedBookingsCount', 0]
                          },
                          1, '$acceptedAndRejectedBookingsCount'
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            quarterYearData: [
              {
                $match: {
                  'bookingLines.createdDate': { $gte: lastThreeMonthDate }
                }
              },
              {
                $group: {
                  _id: null,
                  totalBookingCount: {
                    $sum: 1
                  },
                  pendingBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$bookingLines.brStatus', 'open']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$bookingLines.brStatus', ['cleared', 'accepted']]
                        },
                        1, 0
                      ]
                    }
                  },
                  rejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$bookingLines.brStatus', 'rejected']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedAndRejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$bookingLines.brStatus', ['cleared', 'accepted', 'rejected']]
                        },
                        1, 0
                      ]
                    }
                  },
                  bookingRespLessThan3hrs: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            {
                              $lte: ['$bookingLines.bookingRespTime', 3]
                            },
                            {
                              $ne: ['$bookingLines.brStatus', 'open']
                            }
                          ]
                        },
                        1, 0
                      ]
                    }
                  },
                  avgBookingRespTime: {
                    $sum: {
                      $cond: [
                        {
                          $ne: ['$bookingLines.brStatus', 'open']
                        },
                        '$bookingLines.bookingRespTime', 0
                      ]
                    }
                  }

                }
              },
              {
                $addFields: {
                  avgBookingRespTime: {
                    $divide: [
                      '$avgBookingRespTime',
                      {
                        $cond: [
                          {
                            $eq: ['$acceptedAndRejectedBookingsCount', 0]
                          },
                          1, '$acceptedAndRejectedBookingsCount'
                        ]
                      }
                    ]
                  }
                }
              }
            ],
            currentMonthData: [
              {
                $match: {
                  'bookingLines.createdDate': {
                    $gte: currentMonthDate
                  }
                }
              },
              {
                $group: {
                  _id: null,
                  totalBookingCount: {
                    $sum: 1
                  },
                  pendingBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$bookingLines.brStatus', 'open']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$bookingLines.brStatus', ['cleared', 'accepted']]
                        },
                        1, 0
                      ]
                    }
                  },
                  rejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$bookingLines.brStatus', 'rejected']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedAndRejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$bookingLines.brStatus', ['cleared', 'accepted', 'rejected']]
                        },
                        1, 0
                      ]
                    }
                  },
                  bookingRespLessThan3hrs: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            {
                              $lte: ['$bookingLines.bookingRespTime', 3]
                            },
                            {
                              $ne: ['$bookingLines.brStatus', 'open']
                            }
                          ]
                        },
                        1, 0
                      ]
                    }
                  },
                  avgBookingRespTime: {
                    $sum: {
                      $cond: [
                        {
                          $ne: ['$bookingLines.brStatus', 'open']
                        },
                        '$bookingLines.bookingRespTime', 0
                      ]
                    }
                  }

                }
              },
              {
                $addFields: {
                  avgBookingRespTime: {
                    $divide: [
                      '$avgBookingRespTime',
                      {
                        $cond: [
                          {
                            $eq: ['$acceptedAndRejectedBookingsCount', 0]
                          },
                          1, '$acceptedAndRejectedBookingsCount'
                        ]
                      }
                    ]
                  }
                }
              }
            ]
          }
        }
      ]);
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getBookingRequestBarChart = async (dateCode: Number, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let key: any;
      let filterDate: any;
      switch (dateCode) {
        case 0:
          filterDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
          break;
        case 3:
          filterDate = new Date(new Date().setMonth(new Date().getMonth() - 2))
          break;
        case 6:
          filterDate = new Date(new Date().setMonth(new Date().getMonth() - 5))
          break;
        case 12:
          filterDate = new Date(new Date().setMonth(new Date().getMonth() - 11))
          break;
        default:
          filterDate = new Date();
          break;
      }

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeID';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'createdBy';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'forwarderID';
      //   }
      // } else {
      //   return [];
      // }

      // key = 'createdBy';
      key = 'authorizedUserIds';
      return await bookingRequestModel.aggregate([
        {
          $match: {
            [key]: userName,
            createdDate: { $gte: filterDate }
          }
        },
        {
          $lookup: {
            from: 'bookingRequestLines',
            let: {
              "docReference": "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $gte: [
                          "$createdDate",
                          filterDate
                        ]
                      },
                    ]
                  }
                }
              },
              {
                $addFields: {
                  modifiedDate: {
                    $add: [
                      "$modifiedDate",
                      { $multiply: [5, 60, 60, 1000] }, // 5 hours in milliseconds
                      { $multiply: [30, 60, 1000] } // 30 minutes in milliseconds
                    ]
                  }
                }
              },
              {
                $addFields: {
                  bookingRespTime: {
                    $divide: [
                      { $subtract: ['$modifiedDate', '$createdDate'] },
                      3600000
                    ]
                  }
                }
              },
            ], as: 'bookingLines'
          }
        },
        {
          $unwind: '$bookingLines'
        },
        {
          $group: {
            _id: {
              forwarderID: '$forwarderID',
              forwarderName: '$forwarderName'
            },
            totalBookingsCount: {
              $sum: 1
            },
            pendingBookingsCount: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$bookingLines.brStatus', 'open']
                  },
                  1, 0
                ]
              }
            },
            acceptedBookingsCount: {
              $sum: {
                $cond: [
                  {
                    $in: ['$bookingLines.brStatus', ['cleared', 'accepted']]
                  },
                  1, 0
                ]
              }
            },
            rejectedBookingsCount: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$bookingLines.brStatus', 'rejected']
                  },
                  1, 0
                ]
              }
            },
            bookingRespLessThan3hrs: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      {
                        $lte: ['$bookingLines.bookingRespTime', 3]
                      },
                      {
                        $ne: ['$bookingLines.brStatus', 'open']
                      }
                    ]
                  },
                  1, 0
                ]
              }
            },
            bookingRespGraterThan3hrs: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      {
                        $gt: ['$bookingLines.bookingRespTime', 3]
                      },
                      {
                        $ne: ['$bookingLines.brStatus', 'open']
                      }
                    ]
                  },
                  1, 0
                ]
              }
            }

          }
        },
        {
          $sort: { totalBookingsCount: 1 }
        },
        {
          $limit: 5
        }
      ]);

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getAccBRMonthOnMonthTrend = async (username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeID';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'createdBy';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'forwarderID';
      //   }
      // } else {
      //   return [];
      // }

      // key = 'createdBy';
      key = 'authorizedUserIds';
      let lastTwelveMonthDate = new Date(new Date().setMonth(new Date().getMonth() - 11))
      let result: any = await bookingRequestModel.aggregate([
        {
          $match: {
            [key]: userName,
            createdDate: { $gte: lastTwelveMonthDate }
          }
        },
        {
          $lookup: {
            from: 'bookingRequestLines',
            let: {
              "docReference": "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $in: [
                          "$brStatus",
                          ['cleared', 'accepted']
                        ]
                      },
                      {
                        $gte: [
                          "$createdDate",
                          lastTwelveMonthDate
                        ]
                      },
                    ]
                  }
                }
              },
              {
                $addFields: {
                  modifiedDate: {
                    $add: [
                      "$modifiedDate",
                      { $multiply: [5, 60, 60, 1000] }, // 5 hours in milliseconds
                      { $multiply: [30, 60, 1000] } // 30 minutes in milliseconds
                    ]
                  }
                }
              },
              {
                $addFields: {
                  month: { $month: '$createdDate' },
                  year: { $year: '$createdDate' },
                  bookingRespTime: {
                    $divide: [
                      { $subtract: ['$modifiedDate', '$createdDate'] },
                      3600000
                    ]
                  }
                }
              },
            ], as: 'bookingLines'
          }
        },
        {
          $unwind: '$bookingLines'
        },
        {
          $group: {
            _id: {
              month: '$bookingLines.month',
              year: '$bookingLines.year'
            },
            acceptedBookingsCount: {
              $sum: {
                $cond: [
                  {
                    $in: ['$bookingLines.brStatus', ['cleared', 'accepted']]
                  },
                  1, 0
                ]
              }
            },
            avgBookingRespTime: {
              $sum: {
                $cond: [
                  {
                    $ne: ['$bookingLines.brStatus', 'open']
                  },
                  '$bookingLines.bookingRespTime', 0
                ]
              }
            }

          }
        },
        {
          $addFields: {
            avgBookingRespTime: {
              $divide: [
                '$avgBookingRespTime',
                {
                  $cond: [
                    {
                      $eq: ['$acceptedBookingsCount', 0]
                    },
                    1, '$acceptedBookingsCount'
                  ]
                }
              ]
            }
          }
        },
        {
          $project: {
            _id: 0,
            monthName: {
              $switch: {
                branches: [
                  { case: { $eq: ["$_id.month", 1] }, then: "January" },
                  { case: { $eq: ["$_id.month", 2] }, then: "February" },
                  { case: { $eq: ["$_id.month", 3] }, then: "March" },
                  { case: { $eq: ["$_id.month", 4] }, then: "April" },
                  { case: { $eq: ["$_id.month", 5] }, then: "May" },
                  { case: { $eq: ["$_id.month", 6] }, then: "June" },
                  { case: { $eq: ["$_id.month", 7] }, then: "July" },
                  { case: { $eq: ["$_id.month", 8] }, then: "August" },
                  { case: { $eq: ["$_id.month", 9] }, then: "September" },
                  { case: { $eq: ["$_id.month", 10] }, then: "October" },
                  { case: { $eq: ["$_id.month", 11] }, then: "November" },
                  { case: { $eq: ["$_id.month", 12] }, then: "December" }
                ],
                default: "Unknown"
              }
            },
            month: '$_id.month',
            year: '$_id.year',
            acceptedBookingsCount: { $round: ['$acceptedBookingsCount', 2] },
            avgBookingRespTime: { $round: ['$avgBookingRespTime', 2] }
          }
        },
        {
          $sort: { month: 1, year: 1 }
        }
      ]);

      let finalResult: any = [];
      let date: any = new Date(new Date().setMonth(new Date().getMonth() - 11))
      let month = date.getMonth() + 1;
      let year = date.getFullYear();
      console.log('month', month);
      for (let i = 1; i <= 12; i++) {
        let monthData: any = result.find((x: any) => x.month == month);
        if (monthData) {
          finalResult.unshift({
            monthName: monthData.monthName,
            month: monthData.month,
            year: monthData.year,
            acceptedBookingsCount: monthData.acceptedBookingsCount,
            avgBookingRespTime: monthData.avgBookingRespTime
          })
        } else {
          let monthName: String;
          switch (month) {
            case 1:
              monthName = "January";
              break;
            case 2:
              monthName = "February";
              break;
            case 3:
              monthName = "March";
              break;
            case 4:
              monthName = "April";
              break;
            case 5:
              monthName = "May";
              break;
            case 6:
              monthName = "June";
              break;
            case 7:
              monthName = "July";
              break;
            case 8:
              monthName = "August";
              break;
            case 9:
              monthName = "September";
              break;
            case 10:
              monthName = "October";
              break;
            case 11:
              monthName = "November";
              break;
            case 12:
              monthName = "December";
              break;
            default:
              break;
          }

          finalResult.unshift({
            monthName: monthName,
            month: month,
            year: year,
            acceptedBookingsCount: 0,
            avgBookingRespTime: 0
          })
        }
        month = (month + 1) % 13;
        month = month == 0 ? month + 1 : month;
        if (month == 1) {
          year++;
        }
      }
      return finalResult;

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getCarrierBookingRequestInsights = async (username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }

      // key = 'createdBy';
      key = 'authorizedUserIds';
      let lastTwelveMonthDate = new Date(new Date().setMonth(new Date().getMonth() - 11))
      let lastSixMonthDate = new Date(new Date().setMonth(new Date().getMonth() - 5))
      let lastThreeMonthDate = new Date(new Date().setMonth(new Date().getMonth() - 2))
      let currentMonthDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      return await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
            createdDate: { $gte: lastTwelveMonthDate }
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              "docReference": "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $gte: [
                          "$createdDate",
                          lastTwelveMonthDate
                        ]
                      },
                    ]
                  }
                }
              },
              {
                $addFields: {
                  modifiedDate: {
                    $add: [
                      "$modifiedDate",
                      { $multiply: [5, 60, 60, 1000] }, // 5 hours in milliseconds
                      { $multiply: [30, 60, 1000] } // 30 minutes in milliseconds
                    ]
                  }
                }
              },
              {
                $addFields: {
                  bookingRespTime: {
                    $divide: [
                      { $subtract: ['$modifiedDate', '$createdDate'] },
                      3600000
                    ]
                  }
                }
              },
            ], as: 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $facet: {
            yearData: [
              {
                $match: {
                  'carrierBookingLines.createdDate': { $gte: lastTwelveMonthDate }
                }
              },
              {
                $group: {
                  _id: null,
                  totalBookingCount: {
                    $sum: 1
                  },
                  pendingBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$carrierBookingLines.brStatus', 'open']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted']]
                        },
                        1, 0
                      ]
                    }
                  },
                  rejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$carrierBookingLines.brStatus', 'rejected']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedAndRejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted', 'rejected']]
                        },
                        1, 0
                      ]
                    }
                  },
                  bookingRespLessThan3hrs: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            {
                              $lte: ['$carrierBookingLines.bookingRespTime', 3]
                            },
                            {
                              $ne: ['$carrierBookingLines.brStatus', 'open']
                            }
                          ]
                        },
                        1, 0
                      ]
                    }
                  },
                  avgBookingRespTime: {
                    $sum: {
                      $cond: [
                        {
                          $ne: ['$carrierBookingLines.brStatus', 'open']
                        },
                        '$carrierBookingLines.bookingRespTime', 0
                      ]
                    }
                  }
                }
              },
              {
                $addFields: {
                  avgBookingRespTime: {
                    $divide: [
                      '$avgBookingRespTime',
                      {
                        $cond: [
                          {
                            $eq: ['$acceptedAndRejectedBookingsCount', 0]
                          },
                          1, '$acceptedAndRejectedBookingsCount'
                        ]
                      }
                    ]
                  }
                }
              },
            ],
            halfYearData: [
              {
                $match: {
                  'carrierBookingLines.createdDate': { $gte: lastSixMonthDate }
                }
              },
              {
                $group: {
                  _id: null,
                  totalBookingCount: {
                    $sum: 1
                  },
                  pendingBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$carrierBookingLines.brStatus', 'open']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted']]
                        },
                        1, 0
                      ]
                    }
                  },
                  rejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$carrierBookingLines.brStatus', 'rejected']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedAndRejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted', 'rejected']]
                        },
                        1, 0
                      ]
                    }
                  },
                  bookingRespLessThan3hrs: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            {
                              $lte: ['$carrierBookingLines.bookingRespTime', 3]
                            },
                            {
                              $ne: ['$carrierBookingLines.brStatus', 'open']
                            }
                          ]
                        },
                        1, 0
                      ]
                    }
                  },
                  avgBookingRespTime: {
                    $sum: {
                      $cond: [
                        {
                          $ne: ['$carrierBookingLines.brStatus', 'open']
                        },
                        '$carrierBookingLines.bookingRespTime', 0
                      ]
                    }
                  }
                }
              },
              {
                $addFields: {
                  avgBookingRespTime: {
                    $divide: [
                      '$avgBookingRespTime',
                      {
                        $cond: [
                          {
                            $eq: ['$acceptedAndRejectedBookingsCount', 0]
                          },
                          1, '$acceptedAndRejectedBookingsCount'
                        ]
                      }
                    ]
                  }
                }
              },
            ],
            quarterYearData: [
              {
                $match: {
                  'carrierBookingLines.createdDate': { $gte: lastThreeMonthDate }
                }
              },
              {
                $group: {
                  _id: null,
                  totalBookingCount: {
                    $sum: 1
                  },
                  pendingBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$carrierBookingLines.brStatus', 'open']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted']]
                        },
                        1, 0
                      ]
                    }
                  },
                  rejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$carrierBookingLines.brStatus', 'rejected']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedAndRejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted', 'rejected']]
                        },
                        1, 0
                      ]
                    }
                  },
                  bookingRespLessThan3hrs: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            {
                              $lte: ['$carrierBookingLines.bookingRespTime', 3]
                            },
                            {
                              $ne: ['$carrierBookingLines.brStatus', 'open']
                            }
                          ]
                        },
                        1, 0
                      ]
                    }
                  },
                  avgBookingRespTime: {
                    $sum: {
                      $cond: [
                        {
                          $ne: ['$carrierBookingLines.brStatus', 'open']
                        },
                        '$carrierBookingLines.bookingRespTime', 0
                      ]
                    }
                  }
                }
              },
              {
                $addFields: {
                  avgBookingRespTime: {
                    $divide: [
                      '$avgBookingRespTime',
                      {
                        $cond: [
                          {
                            $eq: ['$acceptedAndRejectedBookingsCount', 0]
                          },
                          1, '$acceptedAndRejectedBookingsCount'
                        ]
                      }
                    ]
                  }
                }
              },
            ],
            currentMonthData: [
              {
                $match: {
                  'carrierBookingLines.createdDate': {
                    $gte: currentMonthDate
                  }
                }
              },
              {
                $group: {
                  _id: null,
                  totalBookingCount: {
                    $sum: 1
                  },
                  pendingBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$carrierBookingLines.brStatus', 'open']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted']]
                        },
                        1, 0
                      ]
                    }
                  },
                  rejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $eq: ['$carrierBookingLines.brStatus', 'rejected']
                        },
                        1, 0
                      ]
                    }
                  },
                  acceptedAndRejectedBookingsCount: {
                    $sum: {
                      $cond: [
                        {
                          $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted', 'rejected']]
                        },
                        1, 0
                      ]
                    }
                  },
                  bookingRespLessThan3hrs: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            {
                              $lte: ['$carrierBookingLines.bookingRespTime', 3]
                            },
                            {
                              $ne: ['$carrierBookingLines.brStatus', 'open']
                            }
                          ]
                        },
                        1, 0
                      ]
                    }
                  },
                  avgBookingRespTime: {
                    $sum: {
                      $cond: [
                        {
                          $ne: ['$carrierBookingLines.brStatus', 'open']
                        },
                        '$carrierBookingLines.bookingRespTime', 0
                      ]
                    }
                  }
                }
              },
              {
                $addFields: {
                  avgBookingRespTime: {
                    $divide: [
                      '$avgBookingRespTime',
                      {
                        $cond: [
                          {
                            $eq: ['$acceptedAndRejectedBookingsCount', 0]
                          },
                          1, '$acceptedAndRejectedBookingsCount'
                        ]
                      }
                    ]
                  }
                }
              },
            ]
          }
        }
      ]);
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getCarrierBookingRequestBarChart = async (dateCode: Number, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let key: any;
      let filterDate: any;
      switch (dateCode) {
        case 0:
          filterDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
          break;
        case 3:
          filterDate = new Date(new Date().setMonth(new Date().getMonth() - 2))
          break;
        case 6:
          filterDate = new Date(new Date().setMonth(new Date().getMonth() - 5))
          break;
        case 12:
          filterDate = new Date(new Date().setMonth(new Date().getMonth() - 11))
          break;
        default:
          filterDate = new Date();
          break;
      }

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }
      // key = 'createdBy';
      key = 'authorizedUserIds';
      

      return await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
            createdDate: { $gte: filterDate }
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              "docReference": "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $gte: [
                          "$createdDate",
                          filterDate
                        ]
                      },
                    ]
                  }
                }
              },
              {
                $addFields: {
                  modifiedDate: {
                    $add: [
                      "$modifiedDate",
                      { $multiply: [5, 60, 60, 1000] }, // 5 hours in milliseconds
                      { $multiply: [30, 60, 1000] } // 30 minutes in milliseconds
                    ]
                  }
                }
              },
              {
                $addFields: {
                  bookingRespTime: {
                    $divide: [
                      { $subtract: ['$modifiedDate', '$createdDate'] },
                      3600000
                    ]
                  }
                }
              },
            ], as: 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              carrierId: '$carrierId',
              carrierName: '$carrierName'
            },
            totalBookingsCount: {
              $sum: 1
            },
            pendingBookingsCount: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.brStatus', 'open']
                  },
                  1, 0
                ]
              }
            },
            acceptedBookingsCount: {
              $sum: {
                $cond: [
                  {
                    $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted']]
                  },
                  1, 0
                ]
              }
            },
            rejectedBookingsCount: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.brStatus', 'rejected']
                  },
                  1, 0
                ]
              }
            },
            bookingRespLessThan3hrs: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      {
                        $lte: ['$carrierBookingLines.bookingRespTime', 3]
                      },
                      {
                        $ne: ['$carrierBookingLines.brStatus', 'open']
                      }
                    ]
                  },
                  1, 0
                ]
              }
            },
            bookingRespGraterThan3hrs: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      {
                        $gt: ['$carrierBookingLines.bookingRespTime', 3]
                      },
                      {
                        $ne: ['$carrierBookingLines.brStatus', 'open']
                      }
                    ]
                  },
                  1, 0
                ]
              }
            }

          }
        },
        {
          $sort: { totalBookingsCount: 1 }
        },
        {
          $limit: 5
        }
      ]);

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getAccCarrierBRMonthOnMonthTrend = async (username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }
      // key = 'createdBy';
      key = 'authorizedUserIds';

      let lastTwelveMonthDate = new Date(new Date().setMonth(new Date().getMonth() - 11))
      let result: any = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
            createdDate: { $gte: lastTwelveMonthDate }
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              "docReference": "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $in: [
                          "$brStatus",
                          ['cleared', 'accepted']
                        ]
                      },
                      {
                        $gte: [
                          "$createdDate",
                          lastTwelveMonthDate
                        ]
                      },
                    ]
                  }
                }
              },
              {
                $addFields: {
                  modifiedDate: {
                    $add: [
                      "$modifiedDate",
                      { $multiply: [5, 60, 60, 1000] }, // 5 hours in milliseconds
                      { $multiply: [30, 60, 1000] } // 30 minutes in milliseconds
                    ]
                  }
                }
              },
              {
                $addFields: {
                  month: { $month: '$createdDate' },
                  year: { $year: '$createdDate' },
                  bookingRespTime: {
                    $divide: [
                      { $subtract: ['$modifiedDate', '$createdDate'] },
                      3600000
                    ]
                  }
                }
              },
            ], as: 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              month: '$carrierBookingLines.month',
              year: '$carrierBookingLines.year'
            },
            acceptedBookingsCount: {
              $sum: {
                $cond: [
                  {
                    $in: ['$carrierBookingLines.brStatus', ['cleared', 'accepted']]
                  },
                  1, 0
                ]
              }
            },
            avgBookingRespTime: {
              $sum: {
                $cond: [
                  {
                    $ne: ['$carrierBookingLines.brStatus', 'open']
                  },
                  '$carrierBookingLines.bookingRespTime', 0
                ]
              }
            }

          }
        },
        {
          $addFields: {
            avgBookingRespTime: {
              $divide: [
                '$avgBookingRespTime',
                {
                  $cond: [
                    {
                      $eq: ['$acceptedBookingsCount', 0]
                    },
                    1, '$acceptedBookingsCount'
                  ]
                }
              ]
            }
          }
        },
        {
          $project: {
            _id: 0,
            monthName: {
              $switch: {
                branches: [
                  { case: { $eq: ["$_id.month", 1] }, then: "January" },
                  { case: { $eq: ["$_id.month", 2] }, then: "February" },
                  { case: { $eq: ["$_id.month", 3] }, then: "March" },
                  { case: { $eq: ["$_id.month", 4] }, then: "April" },
                  { case: { $eq: ["$_id.month", 5] }, then: "May" },
                  { case: { $eq: ["$_id.month", 6] }, then: "June" },
                  { case: { $eq: ["$_id.month", 7] }, then: "July" },
                  { case: { $eq: ["$_id.month", 8] }, then: "August" },
                  { case: { $eq: ["$_id.month", 9] }, then: "September" },
                  { case: { $eq: ["$_id.month", 10] }, then: "October" },
                  { case: { $eq: ["$_id.month", 11] }, then: "November" },
                  { case: { $eq: ["$_id.month", 12] }, then: "December" }
                ],
                default: "Unknown"
              }
            },
            month: '$_id.month',
            year: '$_id.year',
            acceptedBookingsCount: { $round: ['$acceptedBookingsCount', 2] },
            avgBookingRespTime: { $round: ['$avgBookingRespTime', 2] }
          }
        },
        {
          $sort: { month: 1, year: 1 }
        }
      ]);

      let finalResult: any = [];
      let date: any = new Date(new Date().setMonth(new Date().getMonth() - 11))
      let month = date.getMonth() + 1;
      let year = date.getFullYear();
      console.log('month', month);
      for (let i = 1; i <= 12; i++) {
        let monthData: any = result.find((x: any) => x.month == month);
        if (monthData) {
          finalResult.unshift({
            monthName: monthData.monthName,
            month: monthData.month,
            year: monthData.year,
            acceptedBookingsCount: monthData.acceptedBookingsCount,
            avgBookingRespTime: monthData.avgBookingRespTime
          })
        } else {
          let monthName: String;
          switch (month) {
            case 1:
              monthName = "January";
              break;
            case 2:
              monthName = "February";
              break;
            case 3:
              monthName = "March";
              break;
            case 4:
              monthName = "April";
              break;
            case 5:
              monthName = "May";
              break;
            case 6:
              monthName = "June";
              break;
            case 7:
              monthName = "July";
              break;
            case 8:
              monthName = "August";
              break;
            case 9:
              monthName = "September";
              break;
            case 10:
              monthName = "October";
              break;
            case 11:
              monthName = "November";
              break;
            case 12:
              monthName = "December";
              break;
            default:
              break;
          }

          finalResult.unshift({
            monthName: monthName,
            month: month,
            year: year,
            acceptedBookingsCount: 0,
            avgBookingRespTime: 0
          })
        }
        month = (month + 1) % 13;
        month = month == 0 ? month + 1 : month;
        if (month == 1) {
          year++;
        }
      }
      return finalResult;

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  //not in use
  public getInTransitShipmentInsights = async (datacode: Number, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let dataCode = datacode;
      let filterQuery: any;
      let key: any;
      let deliveryShipmentList: any = []

      if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
        if (clientRoles.includes('consignee')) {
          key = 'consigneeId';
        } else if (clientRoles.includes('shipper')) {
          key = 'shipperId';
        } else if (clientRoles.includes('forwarder')) {
          key = 'createdBy';
        }
      } else {
        return [];
      }

      switch (dataCode) {
        case 0:
          filterQuery = { $lte: 0 };
          break;
        case 1:
          filterQuery = { $gt: 0, $lte: 1 };
          break;
        case 7:
          filterQuery = { $gt: 1, $lte: 7 };
          break;
        default:
          filterQuery = 0
          break;
      }

      let result: any = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName
          }
        },
        {
          $project: {
            _id: 0,
            docReference: '$docReference'
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  deliveryWithInXDays: {
                    $divide: [
                      { $subtract: ['$changeInEta', new Date()] },
                      1000 * 60 * 60 * 24
                    ]
                  }
                }
              },
              {
                $match: {
                  deliveryWithInXDays: filterQuery
                }
              },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    carrierReference: '$carrierReference',
                    docReference: '$docReference',
                    invoiceNumber: '$invoiceNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$carrierReferenceId",
                                "$$carrierReference"
                              ]
                            },
                            {
                              $eq: [
                                "$docReference",
                                "$$docReference"
                              ]
                            },
                            {
                              $eq: [
                                "$invoiceId",
                                "$$invoiceNumber"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            },
                            {
                              $ne: ['$ShipmentEventTime', '']
                            }
                          ]
                        }
                      }
                    },
                    // {  //Commented by naveen as event time coming in date itself
                    //   $addFields: {
                    //     shipmentEventDate1: { 
                    //       $dateFromString: {
                    //         dateString: {
                    //           $concat: [
                    //             { $dateToString: { date: "$shipmentEventDate", format: "%Y-%m-%d" } },
                    //             "T",
                    //             "$ShipmentEventTime",
                    //             "Z"
                    //           ]
                    //         },
                    //         format: "%Y-%m-%dT%H:%M:%SZ"
                    //       }
                    //     }
                    //   }
                    // },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              },
              {
                $project: {
                  _id: 0,
                  intransitEvent: '$intransitEvents'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: null,
            count: {
              $sum: 1
            },
            emptyTruckPickUp: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Empty Truck Pick Up']
                  },
                  1, 0
                ]
              }
            },
            gateInOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Origin']
                  },
                  1, 0
                ]
              }
            },
            gateOutOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Origin']
                  },
                  1, 0
                ]
              }
            },
            exportCustomClearance: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Export Custom Clearance']
                  },
                  1, 0
                ]
              }
            },
            loadedOnVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Loaded On Vessel']
                  },
                  1, 0
                ]
              }
            },
            vesselMovement: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Vessel Movement']
                  },
                  1, 0
                ]
              }
            },
            dischargedFromVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Discharged From Vessel']
                  },
                  1, 0
                ]
              }
            },
            importClearence: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Import Clearence']
                  },
                  1, 0
                ]
              }
            },
            gateInDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Destination']
                  },
                  1, 0
                ]
              }
            },
            gateOutDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Destination']
                  },
                  1, 0
                ]
              }
            },
            atWH: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'At WH']
                  },
                  1, 0
                ]
              }
            },
            outForDelivery: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Out For Delivery']
                  },
                  1, 0
                ]
              }
            }
          }
        }
      ]);

      if (dataCode = 0) {
        deliveryShipmentList = await carrierBookingsModel.aggregate([
          {
            $match: {
              [key]: userName
            }
          },
          {
            $project: {
              _id: null,
              docReference: '$docReference'
            }
          },
          {
            $lookup: {
              from: 'carrierBookingLines',
              let: {
                docReference: "$docReference"
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          $ne: [
                            "$shipmentStatus",
                            "delivered",
                          ]
                        },
                        {
                          $eq: [
                            "$brStatus",
                            "accepted",
                          ]
                        },
                        {
                          $eq: [
                            { $eq: [{ $type: "$changeInEta" }, "date"] },
                            true
                          ]
                        },
                        {
                          $addFields: {
                            deliveryWithInXDays: {
                              $divide: [
                                { $subtract: ['$changeInEta', new Date()] },
                                1000 * 60 * 60 * 24
                              ]
                            }
                          }
                        },
                        {
                          $match: {
                            deliveryWithInXDays: { $gte: 0, $lt: 1 }
                          }
                        },
                      ]
                    }
                  }
                }
              ], 'as': 'carrierBookingLines'
            }
          },
          {
            $unwind: '$carrierBookingLines'
          }
        ])
      }

      if (result.length == 0) {
        return {
          _id: null,
          count: 0,
          emptyTruckPickUp: 0,
          gateInOrigin: 0,
          gateOutOrigin: 0,
          exportCustomClearance: 0,
          loadedOnVessel: 0,
          vesselMovement: 0,
          dischargedFromVessel: 0,
          importClearence: 0,
          gateInDestination: 0,
          gateOutDestination: 0,
          atWH: 0,
          outForDelivery: 0,
          delivered: deliveryShipmentList.length
        }
      }
      result[0].delivered = deliveryShipmentList.length;
      return result[0];

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }


  public getInTransitShipmentInsightsNew = async (filterDetails: any, shipmentType: String, country: String, datacode: Number, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let dataCode = datacode;
      let filterQuery: any;
      let dateDiffCal: any;
      let key: any;
      let deliveryShipmentList: any = [];
      let countryFilter: any;

      let filter: any = {
        filterOn: filterDetails?.filterOn || 'YTD',
        startDate: filterDetails?.startDate || '',
        endDate: filterDetails?.endDate || ''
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
      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }

      // key = 'createdBy';
      key = 'authorizedUserIds';

      if (country != 'all') {
        countryFilter = {
          $in: [
            '$destination',
            country.split(',')
          ]
        }
      } else {
        countryFilter = {
          $not: {
            $in: [
              '$destination',
              []
            ]
          }
        }
      }

      console.log('countryFilter', countryFilter)
      switch (shipmentType) {
        case 'Ocean':
          dateDiffCal = {
            $divide: [
              { $subtract: ['$changeInEta', new Date()] },
              1000 * 60 * 60 * 24
            ]
          }

          switch (dataCode) {
            case 0:
              filterQuery = {
                deliveryWithInXDays: { $gt: -1, $lt: 1 }
              };
              break;
            case 1:
              filterQuery = {
                deliveryWithInXDays: { $gt: 1, $lt: 2 }
              };
              break;
            case 7:
              filterQuery = {
                deliveryWithInXDays: { $gte: 2, $lt: 8 }
              }
              break;
            case 8:
              filterQuery = {
                deliveryWithInXDays: { $gte: 8 }
              }
              break;
            default:
              filterQuery = {
                $or: [
                  { deliveryWithInXDays: { $lte: -1 } },
                  // { deliveryWithInXDays: { $gt: 7 } }
                ]
              }
              break;
          }
          break;
        case 'Air':

          dateDiffCal = {
            $divide: [
              { $subtract: ['$changeInEta', new Date()] },
              1000 * 60 * 60
            ]
          }

          switch (dataCode) {
            case 0:
              filterQuery = {
                deliveryWithInXDays: { $gte: 0, $lte: 2 }
              };
              break;
            case 1:
              filterQuery = {
                deliveryWithInXDays: { $gt: 2, $lte: 12 }
              };
              break;
            case 7:
              filterQuery = {
                deliveryWithInXDays: { $gt: 12, $lte: 24 }
              }
              break;
            case 8:
              filterQuery = {
                deliveryWithInXDays: { $gt: 24 }
              }
              break;
            default:
              filterQuery = { deliveryWithInXDays: { $lt: 0 } }
              break;
          }
          break;
      }
      console.log('dateDiffCal', dateDiffCal)


      let query: any = [
        {
          $match: {
            [key]: userName,
            modeOfShipment: shipmentType,
            createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) },
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  deliveryWithInXDays: dateDiffCal
                }
              },
              {
                $match: filterQuery
              },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    carrierReference: '$carrierReference',
                    docReference: '$docReference',
                    invoiceNumber: '$invoiceNumber',
                    carrierId: '$carrierId',
                    mblNumber: '$mblNumber',
                    containerNumber: '$containerNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$docReference",
                                "$$docReference"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            },
                            countryFilter
                          ]
                        }
                      }
                    },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                        destination: '$destination',
                        origin: '$origin',
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              eventName: '$carrierBookingLines.intransitEvents.eventMapping'
            },
            count: {
              $sum: 1
            },
            shipmentList: {
              $addToSet: {
                consingneeId: '$consigneeId',
                consingneeName: '$consigneeName',
                destination: '$carrierBookingLines.intransitEvents.destination',
                origin: '$carrierBookingLines.intransitEvents.origin',
                carrierId: '$carrierId',
                carrierName: '$carrierName',
                shipperId: '$shipperId',
                shipperName: '$shipperName',
                invoiceNumber: '$carrierBookingLines.invoiceNumber',
                mblNumber: '$carrierBookingLines.mblNumber',
                hblNumber: '$carrierBookingLines.hblNumber',
                hawbNumber: '$carrierBookingLines.hawbNumber',
                awbNumber: '$carrierBookingLines.awbNumber',
                containerNumber: '$carrierBookingLines.containerNumber'
              }
            }
          }
        },
        {
          $sort: { '_id.eventName': -1 }
        }
      ]
      console.log(`query:${JSON.stringify(query)}`);
      let result: any = await carrierBookingsModel.aggregate(query);

      if (dataCode = 0) {
        deliveryShipmentList = await carrierBookingsModel.aggregate([
          {
            $match: {
              [key]: userName
            }
          },
          {
            $lookup: {
              from: 'carrierBookingLines',
              let: {
                docReference: "$docReference"
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          $ne: [
                            "$shipmentStatus",
                            "delivered",
                          ]
                        },
                        {
                          $eq: [
                            "$brStatus",
                            "accepted",
                          ]
                        },
                        {
                          $eq: [
                            { $eq: [{ $type: "$changeInEta" }, "date"] },
                            true
                          ]
                        },
                        {
                          $addFields: {
                            deliveryWithInXDays: dateDiffCal
                          }
                        },
                        {
                          $match: {
                            deliveryWithInXDays: { $gte: 0, $lt: 1 }
                          }
                        },
                      ]
                    }
                  }
                }
              ], 'as': 'carrierBookingLines'
            }
          },
          {
            $unwind: '$carrierBookingLines'
          },
          {
            $project: {
              _id: null,
              consingneeId: '$consigneeId',
              consingneeName: '$consigneeName',
              destination: '$dropoffCountry',
              origin: '$pickupCountry',
              carrierId: '$carrierId',
              carrierName: '$carrierName',
              shipperId: '$shipperId',
              shipperName: '$shipperName',
              invoiceNumber: '$carrierBookingLines.invoiceNumber',
              mblNumber: '$carrierBookingLines.mblNumber',
              hblNumber: '$carrierBookingLines.hblNumber',
              hawbNumber: '$carrierBookingLines.hawbNumber',
              awbNumber: '$carrierBookingLines.awbNumber',
              containerNumber: '$carrierBookingLines.containerNumber'
            }
          }
        ])
      }
      if (deliveryShipmentList.length > 0) {
        result.push({
          _id: {
            eventName: 'Delivered Today'
          },
          count: deliveryShipmentList.length,
          shipmentList: deliveryShipmentList
        })
      }

      let countries: any = [];
      if (result.length > 0) {
        countries = result.map((item: any) => item.shipmentList.map((shipment: any) => shipment.destination));
        countries = [...new Set(this.flatArray(countries))]
      }
      return {
        result: result,
        countries: countries
      };

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  //not in use
  public getInTransitShipmentDonut = async (username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }
      key = 'createdBy';

      let result: any = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName
          }
        },
        {
          $project: {
            _id: 0,
            docReference: '$docReference'
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    carrierReference: '$carrierReference',
                    bookingReference: '$bookingReference',
                    invoiceNumber: '$invoiceNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$carrierReferenceId",
                                "$$carrierReference"
                              ]
                            },
                            {
                              $eq: [
                                "$bookingReferenceId",
                                "$$bookingReference"
                              ]
                            },
                            {
                              $eq: [
                                "$invoiceId",
                                "$$invoiceNumber"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            },
                            {
                              $ne: ['$ShipmentEventTime', '']
                            }
                          ]
                        }
                      }
                    },
                    // {   // {  //Commented by naveen as event time coming in date itself
                    //   $addFields: {
                    //     shipmentEventDate1: {
                    //       $dateFromString: {
                    //         dateString: {
                    //           $concat: [
                    //             { $dateToString: { date: "$shipmentEventDate", format: "%Y-%m-%d" } },
                    //             "T",
                    //             "$ShipmentEventTime",
                    //             "Z"
                    //           ]
                    //         },
                    //         format: "%Y-%m-%dT%H:%M:%SZ"
                    //       }
                    //     }
                    //   }
                    // },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              },
              {
                $project: {
                  _id: 0,
                  intransitEvent: '$intransitEvents'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: null,
            totalIntransitShipmentCount: {
              $sum: {
                $cond: [
                  {
                    $in: ['$carrierBookingLines.intransitEvent.eventMapping',
                      [
                        'Export Custom Clearance',
                        'Loaded On Vessel',
                        'Vessel Movement',
                        'Discharged From Vessel',
                        'Import Clearence',
                        'Gate In - Destination',
                        'Gate Out - Destination',
                        'At WH',
                        'Out For Delivery'
                      ]
                    ]
                  },
                  1, 0
                ]
              }
            }
          }
        }
      ]);

      if (result.length == 0) {
        return {
          _id: null,
          totalIntransitShipmentCount: 0
        }
      }
      return result[0];

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getInTransitShipmentCountryWiseInsights = async (datacode: Number, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let dataCode = datacode;
      let filterQuery: any;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }
      key = 'createdBy';
      switch (dataCode) {
        case 0:
          filterQuery = { $lte: 0 };
          break;
        case 1:
          filterQuery = { $gt: 0, $lte: 1 };
          break;
        case 7:
          filterQuery = { $gt: 1, $lte: 7 };
          break;
        default:
          filterQuery = 0
          break;
      }

      let result = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName
          }
        },
        {
          $project: {
            _id: 0,
            docReference: '$docReference'
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  deliveryWithInXDays: {
                    $divide: [
                      { $subtract: ['$changeInEta', new Date()] },
                      1000 * 60 * 60 * 24
                    ]
                  }
                }
              },
              {
                $match: {
                  deliveryWithInXDays: filterQuery
                }
              },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    carrierReference: '$carrierReference',
                    bookingReference: '$bookingReference',
                    invoiceNumber: '$invoiceNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$carrierReferenceId",
                                "$$carrierReference"
                              ]
                            },
                            {
                              $eq: [
                                "$bookingReferenceId",
                                "$$bookingReference"
                              ]
                            },
                            {
                              $eq: [
                                "$invoiceId",
                                "$$invoiceNumber"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            },
                            {
                              $ne: ['$ShipmentEventTime', '']
                            }
                          ]
                        }
                      }
                    },
                    // {   // {  //Commented by naveen as event time coming in date itself
                    //   $addFields: {
                    //     shipmentEventDate1: {
                    //       $dateFromString: {
                    //         dateString: {
                    //           $concat: [
                    //             { $dateToString: { date: "$shipmentEventDate", format: "%Y-%m-%d" } },
                    //             "T",
                    //             "$ShipmentEventTime",
                    //             "Z"
                    //           ]
                    //         },
                    //         format: "%Y-%m-%dT%H:%M:%SZ"
                    //       }
                    //     }
                    //   }
                    // },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              },
              {
                $project: {
                  _id: 0,
                  intransitEvent: '$intransitEvents',
                  dropoffCountry: '$dropoffCountry'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              country: '$carrierBookingLines.dropoffCountry'
            },
            count: {
              $sum: 1
            },
            emptyTruckPickUp: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Empty Truck Pick Up']
                  },
                  1, 0
                ]
              }
            },
            gateInOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Origin']
                  },
                  1, 0
                ]
              }
            },
            gateOutOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Origin']
                  },
                  1, 0
                ]
              }
            },
            exportCustomClearance: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Export Custom Clearance']
                  },
                  1, 0
                ]
              }
            },
            loadedOnVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Loaded On Vessel']
                  },
                  1, 0
                ]
              }
            },
            vesselMovement: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Vessel Movement']
                  },
                  1, 0
                ]
              }
            },
            dischargedFromVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Discharged From Vessel']
                  },
                  1, 0
                ]
              }
            },
            importClearence: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Import Clearence']
                  },
                  1, 0
                ]
              }
            },
            gateInDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Destination']
                  },
                  1, 0
                ]
              }
            },
            gateOutDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Destination']
                  },
                  1, 0
                ]
              }
            },
            atWH: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'At WH']
                  },
                  1, 0
                ]
              }
            },
            outForDelivery: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Out For Delivery']
                  },
                  1, 0
                ]
              }
            }
          }
        }
      ]);

      for (let i = 0; i < result.length; i++) {  //login wise should be added in this 
        let countryDeliveryShipmentList: any = await carrierBookingLinesModel.aggregate([
          {
            $match: {
              [key]: userName,
              dropoffCountry: result[i]._id.country || 'NA'
            }
          },
          {
            $project: {
              _id: null,
              docReference: '$docReference'
            }
          },
          {
            $lookup: {
              from: 'carrierBookingLines',
              let: {
                docReference: "$docReference"
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: [
                            "$docReference",
                            "$$docReference"
                          ]
                        },
                        {
                          $ne: [
                            "$shipmentStatus",
                            "delivered",
                          ]
                        },
                        {
                          $eq: [
                            "$brStatus",
                            "accepted",
                          ]
                        }
                      ]
                    }
                  }
                }
              ], 'as': 'carrierBookingLines'
            }
          },
          {
            $unwind: '$carrierBookingLines'
          }
        ])
        result[i].delivered = countryDeliveryShipmentList.length;
      }

      return result;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getInTransitShipmentConsigneeWiseInsights = async (data: any, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let dataCode = Number(data.dataCode);
      let filterQuery: any;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }
      key = 'createdBy';

      console.log('dataCode', dataCode)
      switch (dataCode) {
        case 0:
          filterQuery = { $lte: 0 };
          break;
        case 1:
          filterQuery = { $gt: 0, $lte: 1 };
          break;
        case 7:
          filterQuery = { $gt: 1, $lte: 7 };
          break;
        default:
          filterQuery = 0
          break;
      }

      let result = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
            consigneeId: data.consigneeId,
            dropoffCountry: data.country
          }
        },
        {
          $project: {
            _id: 0,
            consigneeId: '$consigneeId',
            consigneeName: '$consigneeName',
            dropoffCountry: '$dropoffCountry',
            docReference: '$docReference'
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  deliveryWithInXDays: {
                    $divide: [
                      { $subtract: ['$changeInEta', new Date()] },
                      1000 * 60 * 60 * 24
                    ]
                  }
                }
              },
              {
                $match: {
                  deliveryWithInXDays: filterQuery
                }
              },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    carrierReference: '$carrierReference',
                    bookingReference: '$bookingReference',
                    invoiceNumber: '$invoiceNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$carrierReferenceId",
                                "$$carrierReference"
                              ]
                            },
                            {
                              $eq: [
                                "$bookingReferenceId",
                                "$$bookingReference"
                              ]
                            },
                            {
                              $eq: [
                                "$invoiceId",
                                "$$invoiceNumber"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            },
                            {
                              $ne: ['$ShipmentEventTime', '']
                            }
                          ]
                        }
                      }
                    },
                    // {   // {  //Commented by naveen as event time coming in date itself
                    //   $addFields: {
                    //     shipmentEventDate1: {
                    //       $dateFromString: {
                    //         dateString: {
                    //           $concat: [
                    //             { $dateToString: { date: "$shipmentEventDate", format: "%Y-%m-%d" } },
                    //             "T",
                    //             "$ShipmentEventTime",
                    //             "Z"
                    //           ]
                    //         },
                    //         format: "%Y-%m-%dT%H:%M:%SZ"
                    //       }
                    //     }
                    //   }
                    // },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              },
              {
                $project: {
                  _id: 0,
                  intransitEvent: '$intransitEvents',
                  dropoffCountry: '$dropoffCountry'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              consigneeId: '$consigneeId',
              consigneeName: '$consigneeName',
              country: '$dropoffCountry'
            },
            count: {
              $sum: 1
            },
            emptyTruckPickUp: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Empty Truck Pick Up']
                  },
                  1, 0
                ]
              }
            },
            gateInOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Origin']
                  },
                  1, 0
                ]
              }
            },
            gateOutOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Origin']
                  },
                  1, 0
                ]
              }
            },
            exportCustomClearance: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Export Custom Clearance']
                  },
                  1, 0
                ]
              }
            },
            loadedOnVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Loaded On Vessel']
                  },
                  1, 0
                ]
              }
            },
            vesselMovement: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Vessel Movement']
                  },
                  1, 0
                ]
              }
            },
            dischargedFromVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Discharged From Vessel']
                  },
                  1, 0
                ]
              }
            },
            importClearence: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Import Clearence']
                  },
                  1, 0
                ]
              }
            },
            gateInDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Destination']
                  },
                  1, 0
                ]
              }
            },
            gateOutDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Destination']
                  },
                  1, 0
                ]
              }
            },
            atWH: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'At WH']
                  },
                  1, 0
                ]
              }
            },
            outForDelivery: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Out For Delivery']
                  },
                  1, 0
                ]
              }
            }
          }
        }
      ]);

      if (result.length == 0) {
        return {
          _id: null,
          count: 0,
          emptyTruckPickUp: 0,
          gateInOrigin: 0,
          gateOutOrigin: 0,
          exportCustomClearance: 0,
          loadedOnVessel: 0,
          vesselMovement: 0,
          dischargedFromVessel: 0,
          importClearence: 0,
          gateInDestination: 0,
          gateOutDestination: 0,
          atWH: 0,
          outForDelivery: 0
        }
      }
      return result[0];
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  //not in use
  public getEtaDeviationShipmentInsights = async (datacode: Number, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let dataCode = datacode;
      let filterQuery: any;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }

      key = 'createdBy';
      switch (dataCode) {
        case 2:
          filterQuery = { $lte: 2 };
          break;
        case 7:
          filterQuery = { $gt: 2, $lte: 7 };
          break;
        case 31:
          filterQuery = { $gt: 7, $lte: 31 };
          break;
        default:
          filterQuery = { $gt: 31 };
          break;
      }

      let result: any = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
          }
        },
        {
          $project: {
            _id: 0,
            docReference: '$docReference'
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$eta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  etaDeviationInDays: {
                    $divide: [
                      { $subtract: ['$changeInEta', '$eta'] },
                      1000 * 60 * 60 * 24
                    ]
                  }
                }
              },
              {
                $match: {
                  etaDeviationInDays: filterQuery
                }
              },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    carrierReference: '$carrierReference',
                    bookingReference: '$bookingReference',
                    invoiceNumber: '$invoiceNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$carrierReferenceId",
                                "$$carrierReference"
                              ]
                            },
                            {
                              $eq: [
                                "$bookingReferenceId",
                                "$$bookingReference"
                              ]
                            },
                            {
                              $eq: [
                                "$invoiceId",
                                "$$invoiceNumber"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            },
                            {
                              $ne: ['$ShipmentEventTime', '']
                            }
                          ]
                        }
                      }
                    },
                    // {   // {  //Commented by naveen as event time coming in date itself
                    //   $addFields: {
                    //     shipmentEventDate1: {
                    //       $dateFromString: {
                    //         dateString: {
                    //           $concat: [
                    //             { $dateToString: { date: "$shipmentEventDate", format: "%Y-%m-%d" } },
                    //             "T",
                    //             "$ShipmentEventTime",
                    //             "Z"
                    //           ]
                    //         },
                    //         format: "%Y-%m-%dT%H:%M:%SZ"
                    //       }
                    //     }
                    //   }
                    // },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              },
              {
                $project: {
                  _id: 0,
                  intransitEvent: '$intransitEvents'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: null,
            count: {
              $sum: 1
            },
            emptyTruckPickUp: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Empty Truck Pick Up']
                  },
                  1, 0
                ]
              }
            },
            gateInOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Origin']
                  },
                  1, 0
                ]
              }
            },
            gateOutOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Origin']
                  },
                  1, 0
                ]
              }
            },
            exportCustomClearance: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Export Custom Clearance']
                  },
                  1, 0
                ]
              }
            },
            loadedOnVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Loaded On Vessel']
                  },
                  1, 0
                ]
              }
            },
            vesselMovement: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Vessel Movement']
                  },
                  1, 0
                ]
              }
            },
            dischargedFromVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Discharged From Vessel']
                  },
                  1, 0
                ]
              }
            },
            importClearence: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Import Clearence']
                  },
                  1, 0
                ]
              }
            },
            gateInDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Destination']
                  },
                  1, 0
                ]
              }
            },
            gateOutDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Destination']
                  },
                  1, 0
                ]
              }
            },
            atWH: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'At WH']
                  },
                  1, 0
                ]
              }
            },
            outForDelivery: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Out For Delivery']
                  },
                  1, 0
                ]
              }
            }
          }
        }
      ]);


      if (result.length == 0) {
        return {
          _id: null,
          count: 0,
          emptyTruckPickUp: 0,
          gateInOrigin: 0,
          gateOutOrigin: 0,
          exportCustomClearance: 0,
          loadedOnVessel: 0,
          vesselMovement: 0,
          dischargedFromVessel: 0,
          importClearence: 0,
          gateInDestination: 0,
          gateOutDestination: 0,
          atWH: 0,
          outForDelivery: 0
        }
      }
      return result[0];

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getEtaDeviationShipmentInsightsNewDevelopment = async (filterDetails: any, shipmentType: String, datacode: Number, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let daysDiffCalFromLastEvent: any;
      let dateDiffCal: any;
      let firstFilter: any;
      let secondFilter: any;
      let thirdFilter: any;
      let fourthFilter: any;
      let fifthFilter: any;
      let key: any;


      let filter: any = {
        filterOn: filterDetails?.filterOn || 'YTD',
        startDate: filterDetails?.startDate || '',
        endDate: filterDetails?.endDate || ''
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

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }

      // key = 'createdBy';
      key = 'authorizedUserIds';
      switch (shipmentType) {
        case 'Ocean':
          dateDiffCal = {
            $divide: [
              { $subtract: ['$changeInEta', '$eta'] },
              1000 * 60 * 60 * 24
            ]
          };
          daysDiffCalFromLastEvent = {
            $divide: [
              { $subtract: [new Date(), '$shipmentEventDate'] },
              1000 * 60 * 60 * 24
            ]
          };
          firstFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 0]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 2]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 15]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          secondFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 2]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 7]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 15]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          thirdFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 7]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 31]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 15]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fourthFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 31]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 15]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fifthFilter = {
            $sum: {
              $cond: [
                { $gte: ['$carrierBookingLines.daysDiffFromLastEvent', 15] },
                1, 0
              ]
            }
          }
          break;
        case 'Air':
          dateDiffCal = {
            $divide: [
              { $subtract: ['$changeInEta', '$eta'] },
              1000 * 60 * 60
            ]
          };
          daysDiffCalFromLastEvent = {
            $divide: [
              { $subtract: [new Date(), '$shipmentEventDate'] },
              1000 * 60 * 60
            ]
          };
          firstFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 0]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 2]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 48]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          secondFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 2]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 12]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 48]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          thirdFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 12]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 24]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 48]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fourthFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 24]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 48]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fifthFilter = {
            $sum: {
              $cond: [
                { $gte: ['$carrierBookingLines.daysDiffFromLastEvent', 48] },
                1, 0
              ]
            }
          }
          break;
        default:
          break;
      }


      let query: any = [
        {
          $match: {
            [key]: userName,
            modeOfShipment: shipmentType,
            createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) },
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$eta" }, "date"] },
                          true
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  etaDeviationInDays: dateDiffCal
                }
              },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    docReference: "$docReference",
                    eta: "$eta",
                    carrierId: '$carrierId',
                    mblNumber: '$mblNumber',
                    containerNumber: '$containerNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$docReference",
                                "$$docReference"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            }
                          ]
                        }
                      }
                    },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $addFields: {
                        daysDiffFromLastEvent: daysDiffCalFromLastEvent
                      }
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                        etaDeviationInDays: '$etaDeviationInDays',
                        destination: '$destination',
                        daysDiffFromLastEvent: '$daysDiffFromLastEvent'
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              },
              {
                $project: {
                  _id: 0,
                  etaDeviationInDays: '$etaDeviationInDays',
                  intransitEvent: '$intransitEvents'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              eventMappingName: '$carrierBookingLines.intransitEvent.eventMapping'
            },
            firstFilter: firstFilter,
            secondFilter: secondFilter,
            thirdFilter: thirdFilter,
            fourthFilter: fourthFilter,
            fifthFilter: fifthFilter
          }
        },
        {
          $match: {
            $expr: {
              $or: [
                {
                  $gt: ['$firstFilter', 0]
                },
                {
                  $gt: ['$secondFilter', 0]
                },
                {
                  $gt: ['$thirdFilter', 0]
                },
                {
                  $gt: ['$fourthFilter', 0]
                },
                {
                  $gt: ['$fifthFilter', 0]
                }
              ]
            }
          }
        }
      ]
      console.log(`query:${JSON.stringify(query)}`)
      let result: any = await carrierBookingsModel.aggregate(query);

      let noUpdates: any = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
            modeOfShipment: shipmentType
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$eta" }, "date"] },
                          false
                        ]
                      }
                    ]
                  }
                }
              }
            ], as: 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              docReference: '$docReference'
            }
          }
        },
        {
          $group: {
            _id: null,
            noUpdatesCount: {
              $sum: 1
            }
          }
        },
        {
          $project: {
            _id: 0,
            noUpdatesCount: '$noUpdatesCount'
          }
        }
      ])

      noUpdates = noUpdates.length == 0 ? { noUpdatesCount: 0 } : noUpdates[0];
      if (noUpdates.noUpdatesCount != 0) {
        result.push({
          _id: {
            eventMappingName: 'noUpdates'
          },
          firstFilter: 0,
          secondFilter: 0,
          thirdFilter: 0,
          fourthFilter: 0,
          fifthFilter: noUpdates.noUpdatesCount
        })
      }

      return result;

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getEtaDeviationCountryWiseShipmentsInsights = async (filterDetails: any, shipmentType: String, datacode: any, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let daysDiffCalFromLastEvent: any;
      let dateDiffCal: any;
      let firstFilter: any;
      let secondFilter: any;
      let thirdFilter: any;
      let fourthFilter: any;
      let fifthFilter: any;
      let key: any;


      let filter: any = {
        filterOn: filterDetails?.filterOn || 'YTD',
        startDate: filterDetails?.startDate || '',
        endDate: filterDetails?.endDate || ''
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

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }

      // key = 'createdBy';
      key = 'authorizedUserIds';
      switch (shipmentType) {
        case 'Ocean':
          dateDiffCal = {
            $divide: [
              { $subtract: ['$changeInEta', '$eta'] },
              1000 * 60 * 60 * 24
            ]
          };
          daysDiffCalFromLastEvent = {
            $divide: [
              { $subtract: [new Date(), '$shipmentEventDate'] },
              1000 * 60 * 60 * 24
            ]
          };
          firstFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 0]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 2]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 15]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          secondFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 2]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 7]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 15]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          thirdFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 7]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 31]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 15]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fourthFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 31]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 15]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fifthFilter = {
            $sum: {
              $cond: [
                { $gte: ['$carrierBookingLines.daysDiffFromLastEvent', 15] },
                1, 0
              ]
            }
          }
          break;
        case 'Air':
          dateDiffCal = {
            $divide: [
              { $subtract: ['$changeInEta', '$eta'] },
              1000 * 60 * 60
            ]
          };
          daysDiffCalFromLastEvent = {
            $divide: [
              { $subtract: [new Date(), '$shipmentEventDate'] },
              1000 * 60 * 60
            ]
          };
          firstFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 0]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 2]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 48]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          secondFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 2]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 12]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 48]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          thirdFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 12]
                    },
                    {
                      $lte: ['$carrierBookingLines.etaDeviationInDays', 24]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 48]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fourthFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.etaDeviationInDays', 24]
                    },
                    {
                      $lt: ['$carrierBookingLines.daysDiffFromLastEvent', 48]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fifthFilter = {
            $sum: {
              $cond: [
                { $gte: ['$carrierBookingLines.daysDiffFromLastEvent', 48] },
                1, 0
              ]
            }
          }
          break;
        default:
          break;
      }

      let query: any = [
        {
          $match: {
            [key]: userName,
            modeOfShipment: shipmentType,
            createdDate: { $gte: new Date(filterObj.startDate), $lte: new Date(filterObj.endDate) },
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$eta" }, "date"] },
                          true
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  etaDeviationInDays: dateDiffCal
                }
              },
              // {
              //   $match: {
              //     etaDeviationInDays: { $gt: 0 }
              //   }
              // },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    docReference: "$docReference",
                    eta: "$eta",
                    carrierReference: '$carrierReference',
                    shipmentReference: '$shipmentReference',
                    invoiceNumber: '$invoiceNumber',
                    carrierId: '$carrierId',
                    mblNumber: '$mblNumber',
                    containerNumber: '$containerNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$docReference",
                                "$$docReference"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            }
                          ]
                        }
                      }
                    },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $addFields: {
                        daysDiffFromLastEvent: daysDiffCalFromLastEvent
                      }
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                        destination: '$destination',
                        daysDiffFromLastEvent: '$daysDiffFromLastEvent'
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              },
              {
                $project: {
                  _id: 0,
                  etaDeviationInDays: '$etaDeviationInDays',
                  intransitEvent: '$intransitEvents'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              country: '$carrierBookingLines.intransitEvent.destination',
              consigneeId: '$consigneeId',
              consigneeName: '$consigneeName'
            },
            totalNonDeliveredShipments: {
              $sum: 1
            },
            firstFilter: firstFilter,
            secondFilter: secondFilter,
            thirdFilter: thirdFilter,
            fourthFilter: fourthFilter,
            fifthFilter: fifthFilter
          }
        },
        {
          $match: {
            $expr: {
              $or: [
                {
                  $gt: ['$firstFilter', 0]
                },
                {
                  $gt: ['$secondFilter', 0]
                },
                {
                  $gt: ['$thirdFilter', 0]
                },
                {
                  $gt: ['$fourthFilter', 0]
                },
                {
                  $gt: ['$fifthFilter', 0]
                }
              ]
            }
          }
        },
        {
          $addFields: {
            totalDeviatedShipments: {
              $add: [
                '$firstFilter',
                '$secondFilter',
                '$thirdFilter',
                '$fourthFilter',
                '$fifthFilter'
              ]
            }
          }
        },
        {
          $addFields: {
            deviatedPercentage: {
              $round: [
                {
                  $multiply: [
                    {
                      $divide: [
                        '$totalDeviatedShipments',
                        {
                          $cond: [
                            {
                              $eq: ['$totalNonDeliveredShipments', 0]
                            },
                            1, '$totalNonDeliveredShipments'
                          ]
                        }
                      ]
                    },
                    100
                  ]
                },
                2
              ]
            }
          }
        },
        {
          $sort: { 'consigneeName': 1 }
        },
        {
          $group: {
            _id: {
              country: '$_id.country'
            },
            countryTotalDeviatedShipments: {
              $sum: '$totalDeviatedShipments'
            },
            list: {
              $push: {
                consigneeId: '$_id.consigneeId',
                consigneeName: '$_id.consigneeName',
                totalDeliveredShipments: '$totalShipments',
                firstFilter: '$firstFilter',
                secondFilter: '$secondFilter',
                thirdFilter: '$thirdFilter',
                fourthFilter: '$fourthFilter',
                fifthFilter: '$fifthFilter',
                totalDeviatedDeliveredShipments: '$totalDeviatedShipments',
                deviatedPercentage: '$deviatedPercentage',
              }
            }
          }
        }
      ]
      console.log(`Query : ${JSON.stringify(query)}`)
      let result: any = await carrierBookingsModel.aggregate(query);

      return result;

    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  //not in use
  public getEtaDeviationShipmentCountryWiseInsights = async (datacode: any, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let dataCode = datacode;
      let filterQuery: any;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }

      key = 'createdBy';
      switch (dataCode) {
        case 2:
          filterQuery = { $lte: 2 };
          break;
        case 7:
          filterQuery = { $gt: 2, $lte: 7 };
          break;
        case 31:
          filterQuery = { $gt: 7, $lte: 31 };
          break;
        default:
          filterQuery = { $gt: 31 };
          break;
      }

      let result = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
          }
        },
        {
          $project: {
            _id: 0,
            docReference: '$docReference'
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$eta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  etaDeviationInDays: {
                    $divide: [
                      { $subtract: ['$changeInEta', '$eta'] },
                      1000 * 60 * 60 * 24
                    ]
                  }
                }
              },
              {
                $match: {
                  etaDeviationInDays: filterQuery
                }
              },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    carrierReference: '$carrierReference',
                    bookingReference: '$bookingReference',
                    invoiceNumber: '$invoiceNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$carrierReferenceId",
                                "$$carrierReference"
                              ]
                            },
                            {
                              $eq: [
                                "$bookingReferenceId",
                                "$$bookingReference"
                              ]
                            },
                            {
                              $eq: [
                                "$invoiceId",
                                "$$invoiceNumber"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            },
                            {
                              $ne: ['$ShipmentEventTime', '']
                            }
                          ]
                        }
                      }
                    },
                    // {   // {  //Commented by naveen as event time coming in date itself
                    //   $addFields: {
                    //     shipmentEventDate1: {
                    //       $dateFromString: {
                    //         dateString: {
                    //           $concat: [
                    //             { $dateToString: { date: "$shipmentEventDate", format: "%Y-%m-%d" } },
                    //             "T",
                    //             "$ShipmentEventTime",
                    //             "Z"
                    //           ]
                    //         },
                    //         format: "%Y-%m-%dT%H:%M:%SZ"
                    //       }
                    //     }
                    //   }
                    // },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              },
              {
                $project: {
                  _id: 0,
                  intransitEvent: '$intransitEvents',
                  dropoffCountry: '$dropoffCountry'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              country: '$carrierBookingLines.dropoffCountry'
            },
            count: {
              $sum: 1
            },
            emptyTruckPickUp: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Empty Truck Pick Up']
                  },
                  1, 0
                ]
              }
            },
            gateInOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Origin']
                  },
                  1, 0
                ]
              }
            },
            gateOutOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Origin']
                  },
                  1, 0
                ]
              }
            },
            exportCustomClearance: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Export Custom Clearance']
                  },
                  1, 0
                ]
              }
            },
            loadedOnVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Loaded On Vessel']
                  },
                  1, 0
                ]
              }
            },
            vesselMovement: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Vessel Movement']
                  },
                  1, 0
                ]
              }
            },
            dischargedFromVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Discharged From Vessel']
                  },
                  1, 0
                ]
              }
            },
            importClearence: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Import Clearence']
                  },
                  1, 0
                ]
              }
            },
            gateInDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Destination']
                  },
                  1, 0
                ]
              }
            },
            gateOutDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Destination']
                  },
                  1, 0
                ]
              }
            },
            atWH: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'At WH']
                  },
                  1, 0
                ]
              }
            },
            outForDelivery: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Out For Delivery']
                  },
                  1, 0
                ]
              }
            }
          }
        }
      ]);

      return result;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  //not in use
  public getEtaDeviationShipmentConsigneeWiseInsights = async (data: any, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let dataCode = Number(data.dataCode);
      let filterQuery: any;
      let key: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }

      key = 'createdBy';
      switch (dataCode) {
        case 2:
          filterQuery = { $lte: 2 };
          break;
        case 7:
          filterQuery = { $gt: 2, $lte: 7 };
          break;
        case 31:
          filterQuery = { $gt: 7, $lte: 31 };
          break;
        default:
          filterQuery = { $gt: 31 };
          break;
      }

      let result = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
            consigneeId: data.consigneeId,
            dropoffCountry: data.country
          }
        },
        {
          $project: {
            _id: 0,
            consigneeId: '$consigneeId',
            consigneeName: '$consigneeName',
            dropoffCountry: '$dropoffCountry',
            docReference: '$docReference'
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $ne: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$changeInEta" }, "date"] },
                          true
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$eta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  etaDeviationInDays: {
                    $divide: [
                      { $subtract: ['$changeInEta', '$eta'] },
                      1000 * 60 * 60 * 24
                    ]
                  }
                }
              },
              {
                $match: {
                  etaDeviationInDays: filterQuery
                }
              },
              {
                $lookup: {
                  from: 'intransitEvents',
                  let: {
                    carrierReference: '$carrierReference',
                    bookingReference: '$bookingReference',
                    invoiceNumber: '$invoiceNumber'
                  },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            {
                              $eq: [
                                "$carrierReferenceId",
                                "$$carrierReference"
                              ]
                            },
                            {
                              $eq: [
                                "$bookingReferenceId",
                                "$$bookingReference"
                              ]
                            },
                            {
                              $eq: [
                                "$invoiceId",
                                "$$invoiceNumber"
                              ]
                            },
                            {
                              $eq: [
                                { $eq: [{ $type: "$shipmentEventDate" }, "date"] },
                                true
                              ]
                            },
                            {
                              $ne: ['$ShipmentEventTime', '']
                            }
                          ]
                        }
                      }
                    },
                    // {
                    //   $addFields: {   // {  //Commented by naveen as event time coming in date itself
                    //     shipmentEventDate1: {
                    //       $dateFromString: {
                    //         dateString: {
                    //           $concat: [
                    //             { $dateToString: { date: "$shipmentEventDate", format: "%Y-%m-%d" } },
                    //             "T",
                    //             "$ShipmentEventTime",
                    //             "Z"
                    //           ]
                    //         },
                    //         format: "%Y-%m-%dT%H:%M:%SZ"
                    //       }
                    //     }
                    //   }
                    // },
                    {
                      $sort: { shipmentEventDate: -1 }
                    },
                    {
                      $limit: 1
                    },
                    {
                      $project: {
                        _id: 0,
                        eventGroup: '$eventGroup',
                        eventMapping: '$eventMapping',
                        shipmentEventName: '$shipmentEventName',
                        shipmentEventDate: '$shipmentEventDate',
                      }
                    }
                  ], 'as': 'intransitEvents'
                }
              },
              {
                $unwind: '$intransitEvents'
              },
              {
                $project: {
                  _id: 0,
                  intransitEvent: '$intransitEvents',
                  dropoffCountry: '$dropoffCountry'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              consigneeId: '$consigneeId',
              consigneeName: '$consigneeName',
              country: '$dropoffCountry'
            },
            count: {
              $sum: 1
            },
            emptyTruckPickUp: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Empty Truck Pick Up']
                  },
                  1, 0
                ]
              }
            },
            gateInOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Origin']
                  },
                  1, 0
                ]
              }
            },
            gateOutOrigin: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Origin']
                  },
                  1, 0
                ]
              }
            },
            exportCustomClearance: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Export Custom Clearance']
                  },
                  1, 0
                ]
              }
            },
            loadedOnVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Loaded On Vessel']
                  },
                  1, 0
                ]
              }
            },
            vesselMovement: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Vessel Movement']
                  },
                  1, 0
                ]
              }
            },
            dischargedFromVessel: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Discharged From Vessel']
                  },
                  1, 0
                ]
              }
            },
            importClearence: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Import Clearence']
                  },
                  1, 0
                ]
              }
            },
            gateInDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate In - Destination']
                  },
                  1, 0
                ]
              }
            },
            gateOutDestination: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Gate Out - Destination']
                  },
                  1, 0
                ]
              }
            },
            atWH: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'At WH']
                  },
                  1, 0
                ]
              }
            },
            outForDelivery: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$carrierBookingLines.intransitEvent.eventMapping', 'Out For Delivery']
                  },
                  1, 0
                ]
              }
            }
          }
        }
      ]);

      if (result.length == 0) {
        return {
          _id: null,
          count: 0,
          emptyTruckPickUp: 0,
          gateInOrigin: 0,
          gateOutOrigin: 0,
          exportCustomClearance: 0,
          loadedOnVessel: 0,
          vesselMovement: 0,
          dischargedFromVessel: 0,
          importClearence: 0,
          gateInDestination: 0,
          gateOutDestination: 0,
          atWH: 0,
          outForDelivery: 0
        }
      }
      return result[0];
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getDeliveredDeviationShipmentCountryWiseInsights = async (filterDetails: any, shipmentType: String, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let dateDiffCal: any;
      let firstFilter: any;
      let secondFilter: any;
      let thirdFilter: any;
      let fourthFilter: any;
      let key: any;
      console.log('entered')
      let filter: any = {
        filterOn: filterDetails?.filterOn || 'YTD',
        startDate: filterDetails?.startDate || '',
        endDate: filterDetails?.endDate || ''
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

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }
      key = 'authorizedUserIds';

      switch (shipmentType) {
        case 'Ocean':
          dateDiffCal = {
            $divide: [
              { $subtract: ['$deliveredDate', '$eta'] },
              1000 * 60 * 60 * 24
            ]
          };
          firstFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.deliveredDeviationInDays', 0]
                    },
                    {
                      $lte: ['$carrierBookingLines.deliveredDeviationInDays', 2]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          secondFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.deliveredDeviationInDays', 2]
                    },
                    {
                      $lte: ['$carrierBookingLines.deliveredDeviationInDays', 7]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          thirdFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.deliveredDeviationInDays', 7]
                    },
                    {
                      $lte: ['$carrierBookingLines.deliveredDeviationInDays', 31]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fourthFilter = {
            $sum: {
              $cond: [
                { $gt: ['$carrierBookingLines.deliveredDeviationInDays', 31] },
                1, 0
              ]
            }
          };
          break;
        case 'Air':
          dateDiffCal = {
            $divide: [
              { $subtract: ['$deliveredDate', '$eta'] },
              1000 * 60 * 60
            ]
          };
          firstFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.deliveredDeviationInDays', 0]
                    },
                    {
                      $lte: ['$carrierBookingLines.deliveredDeviationInDays', 2]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          secondFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.deliveredDeviationInDays', 2]
                    },
                    {
                      $lte: ['$carrierBookingLines.deliveredDeviationInDays', 12]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          thirdFilter = {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gt: ['$carrierBookingLines.deliveredDeviationInDays', 12]
                    },
                    {
                      $lte: ['$carrierBookingLines.deliveredDeviationInDays', 24]
                    }
                  ]
                },
                1, 0
              ]
            }
          };
          fourthFilter = {
            $sum: {
              $cond: [
                { $gt: ['$carrierBookingLines.deliveredDeviationInDays', 24] },
                1, 0
              ]
            }
          };
          break;
        default:
          break;
      }

      let query: any = [
        {
          $match: {
            [key]: userName,
            modeOfShipment: shipmentType
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $eq: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$deliveredDate" }, "date"] },
                          true
                        ]
                      },
                      {
                        $and: [
                          {
                            $gte: ["$deliveredDate", new Date(filterObj.startDate)]
                          },
                          {
                            $lte: ["$deliveredDate", new Date(filterObj.endDate)]
                          }
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$eta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  deliveredDeviationInDays: dateDiffCal
                }
              },
              {
                $project: {
                  _id: 0,
                  dropoffCountry: {
                    $cond: [
                      {
                        $eq: [{ $type: '$route.destinationDetails.location' }, 'missing']
                      },
                      '', '$route.destinationDetails.location'
                    ]
                  },
                  dropoffCountryCode: {
                    $cond: [
                      {
                        $eq: [{ $type: '$route.destinationDetails.locationCode' }, 'missing']
                      },
                      '', '$route.destinationDetails.locationCode'
                    ]
                  },
                  deliveredDeviationInDays: '$deliveredDeviationInDays'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              country: '$carrierBookingLines.dropoffCountry',
              countryCode: '$carrierBookingLines.dropoffCountryCode',
              consigneeId: '$consigneeId',
              consigneeName: '$consigneeName'
            },
            totalDeliveredShipments: {
              $sum: 1
            },
            firstFilter: firstFilter,
            secondFilter: secondFilter,
            thirdFilter: thirdFilter,
            fourthFilter: fourthFilter
          }
        },
        {
          $addFields: {
            totalDeviatedDeliveredShipments: {
              $add: [
                '$firstFilter',
                '$secondFilter',
                '$thirdFilter',
                '$fourthFilter'
              ]
            }
          }
        },
        {
          $addFields: {
            deviatedPercentage: {
              $round: [
                {
                  $multiply: [
                    {
                      $divide: [
                        '$totalDeviatedDeliveredShipments',
                        {
                          $cond: [
                            {
                              $eq: ['$totalDeliveredShipments', 0]
                            },
                            1, '$totalDeliveredShipments'
                          ]
                        }
                      ]
                    },
                    100
                  ]
                },
                2
              ]
            }
          }
        },
        {
          $sort: { 'totalDeviatedDeliveredShipments': 1 }
        },
        {
          $group: {
            _id: {
              country: '$_id.country',
              countryCode: '$_id.countryCode'
            },
            countryTotalDeviatedDeliveredShipments: {
              $sum: '$totalDeviatedDeliveredShipments'
            },
            list: {
              $push: {
                consigneeId: '$_id.consigneeId',
                consigneeName: '$_id.consigneeName',
                totalDeliveredShipments: '$totalDeliveredShipments',
                firstFilter: '$firstFilter',
                secondFilter: '$secondFilter',
                thirdFilter: '$thirdFilter',
                fourthFilter: '$fourthFilter',
                totalDeviatedDeliveredShipments: '$totalDeviatedDeliveredShipments',
                deviatedPercentage: '$deviatedPercentage',
              }
            }
          }
        }
      ]

      console.log(`Query:${JSON.stringify(query)}`);

      let result = await carrierBookingsModel.aggregate(query);

      return result;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public getDeliveredDeviationShipmentConsigneeWiseInsights = async (username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let key: any;
      let partyId: any;
      let partyIdValue: any;
      let partyName: any;
      let partyNameValue: any;

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //     partyId = 'shipperId';
      //     partyName = 'shipperName';
      //     partyIdValue = '$shipperId';
      //     partyNameValue = '$shipperName';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //     partyId = 'consigneeId';
      //     partyName = 'consigneeName';
      //     partyIdValue = '$consigneeId';
      //     partyNameValue = '$consigneeName';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //     partyId = 'carrierId';
      //     partyName = 'carrierName';
      //     partyIdValue = '$carrierId';
      //     partyNameValue = '$carrierName';
      //   }
      // } else {
      //   return [];
      // }

      key = 'createdBy';

      let result = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
          }
        },
        {
          $project: {
            _id: 0,
            consigneeId: '$consigneeId',
            consigneeName: '$consigneeName',
            shipperId: '$shipperId',
            shipperName: '$shipperName',
            carrierId: '$carrierId',
            carrierName: '$carrierName',
            docReference: '$docReference'
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $eq: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$deliveredDate" }, "date"] },
                          true
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$eta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  deliveredDeviationInDays: {
                    $divide: [
                      { $subtract: ['$deliveredDate', '$eta'] },
                      1000 * 60 * 60 * 24
                    ]
                  }
                }
              },
              {
                $project: {
                  _id: 0,
                  dropoffCountry: '$dropoffCountry',
                  deliveredDeviationInDays: '$deliveredDeviationInDays'
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              [partyId]: partyIdValue,
              [partyName]: partyNameValue
            },
            totalDeliveredShipments: {
              $sum: 1
            },
            twoDaysDeviatedShipments: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      {
                        $gt: ['$carrierBookingLines.deliveredDeviationInDays', 0]
                      },
                      {
                        $lte: ['$carrierBookingLines.deliveredDeviationInDays', 2]
                      }
                    ]
                  },
                  1, 0
                ]
              }
            },
            weekDeviatedDeliveredShipments: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      {
                        $gt: ['$carrierBookingLines.deliveredDeviationInDays', 2]
                      },
                      {
                        $lte: ['$carrierBookingLines.deliveredDeviationInDays', 7]
                      }
                    ]
                  },
                  1, 0
                ]
              }
            },
            monthDeviatedDeliveredShipments: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      {
                        $gt: ['$carrierBookingLines.deliveredDeviationInDays', 7]
                      },
                      {
                        $lte: ['$carrierBookingLines.deliveredDeviationInDays', 31]
                      }
                    ]
                  },
                  1, 0
                ]
              }
            },
            greaterThanMonthdeviatedDeliveredShipments: {
              $sum: {
                $cond: [
                  { $gt: ['$carrierBookingLines.deliveredDeviationInDays', 31] },
                  1, 0
                ]
              }
            }
          }
        },
        {
          $addFields: {
            totalDeviatedDeliveredShipments: {
              $add: [
                '$twoDaysDeviatedShipments',
                '$weekDeviatedDeliveredShipments',
                '$monthDeviatedDeliveredShipments',
                '$greaterThanMonthdeviatedDeliveredShipments'
              ]
            }
          }
        },
        {
          $addFields: {
            deviatedPercentage: {
              $round: [
                {
                  $multiply: [
                    {
                      $divide: [
                        '$totalDeviatedDeliveredShipments',
                        {
                          $cond: [
                            {
                              $eq: ['$totalDeliveredShipments', 0]
                            },
                            1, '$totalDeliveredShipments'
                          ]
                        }
                      ]
                    },
                    100
                  ]
                },
                2
              ]
            }
          }
        },
        {
          $sort: { 'totalDeviatedDeliveredShipments': 1 }
        }
      ]);

      return result;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  //drop Off trend
  public getDropOffTrend = async (filterDetails: any, countryCode: string, shipmentType: string, username: any, clientroles: any) => {
    try {

      const userName = username;
      const clientRoles = clientroles;
      let key: any;

      let filter: any = {
        filterOn: filterDetails.filterOn,
        startDate: filterDetails.startDate,
        endDate: filterDetails.endDate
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

      // if (clientRoles === 'consignee' || clientRoles === 'shipper' || clientRoles == 'forwarder') {
      //   if (clientRoles.includes('consignee')) {
      //     key = 'consigneeId';
      //   } else if (clientRoles.includes('shipper')) {
      //     key = 'shipperId';
      //   } else if (clientRoles.includes('forwarder')) {
      //     key = 'createdBy';
      //   }
      // } else {
      //   return [];
      // }
      // key = 'createdBy';
      key = 'authorizedUserIds';

      let result = await carrierBookingsModel.aggregate([
        {
          $match: {
            [key]: userName,
            dropoffCountry: countryCode == 'all' ? { $nin: [] } : countryCode,
            modeOfShipment: shipmentType
          }
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: "$docReference"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $eq: [
                          "$docReference",
                          "$$docReference"
                        ]
                      },
                      {
                        $eq: [
                          "$shipmentStatus",
                          "delivered",
                        ]
                      },
                      {
                        $eq: [
                          "$brStatus",
                          "accepted",
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$deliveredDate" }, "date"] },
                          true
                        ]
                      },
                      {
                        $and: [
                          {
                            $gte: ["$deliveredDate", new Date(filterObj.startDate)]
                          },
                          {
                            $lte: ["$deliveredDate", new Date(filterObj.endDate)]
                          }
                        ]
                      },
                      {
                        $eq: [
                          { $eq: [{ $type: "$eta" }, "date"] },
                          true
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $addFields: {
                  deliveredDeviationInDays: {
                    $divide: [
                      { $subtract: ['$deliveredDate', '$eta'] },
                      1000 * 60 * 60 * 24
                    ]
                  }
                }
              },
              {
                $project: {
                  _id: 0,
                  dropoffCountry: {
                    $cond: [
                      {
                        $eq: [{ $type: '$route.destinationDetails.location' }, 'missing']
                      },
                      '', '$route.destinationDetails.location'
                    ]

                  },
                  dropoffCountryCode: {
                    $cond: [
                      {
                        $eq: [{ $type: '$route.destinationDetails.locationCode' }, 'missing']
                      },
                      '', '$route.destinationDetails.locationCode'
                    ]

                  },
                  deliveredDeviationInDays: '$deliveredDeviationInDays',
                  carrier: shipmentType == 'Ocean' ? '$carrierName' : {
                    $cond: [
                      {
                        $eq: [{ $type: '$carrier' }, 'missing']
                      },
                      '', '$carrier'
                    ]
                  }
                }
              }
            ], 'as': 'carrierBookingLines'
          }
        },
        {
          $unwind: '$carrierBookingLines'
        },
        {
          $group: {
            _id: {
              carrierName: '$carrierBookingLines.carrier'
            },
            dropOffCount: {
              $sum: 1
            }
          }
        },
        {
          $sort: { dropOffCount: -1 }
        },
        {
          $limit: 5
        }
      ]);

      return result;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }

  public flatArray(arr: any, depth = 1) {
    return depth > 0
      ? arr.reduce((acc: any, val: any) => acc.concat(Array.isArray(val) ? this.flatArray(val, depth - 1) : val), [])
      : arr.slice();
  }

}

export default DashboardService;
