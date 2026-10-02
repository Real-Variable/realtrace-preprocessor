import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { isEmpty } from '../utils/util';
import xlsx from 'xlsx';
import { validate } from 'class-validator';
import BookingRequestsValidtion from '../validations/bookingRequestsValidations';
import partyMasterModel from '../models/partyMasterModel';
import purchaseOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import purchaseOrderLinesModel from '../models/purchasOrderModel/purchaseOrderLinesModel';
import bookingRequestModel from '../models/bookingRequestsModel/bookingRequestsModel';
import moment from 'moment';
import packageDraftsModel from '../models/bookingRequestsModel/packageDraftModel';
import { ObjectId } from 'mongoose';
import session from 'express-session';
import carrierBookingsModel from '../models/carrierBookingsModel/carrierBookingsModel';

class BookingRequestService {
  public bookingRequestsValidtion = new BookingRequestsValidtion();
  public partyMasterModel = partyMasterModel;
  public packageDraftsModel = packageDraftsModel;

  public bookingRequests = async (path: any, fileUpload: any, session: any) => {
    const uploadPath = path;
    const fileData = fileUpload;
    const sessionData = session;
    const userName = sessionData.getUsername();

    try {
      const file = xlsx.readFile(uploadPath, { type: 'binary', cellDates: true });
      const sheetNames = file.SheetNames;
      sheetNames.length = 1;
      const totalSheets = sheetNames.length;
      const parsedData: any = [];
      for (let i = 0; i < totalSheets; i++) {
        const tempData = xlsx.utils.sheet_to_json(file.Sheets[sheetNames[i]]);
        parsedData.push(...tempData);
      }

      console.log('parsedData br', parsedData);

      const formatedJson: any = [];
      let found = false;
      for (let i = 0; i < parsedData.length; i++) {
        let index: any;
        for (let k = 0; k < formatedJson.length; k++) {
          if (formatedJson[k]['invoiceNumber'] === parsedData[i]['Invoice #'].toString() && formatedJson[k]['forwarderBookingReference'] === parsedData[i]['Forwarder Booking Ref #'].toString()) {
            index = k;
          }
        }
        let foundKeyValue: any;
        for (const key in formatedJson[index]) {
          if (key === 'invoiceNumber') {
            foundKeyValue = formatedJson[index][key];
          }
          if (key === 'forwarderBookingReference') {
            foundKeyValue = formatedJson[index][key];
          }
        }
        if (foundKeyValue !== parsedData[i]['Invoice #'].toString() && foundKeyValue !== parsedData[i]['Forwarder Booking Ref #'].toString()) {
          for (let j = 0; j < parsedData.length; j++) {
            if (!found) {
              if ((parsedData[i]['Invoice #'].toString() === parsedData[j]['Invoice #'].toString()) && (parsedData[i]['Forwarder Booking Ref #'].toString() === parsedData[j]['Forwarder Booking Ref #'].toString())) {
                const tempObj = {
                  purchaseOrderNumber: (parsedData[i]['Order #'] ??= 'NA'),
                  invoiceDate: parsedData[i]['Invoice Date'] ? new Date(parsedData[i]['Invoice Date']).toISOString().slice(0, 10) : '',
                  pickupLocation: (parsedData[i]['Pick Up Location'] ??= ''),
                  pickupCountry: (parsedData[i]['Pick Up Country'] ??= ''),
                  pickupZipCode: parsedData[i]['Pick Up ZIP Code'] ? parsedData[i]['Pick Up ZIP Code'].toString() : '',
                  pickupDate: parsedData[i]['Pick Up Date'] ? new Date(parsedData[i]['Pick Up Date']).toISOString().slice(0, 10) : '',
                  readyBytime: parsedData[i]['Ready By Time'] ? new Date(parsedData[i]['Ready By Time']).toLocaleTimeString('it-IT') : '',
                  consigneeID: (parsedData[i]['Consignee ID'] ??= ''),
                  consigneeName: (parsedData[i]['Consignee Name'] ??= ''),
                  dropoffLocation: (parsedData[i]['Drop Off Location'] ??= ''),
                  dropoffCountry: (parsedData[i]['Drop Off Country'] ??= ''),
                  dropoffZipCode: parsedData[i]['Drop Off ZIP Code'] ? parsedData[i]['Drop Off ZIP Code'].toString() : '',
                  consigneeEamilAddress: parsedData[i]['Consignee Mail'] ? parsedData[i]['Consignee Mail'].toString() : '',
                  consingneeContactNumber: parsedData[i]['Consignee Mobile#'] ? parsedData[i]['Consignee Mobile#'].toString() : '',
                  modeofShipment: (parsedData[i]['Mode Of Shipment'] ??= ''),
                  forwarderID: (parsedData[i]['Forwarder ID'] ??= ''),
                  forwarderName: (parsedData[i]['Forwarder Name'] ??= ''),
                  invoiceNumber: parsedData[i]['Invoice #'] ? parsedData[i]['Invoice #'].toString() : '',
                  forwarderBookingReference: parsedData[i]['Forwarder Booking Ref #'] ? parsedData[i]['Forwarder Booking Ref #'].toString() : '',
                  chaID: (parsedData[i]['CHA ID'] ??= ''),
                  chaName: (parsedData[i]['CHA Name'] ??= ''),
                  requestedDateOfDelivery: parsedData[i]['Requested Date Of Delivery']
                    ? new Date(parsedData[i]['Requested Date Of Delivery']).toISOString().slice(0, 10)
                    : '',
                  incoTerms: parsedData[i]['Inco Terms'] ? parsedData[i]['Inco Terms'] : '',
                  lines: [
                    {
                      commodityType: (parsedData[i]['Commodity Type'] ??= ''),
                      itemName: (parsedData[i]['Item Name'] ??= ''),
                      itemDescription: (parsedData[i]['Item Description'] ??= ''),
                      hscode: parsedData[i]['HS Code'] ? parsedData[i]['HS Code'].toString() : '',
                      hscodeDescription: (parsedData[i]['HS Code Description'] ??= ''),
                      batchNumber: parsedData[i]['Batch #'] ? parsedData[i]['Batch #'].toString() : '',
                      lotNumber: parsedData[i]['LOT #'] ? parsedData[i]['LOT #'].toString() : '',
                      serialNumber: parsedData[i]['Serial #'] ? parsedData[i]['Serial #'].toString() : '',
                      numberofPackages: parsedData[i]['# of Packages'] ? parsedData[i]['# of Packages'] : '',
                      type: (parsedData[i]['Package Type'] ??= ''),
                      weight: parsedData[i]['Package Weight'] ? parsedData[i]['Package Weight'].toString() : '',
                      length: parsedData[i]['Length'] ? parsedData[i]['Length'].toString() : '',
                      height: parsedData[i]['Height'] ? parsedData[i]['Height'].toString() : '',
                      width: parsedData[i]['Width'] ? parsedData[i]['Width'].toString() : '',
                      specialInstructions: (parsedData[i]['Special Instructions'] ??= ''),
                      hazardousGoods: (parsedData[i]['HZ Goods'] ??= ''),
                      shipmentDate: parsedData[i]['Shipment Date'] ? new Date(parsedData[i]['Shipment Date']).toISOString().slice(0, 10) : '',
                      shipmentDescription: (parsedData[i]['Shipment Description'] ??= ''),
                      forwarderID: (parsedData[i]['Forwarder ID'] ??= ''),
                      forwarderName: (parsedData[i]['Forwarder Name'] ??= ''),
                      quantity: parsedData[i]['QTY'] ? parsedData[i]['QTY'].toString() : '',
                      requestedDateOfDelivery: parsedData[i]['Requested Date Of Delivery']
                        ? new Date(parsedData[i]['Requested Date Of Delivery']).toISOString().slice(0, 10)
                        : '',
                      sscc: parsedData[i]['SSCC'] ?? '',
                      grai: parsedData[i]['GRAI'] ?? '',
                    },
                  ],
                };
                formatedJson.push(tempObj);
                found = true;
              }
            }

            if (parsedData.length == j + 1) {
              found = false;
            }
          }
        } else {
          const tempObj2 = {
            commodityType: (parsedData[i]['Commodity Type'] ??= ''),
            itemName: (parsedData[i]['Item Name'] ??= ''),
            itemDescription: (parsedData[i]['Item Description'] ??= ''),
            hscode: parsedData[i]['HS Code'] ? parsedData[i]['HS Code'].toString() : '',
            hscodeDescription: (parsedData[i]['HS Code Description'] ??= ''),
            batchNumber: parsedData[i]['Batch #'] ? parsedData[i]['Batch #'].toString() : '',
            lotNumber: parsedData[i]['LOT #'] ? parsedData[i]['LOT #'].toString() : '',
            serialNumber: parsedData[i]['Serial #'] ? parsedData[i]['Serial #'].toString() : '',
            numberofPackages: parsedData[i]['# of Packages'] ? parsedData[i]['# of Packages'] : '',
            type: (parsedData[i]['Package Type'] ??= ''),
            weight: parsedData[i]['Package Weight'] ? parsedData[i]['Package Weight'].toString() : '',
            length: parsedData[i]['Length'] ? parsedData[i]['Length'].toString() : '',
            height: parsedData[i]['Height'] ? parsedData[i]['Height'].toString() : '',
            width: parsedData[i]['Width'] ? parsedData[i]['Width'].toString() : '',
            specialInstructions: (parsedData[i]['Special Instructions'] ??= ''),
            hazardousGoods: (parsedData[i]['HZ Goods'] ??= ''),
            shipmentDate: parsedData[i]['Shipment Date'] ? new Date(parsedData[i]['Shipment Date']).toISOString().slice(0, 10) : '',
            shipmentDescription: (parsedData[i]['Shipment Description'] ??= ''),
            forwarderID: (parsedData[i]['Forwarder ID'] ??= ''),
            forwarderName: (parsedData[i]['Forwarder Name'] ??= ''),
            quantity: parsedData[i]['QTY'] ? parsedData[i]['QTY'].toString() : '',
            requestedDateOfDelivery: parsedData[i]['Requested Date Of Delivery']
              ? new Date(parsedData[i]['Requested Date Of Delivery']).toISOString().slice(0, 10)
              : '',
            sscc: parsedData[i]['SSCC'] ?? '',
            grai: parsedData[i]['GRAI'] ?? '',
          };
          formatedJson[index]['lines'].push(tempObj2);
        }
      }
      const checkErrors = formatedJson.map(async (obj: any) => {
        const valid: any = await this.bookingRequestsValidtion.bookingRequestsValidation(obj, session);
        if (!valid.status) {
          //checking for header validations first then line validations
          const linesCheck = obj.lines.map(async (item: any) => {
            const linesValid: any = await this.bookingRequestsValidtion.brLinesValidation(item);
            if (!linesValid.status) {
              (item['preCheckValidationMessage'] = linesValid['errorData']), (item['preCheckValidationStatus'] = false);
              obj['preCheckValidationStatus'] = false;
            } else {
              (item['preCheckValidationMessage'] = linesValid['errorData']), (item['preCheckValidationStatus'] = true);
            }
            return item;
          });
          const onlyLinesData = await Promise.all(linesCheck);
          (obj['preCheckValidationMessage'] = valid['errorData']), (obj['preCheckValidationStatus'] = false);
        } else {
          //if no errors update all lines validation status to true
          const linesCheck = obj.lines.map(async (item: any) => {
            (item['preCheckValidationMessage'] = ['Valid']), (item['preCheckValidationStatus'] = true);
            return item;
          });
          (obj['preCheckValidationMessage'] = valid['errorData']), (obj['preCheckValidationStatus'] = true);
        }
        return obj;
      });
      const finalData = await Promise.all(checkErrors);
      return { finalData: finalData, file: fileData };
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public bookingRequestSubmit = async (validateData: any, fileData: any, session: any) => {
    const data = validateData;
    const file = fileData;
    const sessionData = session;

    try {
      const check = data.map(async (obj: any) => {
        const valid: any = await this.bookingRequestsValidtion.bookingRequestsAndValidtion(obj);
        return obj;
      });
      const finalData: any = await Promise.all(check);
      return finalData;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public acceptedPOlines = async (sessionData: any, payload: any): Promise<any> => {
    const session = sessionData;
    const userName = session.getUsername();

    try {
      const startOfYear = moment().startOf('year').toISOString();
      const endOfYear = moment().endOf('year').toISOString();

      const startOfMonth = moment().startOf('month').toISOString();
      const endOfMonth = moment().endOf('month').toISOString();

      const startOfQuarter = moment().startOf('quarter').toISOString();
      const endOfQuarter = moment().endOf('quarter').toISOString();

      let startDate: any = payload.fromDate || '';
      let endDate: any = payload.toDate || '';

      if (payload.filterOn === 'YTD') {
        startDate = startOfYear;
        endDate = endOfYear;
      } else if (payload.filterOn === 'QTD') {
        startDate = startOfQuarter;
        endDate = endOfQuarter;
      } else if (payload.filterOn === 'MTD') {
        startDate = startOfMonth;
        endDate = endOfMonth;
      } else if (payload.filterOn === 'CUSTOM') {
        startDate = startDate ? new Date(startDate).toISOString() : '';
        endDate = endDate ? new Date(endDate).toISOString() : '';
      } else {
        throw new HttpException(400, 'Invalid filterOn value');
      }
      let acceptedPOquery = [];
      if (payload.finalPOlinesWithDrafts) {
        acceptedPOquery = [
          {
            $match: {
              supplierId: userName,
              activeStatus: 'active',
              currentPoStatus: 'accepted',
            },
          },
          {
            $lookup: {
              from: 'purchaseOrderLines',
              let: {
                poID: '$poID',
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: ['$poID', '$$poID'],
                        },
                        ...(startDate && endDate
                          ? [
                              {
                                $gte: ['$needByDate', new Date(startDate)],
                              },
                              {
                                $lte: ['$needByDate', new Date(endDate)],
                              },
                            ]
                          : []),
                      ],
                    },
                  },
                },
                {
                  $lookup: {
                    from: 'purchaseOrder',
                    let: { poID: '$poID' },
                    pipeline: [
                      {
                        $match: {
                          $expr: {
                            $eq: ['$poID', '$$poID'],
                          },
                        },
                      },
                      {
                        $project: {
                          _id: 0,
                          purchaseOrderDate: {
                            $dateToString: {
                              format: '%d-%m-%Y',
                              date: { $toDate: '$purchaseOrderDate' },
                            },
                          },
                          customerId: 1,
                          customerName: 1,
                          shipToCountry: 1,
                          shipToAddress: 1,
                          // Include other desired fields from purchaseOrderModel
                        },
                      },
                    ],
                    as: 'purchaseOrderHeader',
                  },
                },
                {
                  $unwind: '$purchaseOrderHeader',
                },
                {
                  $addFields: {
                    purchaseOrderDate: '$purchaseOrderHeader.purchaseOrderDate',
                    customerId: '$purchaseOrderHeader.customerId',
                    customerName: '$purchaseOrderHeader.customerName',
                    shipToCountry: '$purchaseOrderHeader.shipToCountry',
                    shipToAddress: '$purchaseOrderHeader.shipToAddress',
                  },
                },
                {
                  $project: {
                    purchaseOrderHeader: 0,
                  },
                },
              ],
              as: 'poLines',
            },
          },
          {
            $unwind: '$poLines',
          },
          {
            $group: {
              _id: null,
              poLines: { $push: '$poLines' },
            },
          },
          {
            $project: {
              _id: 0,
              poLines: 1,
            },
          },
          {
            $unwind: '$poLines',
          },
          {
            $replaceRoot: {
              newRoot: '$poLines',
            },
          },
          {
            $lookup: {
              from: 'packagedrafts',
              let: { poLineReference: '$_id' },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [{ $eq: ['$poLineReference', '$$poLineReference'] }, { $eq: ['$createFBRselected', true] }],
                    },
                  },
                },
              ],
              as: 'packageInfo',
            },
          },
          {
            $addFields: {
              packageInfo: { $arrayElemAt: ['$packageInfo', 0] },
              needByDate: {
                $dateToString: {
                  format: '%d-%m-%Y',
                  date: { $toDate: '$needByDate' },
                },
              },
              createdDate: {
                $dateToString: {
                  format: '%d-%m-%Y',
                  date: { $toDate: '$createdDate' },
                },
              },
              updatedDate: {
                $dateToString: {
                  format: '%d-%m-%Y',
                  date: { $toDate: '$updatedDate' },
                },
              },
            },
          },
          {
            $match: {
              packageInfo: { $exists: true },
            },
          },
        ];
        if (payload.selectedPoIds) {
          console.log('selectedPoIds first', payload.selectedPoIds);
          let selectedIds: string[];
          if (payload.selectedPoIds.includes(',')) {
            selectedIds = payload.selectedPoIds.split(',');
          } else {
            selectedIds = [payload.selectedPoIds];
          }
          if (selectedIds.length > 0) {
            console.log('selectedPoIds', selectedIds); // Replace with your array of _ids
            const updateQuery = { $set: { createFBRselected: true } };
            await this.packageDraftsModel.updateMany({ poLineReference: { $in: selectedIds } }, updateQuery);
          }
        }
      } else {
        acceptedPOquery = [
          {
            $match: {
              supplierId: userName,
              activeStatus: 'active',
              currentPoStatus: 'accepted',
            },
          },
          {
            $lookup: {
              from: 'purchaseOrderLines',
              let: {
                poID: '$poID',
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: ['$poID', '$$poID'],
                        },
                        ...(startDate && endDate
                          ? [
                              {
                                $gte: ['$needByDate', new Date(startDate)],
                              },
                              {
                                $lte: ['$needByDate', new Date(endDate)],
                              },
                            ]
                          : []),
                      ],
                    },
                  },
                },
                {
                  $lookup: {
                    from: 'purchaseOrder',
                    let: { poID: '$poID' },
                    pipeline: [
                      {
                        $match: {
                          $expr: {
                            $eq: ['$poID', '$$poID'],
                          },
                        },
                      },
                      {
                        $project: {
                          _id: 0,
                          purchaseOrderDate: {
                            $dateToString: {
                              format: '%d-%m-%Y',
                              date: { $toDate: '$purchaseOrderDate' },
                            },
                          },
                          customerId: 1,
                          customerName: 1,
                          shipToCountry: 1,
                          shipToAddress: 1,
                          // Include other desired fields from purchaseOrderModel
                        },
                      },
                    ],
                    as: 'purchaseOrderHeader',
                  },
                },
                {
                  $unwind: '$purchaseOrderHeader',
                },
                {
                  $addFields: {
                    purchaseOrderDate: '$purchaseOrderHeader.purchaseOrderDate',
                    customerId: '$purchaseOrderHeader.customerId',
                    customerName: '$purchaseOrderHeader.customerName',
                    shipToCountry: '$purchaseOrderHeader.shipToCountry',
                    shipToAddress: '$purchaseOrderHeader.shipToAddress',
                  },
                },
                {
                  $project: {
                    purchaseOrderHeader: 0,
                  },
                },
              ],
              as: 'poLines',
            },
          },
          {
            $unwind: '$poLines',
          },
          {
            $group: {
              _id: null,
              poLines: { $push: '$poLines' },
            },
          },
          {
            $project: {
              _id: 0,
              poLines: 1,
            },
          },
          {
            $unwind: '$poLines',
          },
          {
            $replaceRoot: {
              newRoot: '$poLines',
            },
          },
          {
            $lookup: {
              from: 'packagedrafts',
              let: { poLineReference: '$_id' },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [{ $eq: ['$poLineReference', '$$poLineReference'] }],
                    },
                  },
                },
              ],
              as: 'packageInfo',
            },
          },
          {
            $addFields: {
              packageInfo: { $arrayElemAt: ['$packageInfo', 0] },
              needByDate: {
                $dateToString: {
                  format: '%d-%m-%Y',
                  date: { $toDate: '$needByDate' },
                },
              },
              createdDate: {
                $dateToString: {
                  format: '%d-%m-%Y',
                  date: { $toDate: '$createdDate' },
                },
              },
              updatedDate: {
                $dateToString: {
                  format: '%d-%m-%Y',
                  date: { $toDate: '$updatedDate' },
                },
              },
            },
          },
          {
            $match: {
              $or: [{ packageInfo: { $exists: false } }, { 'packageInfo.createFBRselected': false }],
            },
          },
        ];
      }
      const acceptedPOLines: any = await purchaseOrderModel.aggregate(acceptedPOquery);
      console.log('acceptedPOLines', acceptedPOLines.length);
      return [...acceptedPOLines];
    } catch (error) {
      console.log(error);
      throw new HttpException(500, error.message);
    }
  };

  public addDraftPackageInfo = async (sessionData: any, payload: any): Promise<any> => {
    const session = sessionData;
    const userName = session.getUsername();
    try {
      if (payload.poLineReference) {
        const existPoLine = await this.packageDraftsModel.deleteMany({ poLineReference: payload.poLineReference });
      }
      const uploadPackageInfo = await this.packageDraftsModel.create({ ...payload, createdBy: userName });
      return uploadPackageInfo;
    } catch (error) {
      console.log(error);
      throw new HttpException(500, error.message);
    }
  };

  public deleteDraftPackageInfo = async (sessionData: any, payload: any): Promise<any> => {
    const session = sessionData;
    const userName = session.getUsername();
    try {
      const data = payload.ids.map(async (id: ObjectId) => {
        console.log('id', id);
        const deletePackage = await this.packageDraftsModel.deleteMany({ poLineReference: id });
        return deletePackage;
      });
      const deleted = await Promise.all(data);
      return deleted;
    } catch (error) {
      console.log(error);
      throw new HttpException(500, error.message);
    }
  };

  public generateBRforForwarder = async (sessionData: any, payload: any): Promise<any> => {
    const session = sessionData;
    const userName = session.getUsername();
    try {
      console.log('payload in preprocessor -->', payload);
      const mappingKeys = {
        //left side key are payload keys  //right side keys are new keys(db keys)
        purchaseOrderNumber: 'purchaseOrderNumber',
        invoiceDate: 'invoiceDate',
        pickupLocation: 'pickupLocation',
        pickupCountry: 'pickupCountry',
        pickupZipCode: 'pickupZipCode',
        pickupDate: 'pickupDate',
        readyByTime: 'readyByTime',
        consigneeID: 'consigneeID',
        consigneeName: 'consigneeName',
        dropoffLocation: 'dropoffLocation',
        dropoffCountry: 'dropoffCountry',
        dropoffZipCode: 'dropoffZipCode',
        consigneeEmailAddress: 'consigneeEmailAddress',
        consigneeContactNumber: 'consigneeContactNumber',
        modeOfShipment: 'modeOfShipment',
        forwarderID: 'forwarderID',
        forwarderName: 'forwarderName',
        invoiceNo: 'invoiceNumber',
        forwarderBookingReference: 'forwarderBookingReference',
        chaID: 'chaID',
        chaName: 'chaName',
        requestedDateOfDelivery: 'requestedDateOfDelivery',
        incoTerms: 'incoTerms',
        commodityType: 'commodityType',
        itemName: 'itemName',
        itemDescription: 'itemDescription',
        hscode: 'hscode',
        hscodeDescription: 'hscodeDescription',
        batchNumber: 'batchNumber',
        lotNumber: 'lotNumber',
        serialNumber: 'serialNumber',
        noOfPackages: 'numberofPackages',
        packageType: 'type',
        packageWeight: 'weight',
        length: 'length',
        height: 'height',
        width: 'width',
        specialInstructions: 'specialInstructions',
        hzCode: 'hazardousGoods',
        shipmentDate: 'shipmentDate',
        shipmentDescription: 'shipmentDescription',
        quantity: 'quantity',
        // packageInfo: 'packageInfo',
        number: 'number',
        shipmentNumber: 'shipmentNumber',
      };
      const flattenLinesData: any[] = await this.flattenPayload(payload);
      const transformedPayloadData = await this.transformPayloadData(flattenLinesData, mappingKeys);
      const bookingRequests = await this.separateFields(transformedPayloadData);
      //  validations
      const validations = bookingRequests.map(async (obj: any) => {
        const valid: any = await this.bookingRequestsValidtion.bookingRequestsFormValidtions(obj);
        if (!valid.status) {
          obj['preCheckValidationStatus'] = false;
          obj['errorData'] = valid.errorData;
        } else {
          obj['preCheckValidationStatus'] = true;
          obj['errorData'] = valid.errorData;
        }
        return obj;
      });

      const bookingRequestsWithValidations: any[] = await Promise.all(validations);
      const errorResults = bookingRequestsWithValidations.filter(obj => !obj.preCheckValidationStatus);
      if (errorResults.length > 0) {
        const errorData = errorResults.reduce((acc, obj) => acc.concat(obj.errorData), []);
        return { status: false, message: errorData };
      } else {
        return { status: true, data: bookingRequestsWithValidations };
      }
    } catch (error) {
      console.log(error);
      throw new HttpException(500, error.message);
    }
  };

  flattenPayload = async (data: any): Promise<any[]> => {
    //flatten Each line contains HeaderData, lineData and packageData
    if (!data.lines || data.lines.length === 0) {
      return [data];
    }
    const { lines, ...parent } = data;
    return Promise.all(
      lines.map(async (line: any) => {
        const { packageInfo, ...rest } = line;
        return { ...parent, ...rest, ...packageInfo };
      }),
    );
  };

  transformPayloadData = async (data: any[], mappingKeys: any): Promise<any[]> => {
    //transform payload keys as per db keys
    const transformedPayloadData = await Promise.all(
      data.map(async (dataItem: any) => {
        const transformedData: any = {};
        for (const key in mappingKeys) {
          let value = dataItem[key] ?? '';
          if (typeof value === 'string') {
            value = value.trim();
          } else if (typeof value === 'number') {
            value = value.toString();
          } else if (value instanceof Date) {
            value = value.toISOString().slice(0, 10);
          }
          transformedData[mappingKeys[key]] = value;
        }
        return transformedData;
      }),
    );
    return transformedPayloadData;
  };

  separateFields = async (data: any): Promise<any[]> => {
    //sepate Headers and lines
    const headers: { [key: string]: any } = {};
    await Promise.all(
      data.map(async (item: any) => {
        const {
          forwarderID,
          invoiceNumber,
          chaID,
          purchaseOrderNumber,
          consigneeID,
          modeOfShipment,
          forwarderBookingReference,
          invoiceDate,
          pickupLocation,
          pickupCountry,
          pickupZipCode,
          pickupDate,
          readyBytime,
          consigneeName,
          dropoffLocation,
          dropoffCountry,
          dropoffZipCode,
          consigneeEamilAddress,
          consingneeContactNumber,
          incoTerms,
          forwarderName,
          chaName,
          ...line
        } = item;
        if (!headers[invoiceNumber]) {
          headers[invoiceNumber] = {
            forwarderID,
            invoiceNumber,
            chaID,
            purchaseOrderNumber,
            consigneeID,
            modeOfShipment,
            forwarderBookingReference,
            invoiceDate,
            pickupLocation,
            pickupCountry,
            pickupZipCode,
            pickupDate,
            readyBytime,
            consigneeName,
            dropoffLocation,
            dropoffCountry,
            dropoffZipCode,
            consigneeEamilAddress,
            consingneeContactNumber,
            incoTerms,
            forwarderName,
            chaName,
            lines: [],
          };
        }
        headers[invoiceNumber].lines.push({
          invoiceNumber: invoiceNumber,
          forwarderID: forwarderID,
          forwarderName: forwarderName,
          ...line,
        });
      }),
    );
    return Object.values(headers);
  };

  public deleteSelectedFBRfromListService = async (sessionData: any, payload: any): Promise<any> => {
    const session = sessionData;
    const userName = session.getUsername();
    try {
      const selectedIds = payload.ids;
      const updated = await this.packageDraftsModel.updateMany({ poLineReference: { $in: selectedIds } }, { $set: { createFBRselected: false } });
      return updated;
    } catch (error) {
      console.log(error);
      throw new HttpException(500, error.message);
    }
  };

  public rejectedFBRlines = async (sessionData: any, payload: any): Promise<any> => {
    const session = sessionData;
    const userName = session.getUsername();
    // console.log('userName', userName);
    try {
      const startOfYear = moment().startOf('year').toISOString();
      const endOfYear = moment().endOf('year').toISOString();

      const startOfMonth = moment().startOf('month').toISOString();
      const endOfMonth = moment().endOf('month').toISOString();

      const startOfQuarter = moment().startOf('quarter').toISOString();
      const endOfQuarter = moment().endOf('quarter').toISOString();

      let startDate: any = payload.startDate || '';
      let endDate: any = payload.endDate || '';

      if (payload.filterOn === 'YTD') {
        startDate = startOfYear;
        endDate = endOfYear;
      } else if (payload.filterOn === 'QTD') {
        startDate = startOfQuarter;
        endDate = endOfQuarter;
      } else if (payload.filterOn === 'MTD') {
        startDate = startOfMonth;
        endDate = endOfMonth;
      } else if (payload.filterOn === 'CUSTOM') {
        startDate = startDate ? new Date(startDate).toISOString() : '';
        endDate = endDate ? new Date(endDate).toISOString() : '';
      } else {
        throw new HttpException(400, 'Invalid filterOn value');
      }
      // console.log(startDate, endDate);

      const rejectedBRquery = [
        {
          $match: {
            createdBy: userName,
            activeStatus: 'active',
            fbrStatus: {
              $in: ['open', 'processed'],
            },
            ...(startDate && endDate ? { createdDate: { $gte: new Date(startDate), $lte: new Date(endDate) } } : {}),
          },
        },
        {
          $lookup: {
            from: 'bookingRequestLines',
            let: {
              docReference: '$docReference',
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: ['$docReference', '$$docReference'],
                  },
                  brStatus: 'rejected',
                },
              },
              {
                $lookup: {
                  from: 'bookingRequestHeader',
                  let: { docReference: '$docReference' },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $eq: ['$docReference', '$$docReference'],
                        },
                      },
                    },
                    {
                      $project: {
                        _id: 0,
                        pickupCountry: 1,
                        pickupLocation: 1,
                      },
                    },
                  ],
                  as: 'bookingRequestHeader',
                },
              },
              {
                $unwind: '$bookingRequestHeader',
              },
              {
                $addFields: {
                  pickupCountry: '$bookingRequestHeader.pickupCountry',
                  pickupLocation: '$bookingRequestHeader.pickupLocation',
                },
              },
              {
                $project: {
                  bookingRequestHeader: 0,
                },
              },
            ],
            as: 'brLines',
          },
        },
        {
          $unwind: '$brLines',
        },
        {
          $group: {
            _id: null,
            brLines: { $addToSet: '$brLines' }, // Use $addToSet instead of $push to avoid duplicates
          },
        },
        {
          $project: {
            _id: 0,
            brLines: 1,
          },
        },
        {
          $unwind: '$brLines',
        },
        {
          $replaceRoot: {
            newRoot: '$brLines',
          },
        },
        // {
        //   $addFields: {
        //     shipmentDate: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$shipmentDate' },
        //       },
        //     },
        //     createdDate: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$createdDate' },
        //       },
        //     },
        //     modifiedDate: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$modifiedDate' },
        //       },
        //     },
        //     requestedDateOfDelivery: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$requestedDateOfDelivery' },
        //       },
        //     },
        //     bookingCreationDate: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$bookingCreationDate' },
        //       },
        //     },
        //   },
        // },
      ];
      const rejectedBRLines: any = await bookingRequestModel.aggregate(rejectedBRquery);
      return [...rejectedBRLines];
    } catch (error) {
      console.log(error);
      throw new HttpException(500, error.message);
    }
  };

  //
  public acceptedFBRlines = async (sessionData: any, payload: any): Promise<any> => {
    try {
      const session = sessionData;
      const userName = session.getUsername();

      try {
        const startOfYear = moment().startOf('year').toISOString();
        const endOfYear = moment().endOf('year').toISOString();

        const startOfMonth = moment().startOf('month').toISOString();
        const endOfMonth = moment().endOf('month').toISOString();

        const startOfQuarter = moment().startOf('quarter').toISOString();
        const endOfQuarter = moment().endOf('quarter').toISOString();

        let startDate: any = payload.startDate || '';
        let endDate: any = payload.endDate || '';

        if (payload.filterOn === 'YTD') {
          startDate = startOfYear;
          endDate = endOfYear;
        } else if (payload.filterOn === 'QTD') {
          startDate = startOfQuarter;
          endDate = endOfQuarter;
        } else if (payload.filterOn === 'MTD') {
          startDate = startOfMonth;
          endDate = endOfMonth;
        } else if (payload.filterOn === 'CUSTOM') {
          startDate = startDate ? new Date(startDate).toISOString() : '';
          endDate = endDate ? new Date(endDate).toISOString() : '';
        } else {
          throw new HttpException(400, 'Invalid filterOn value');
        }
        let acceptedFBRLinesquery = [];
        if (true) {
          acceptedFBRLinesquery = [
            {
              $match: {
                forwarderID: userName,
                activeStatus: 'active',
                fbrStatus: 'processed',
              },
            },

            {
              $lookup: {
                from: 'bookingRequestLines',
                let: {
                  docReference: '$docReference',
                },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $and: [
                          {
                            $eq: ['$docReference', '$$docReference'],
                          },
                          ...(startDate && endDate
                            ? [
                                {
                                  $gte: ['$createdDate', new Date(startDate)],
                                },
                                {
                                  $lte: ['$createdDate', new Date(endDate)],
                                },
                              ]
                            : []),
                        ],
                      },
                    },
                  },
                  {
                    $lookup: {
                      from: 'bookingRequestHeader',
                      let: { docReference: '$docReference' },
                      pipeline: [
                        {
                          $match: {
                            $expr: {
                              $eq: ['$docReference', '$$docReference'],
                            },
                          },
                        },
                        {
                          $project: {
                            _id: 0,
                            bookingCreationDate: {
                              $dateToString: {
                                format: '%d-%m-%Y',
                                date: { $toDate: '$bookingCreationDate' },
                              },
                            },
                            createdBy: 1,
                            createdByName: 1,
                            pickupCountry: 1,
                            dropoffCountry: 1,
                            // Include other desired fields from purchaseOrderModel
                          },
                        },
                      ],
                      as: 'bookingRequestHeader',
                    },
                  },
                  {
                    $unwind: '$bookingRequestHeader',
                  },
                  {
                    $addFields: {
                      bookingCreationDate: '$bookingRequestHeader.bookingCreationDate',
                      createdBy: '$bookingRequestHeader.createdBy',
                      createdByName: '$bookingRequestHeader.createdByName',
                      pickupCountry: '$bookingRequestHeader.pickupCountry',
                      dropoffCountry: '$bookingRequestHeader.dropoffCountry',
                    },
                  },
                  {
                    $project: {
                      bookingRequestHeader: 0,
                    },
                  },
                ],
                as: 'fbrLines',
              },
            },

            {
              $unwind: '$fbrLines',
            },
            {
              $group: {
                _id: null,
                fbrLines: { $push: '$fbrLines' },
              },
            },
            {
              $project: {
                _id: 0,
                fbrLines: 1,
              },
            },
            {
              $unwind: '$fbrLines',
            },
            {
              $replaceRoot: {
                newRoot: '$fbrLines',
              },
            },
          ];
        }
        const acceptedFBRlines: any = await bookingRequestModel.aggregate(acceptedFBRLinesquery);
        return [...acceptedFBRlines];
      } catch (error) {
        console.log(error);
        throw new HttpException(500, error.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  public rejectedCBRlines = async (sessionData: any, payload: any): Promise<any> => {
    const session = sessionData;
    const userName = session.getUsername();
    // console.log('userName', userName);

    try {
      const startOfYear = moment().startOf('year').toISOString();
      const endOfYear = moment().endOf('year').toISOString();

      const startOfMonth = moment().startOf('month').toISOString();
      const endOfMonth = moment().endOf('month').toISOString();

      const startOfQuarter = moment().startOf('quarter').toISOString();
      const endOfQuarter = moment().endOf('quarter').toISOString();

      let startDate: any = payload.startDate || '';
      let endDate: any = payload.endDate || '';

      if (payload.filterOn === 'YTD') {
        startDate = startOfYear;
        endDate = endOfYear;
      } else if (payload.filterOn === 'QTD') {
        startDate = startOfQuarter;
        endDate = endOfQuarter;
      } else if (payload.filterOn === 'MTD') {
        startDate = startOfMonth;
        endDate = endOfMonth;
      } else if (payload.filterOn === 'CUSTOM') {
        startDate = startDate ? new Date(startDate).toISOString() : '';
        endDate = endDate ? new Date(endDate).toISOString() : '';
      } else {
        throw new HttpException(400, 'Invalid filterOn value');
      }
      // console.log(startDate, endDate);
      const rejectedCBRquery = [
        {
          $match: {
            createdBy: userName,
            activeStatus: 'active',
            cbrStatus: {
              $in: ['open', 'processed'],
            },
            ...(startDate && endDate ? { createdDate: { $gte: new Date(startDate), $lte: new Date(endDate) } } : {}),
          },
        },
        {
          $lookup: {
            from: 'carrierBookingLines',
            let: {
              docReference: '$docReference',
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: ['$docReference', '$$docReference'],
                  },
                  brStatus: 'rejected',
                },
              },
              {
                $lookup: {
                  from: 'carrierBookingHeader',
                  let: { docReference: '$docReference' },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $eq: ['$docReference', '$$docReference'],
                        },
                      },
                    },
                    {
                      $project: {
                        _id: 0,
                        pickupCountry: 1,
                        pickupLocation: 1,
                      },
                    },
                  ],
                  as: 'carrierBookingRequestHeader',
                },
              },
              {
                $unwind: '$carrierBookingRequestHeader',
              },
              {
                $addFields: {
                  pickupCountry: '$carrierBookingRequestHeader.pickupCountry',
                  pickupLocation: '$carrierBookingRequestHeader.pickupLocation',
                },
              },
              {
                $project: {
                  bookingRequestHeader: 0,
                },
              },
            ],
            as: 'cbrLines',
          },
        },
        {
          $unwind: '$cbrLines',
        },
        {
          $group: {
            _id: null,
            cbrLines: { $addToSet: '$cbrLines' }, // Use $addToSet instead of $push to avoid duplicates
          },
        },
        {
          $project: {
            _id: 0,
            cbrLines: 1,
          },
        },
        {
          $unwind: '$cbrLines',
        },
        // {
        //   $replaceRoot: {
        //     newRoot: '$brLines',
        //   },
        // },
        // {
        //   $addFields: {
        //     shipmentDate: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$shipmentDate' },
        //       },
        //     },
        //     createdDate: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$createdDate' },
        //       },
        //     },
        //     modifiedDate: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$modifiedDate' },
        //       },
        //     },
        //     requestedDateOfDelivery: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$requestedDateOfDelivery' },
        //       },
        //     },
        //     bookingCreationDate: {
        //       $dateToString: {
        //         format: '%d-%m-%Y',
        //         date: { $toDate: '$bookingCreationDate' },
        //       },
        //     },
        //   },
        // },
      ];
      const rejectedCBRlines: any = await carrierBookingsModel.aggregate(rejectedCBRquery);
      console.log('rejectedCBRlines', rejectedCBRlines);
      console.log('rejectedCBRlines.length', rejectedCBRlines.length);
      return [...rejectedCBRlines];
    } catch (error) {
      console.log(error);
      throw new HttpException(500, error.message);
    }
  };



}

export default BookingRequestService;
