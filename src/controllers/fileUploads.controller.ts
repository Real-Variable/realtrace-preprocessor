import { NextFunction, Request, response, Response } from 'express';
import FileUploadService from '../services/fileUploads.service';
import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { SecurityContext } from '../security/SecurityContext';
import { today } from '../utils/util';
// import md5File from 'md5-file';
import { v4 as uuidv4 } from 'uuid';
// import moment from 'moment-timezone';
// import xlsx from 'xlsx';
import PurchaseOrderValidtion from '../validations/purchaseOrderValidations';
import { EventEmitter } from 'node:events';
require('dotenv').config();
import KafkaService from '../kafka/kafkaService';
// import { isEmpty } from '../utils/util';
import BookingRequestService from '../services/bookingRequestServices';
import PurchaseOrderService from '../services/purchaseOrderServices';
import ForwarderConfirmationService from '../services/forwarderConfirmationServices';
import CarrierBookingsService from '../services/carrierBookingsService';
import CarrierConfirmationService from '../services/carrierConfirmationService';
// import session from 'express-session';
// import fileUpload from 'express-fileupload';
import ReturnOrderService from '../services/returnOrderServices';
import WareHouseUploadService from '../services/wareHouseUploadService';
import WareHouseConfirmationService from '../services/wareHouseConfirmationService';
import ShipmentRegistrationsService from '../services/shipmentRegistrations.service';
import { linesightShipmentData } from '@/interfaces/shipmentRegistration';
import ShipmentBookingService from '../services/shipmentBookingService';

class FileUploadController {
  public fileUploadService = new FileUploadService();
  public purchaseOrderValidtion = new PurchaseOrderValidtion();
  public KafkaService = new KafkaService();
  public myEmitter = new EventEmitter();
  public securityContext = new SecurityContext();
  public bookingRequestService = new BookingRequestService();
  public purchaseOrderService = new PurchaseOrderService();
  public forwarderConfirmationService = new ForwarderConfirmationService();
  public carrierBookingsService = new CarrierBookingsService();
  public carrierconfirmationService = new CarrierConfirmationService();
  public returnOrderService = new ReturnOrderService();
  public wareHouseUploadService = new WareHouseUploadService();
  public wareHouseConfirmationService = new WareHouseConfirmationService();
  public shipmentRegistrationsService = new ShipmentRegistrationsService();
  public shipmentBookingService = ShipmentBookingService;

  constructor() { }

  public uploadFile: any = async (req: Request, res: Response, next: NextFunction) => {
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const uploadedBy = session.getFullName?.() || 'UNKNOWN_USER';
    const uploadedByUser = session.getOrganizationId?.() || '';

    try {
      if (!req.params.docType) {
        throw new HttpException(400, 'Please specify document type');
      }

      if (!req.files || Object.keys(req.files).length === 0) {
        return res.status(400).send({ status: false, msg: 'No files were uploaded.' });
      }

      const sampleFile: any = req.files.file;
      if (!sampleFile) {
        return res.status(400).send({ status: false, msg: 'No files were uploaded.' });
      }

      const only_name_array: any = sampleFile.name.split('.');
      const only_length = only_name_array.length - 1;
      const file_ext = only_name_array[only_length].toLowerCase();
      const isPDF = file_ext === 'pdf';
      const isExcel = ['xls', 'xlsx', 'csv'].includes(file_ext);

      let filePath = '';
      const docType = req.params.docType;

      if (docType === 'shipmentBooking') {
        if (!isPDF) return res.status(400).send({ status: false, msg: 'Only PDF files are allowed for shipmentBooking' });
        filePath = './tmp/shipmentBooking/stage/';
      } else if (!isExcel) {
        return res.status(400).send({ status: false, msg: 'Wrong file extension.' });
      }

      if (docType === 'PurchaseOrders') {
        filePath = './tmp/purchaseorders/stage/';
      } else if (docType === 'BookingRequests') {
        filePath = './tmp/bookingrequests/stage/';
      } else if (docType === 'ForwarderConfirmation') {
        filePath = './tmp/forwarderconfirmation/stage/';
      } else if (docType === 'CarrierBookings') {
        filePath = './tmp/carrierBookings/stage/';
      } else if (docType === 'CarrierConfirmation') {
        filePath = './tmp/carrierconfirmation/stage/';
      } else if (docType === 'ReturnOrderUpload') {
        filePath = './tmp/returnorderupload/stage/';
      } else if (docType === 'wareHouseRequest') {
        filePath = './tmp/warehouserequest/stage/';
      } else if (docType === 'wareHouseConfirmation') {
        filePath = './tmp/warehouseconfirmation/stage/';
      } else if (docType === 'shipmentRegistrations') {
        filePath = '../shipmentFiles';
      } else if (docType !== 'shipmentBooking') {
        return res.status(400).send({ status: false, msg: 'Wrong doc type' });
      }

      const { v4: uuidv4 } = await import('uuid');
      const today = new Date();
      const fileObj: FileUpload = {
        id: uuidv4(),
        docHash: sampleFile.md5,
        docType,
        fileSize: sampleFile.size,
        originalName: sampleFile.name,
        uploadedBy,
        uploadedByUser,
        uploadedDate: today.toISOString(),
        status: 'Stage',
        remarks: 'NA',
        submittedStatus: false,
      };

      const fileUpload: any = await this.fileUploadService.fileUpload(fileObj);
      const uploadPath = filePath + sampleFile.name;
      await sampleFile.mv(uploadPath);

      if (docType === 'PurchaseOrders') {
        const purchaseOrder = await this.purchaseOrderService.purchaseOrder(uploadPath, fileUpload, session);
        return res.status(200).json({ status: true, data: purchaseOrder.finalData, fileData: purchaseOrder.file });
      } else if (docType === 'BookingRequests') {
        const bookingRequests = await this.bookingRequestService.bookingRequests(uploadPath, fileUpload, session);
        return res.status(200).json({ status: true, data: bookingRequests.finalData, fileData: bookingRequests.file });
      } else if (docType === 'ForwarderConfirmation') {
        const forwarderConfirmation = await this.forwarderConfirmationService.forwarderConfirmation(uploadPath, fileUpload, session);
        if (forwarderConfirmation.errorArray.length > 0) {
          return res.status(200).json({ status: false, msg: forwarderConfirmation.errorArray });
        }
        return res.status(200).json({ status: true, data: forwarderConfirmation.finalData, fileData: forwarderConfirmation.file });
      } else if (docType === 'CarrierBookings') {
        const carrierBookings = await this.carrierBookingsService.carrierBookings(uploadPath, fileUpload, session);
        return res.status(200).json({ status: true, data: carrierBookings.finalData, fileData: carrierBookings.file });
      } else if (docType === 'CarrierConfirmation') {
        const carrierconfirmation = await this.carrierconfirmationService.carrierconfirmation(uploadPath, fileUpload, session);
        if (carrierconfirmation.errorArray.length > 0) {
          return res.status(200).json({ status: false, msg: carrierconfirmation.errorArray });
        }
        return res.status(200).json({ status: true, data: carrierconfirmation.finalData, fileData: carrierconfirmation.file });
      } else if (docType === 'ReturnOrderUpload') {
        const returnOrder = await this.returnOrderService.returnOrder(uploadPath, fileUpload, session);
        return res.status(200).json({ status: true, data: returnOrder.finalData, fileData: returnOrder.file });
      } else if (docType === 'wareHouseRequest') {
        const result = await this.wareHouseUploadService.wareHouseUpload(uploadPath, fileUpload, session);
        return res.status(200).json({
          status: true,
          data: Array.isArray(result.finalData) ? result.finalData : [result.finalData],
          fileData: result.file,
        });
      } else if (docType === 'wareHouseConfirmation') {
        const returnOrder = await this.wareHouseConfirmationService.wareHouseConfirmation(uploadPath, fileUpload, session);
        return res.status(200).json({ status: true, data: returnOrder.finalData, fileData: returnOrder.file });
      } else if (docType === 'shipmentRegistrations') {
        const shipmentData = await this.shipmentRegistrationsService.previewOfShipmentRegistrations(uploadPath, uploadedBy);
        return res.status(200).json({ status: true, data: shipmentData });
      }

      return res.status(400).json({ status: false, msg: 'Unhandled docType' });

    } catch (err: any) {
      return res.status(err.status || 500).json({ status: false, msg: err.message || 'Upload failed' });
    }
  };

  public linesightShipmentRegistration: any = async (req: Request, res: Response, next: NextFunction) => {
    const session: any = this.securityContext.session(req);

    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }

    let uploadedBy = '';

    const username =
      session.getUsername?.() ||
      (session as any).preferred_username ||
      '';

    const organizationName =
      session.getOrganizationName?.() ||
      (session as any).organizationName ||
      '';

    uploadedBy = organizationName || username;

    if (!uploadedBy) {
      const authHeader = req.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const payload = JSON.parse(
          Buffer.from(token.split('.')[1], 'base64').toString()
        );

        uploadedBy =
          payload.organizationName ||
          payload.preferred_username ||
          '';
      }
    }

    if (!uploadedBy || uploadedBy.trim() === '') {
      return res.status(401).json({
        status: false,
        msg: 'Invalid user session (uploadedBy missing)',
      });
    }

    try {
      const linesightData: linesightShipmentData[] = req.body;
      if (linesightData.length < 0) {
        return res.status(400).json([]);
      }
      const uniqueShipmentSet = new Set<string>();

      const tranformedLineSiteData: linesightShipmentData[] = await Promise.all(
        linesightData.map(async (item: linesightShipmentData) => {
          item.createdBy = uploadedBy;
          await this.shipmentRegistrationsService.shipmentValidations(item, uniqueShipmentSet);
          const shipData: linesightShipmentData = this.shipmentRegistrationsService.linesightMapData(item, uploadedBy);
          return shipData;
        }),
      );
      return res.status(200).json(tranformedLineSiteData);
    } catch (error) {
      console.log('Error at line site data ', error);
      return res.status(400).json({ status: false, data: 'error ' + error });
    }
  };

  public poSubmit: any = async (req: Request, res: Response, next: NextFunction) => {
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername(); //uncomment while building for dev
    // const session: any = {
    //   getUsername: () => {
    //     return 'consignee001';
    //   },
    // };
    // const userName = session.getUsername();
    try {
      const data: any = req.body.data;
      const fileData: any = req.body.fileData;
      const purchaseOrderSubmit = await this.purchaseOrderService.purchaseOrderSubmit(data, fileData, session);
      //now push to kafka
      const messageObj = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        apiType: 'PO',
        file: fileData,
        userId: userName,
        payload: purchaseOrderSubmit,
      };
      const topicMessages: any = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      const produceMessage = await this.KafkaService.send(topicMessages);
      return res.status(201).json({ status: true, msg: 'Purchase order(s) uploaded successfully' });
    } catch (err) {
      console.log(err);
      // next(err);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };

  public brSubmit: any = async (req: Request, res: Response, next: NextFunction) => {
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername(); //uncomment while building for dev
    // const session: any = {
    //   getUsername: () => {
    //     return 'shipper001';
    //   },
    // };
    // const userName = session.getUsername();
    try {
      const data: any = req.body.data;
      const fileData: any = req.body.fileData;

      const bookingRequestSubmit = await this.bookingRequestService.bookingRequestSubmit(data, fileData, session);
      //now push to kafka
      const messageObj = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        apiType: 'BR',
        file: fileData,
        userId: userName,
        payload: bookingRequestSubmit,
      };
      const topicMessages: any = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      const produceMessage = await this.KafkaService.send(topicMessages);
      return res.status(201).json({ status: true, msg: 'Booking request(s) uploaded successfully' });
    } catch (err) {
      console.log(err);
      // next(err);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };

  public forwarderConfirmationSubmit: any = async (req: Request, res: Response, next: NextFunction) => {
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername(); //uncomment while building for dev
    // const session: any = {
    //   getUsername: () => {
    //     return 'fwd-001';
    //   },
    // };
    // const userName = session.getUsername();
    try {
      const data: any = req.body.data;
      const fileData: any = req.body.fileData;
      const forwarderConfirmationSubmit = await this.forwarderConfirmationService.forwarderConfirmationSubmit(data, fileData, session);
      //now push to kafka
      const messageObj = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        apiType: 'FWDRC',
        file: fileData,
        userId: userName,
        payload: forwarderConfirmationSubmit,
      };
      const topicMessages: any = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      const produceMessage = await this.KafkaService.send(topicMessages);
      return res.status(201).json({ status: true, msg: 'Forwarder confirmation(s) uploaded successfully' });
    } catch (err) {
      console.log(err);
      // next(err);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };

  public carrierBookingsSubmit: any = async (req: Request, res: Response, next: NextFunction) => {
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername(); //uncomment while building for dev
    // const session: any = {
    //   getUsername: () => {
    //     return 'fwd-001';
    //   },
    // };
    // const userName = session.getUsername();
    try {
      const data: any = req.body.data;
      const fileData: any = req.body.fileData;
      const carrierBookingsSubmit = await this.carrierBookingsService.carrierBookingsSubmit(data, fileData, session);
      //now push to kafka
      const messageObj = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        apiType: 'CARB',
        file: fileData,
        userId: userName,
        payload: carrierBookingsSubmit,
      };
      const topicMessages: any = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      const produceMessage = await this.KafkaService.send(topicMessages);
      return res.status(201).json({ status: true, msg: 'Carrier booking(s) uploaded successfully' });
    } catch (err) {
      console.log(err);
      // next(err);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };

  public carrierconfirmationSubmit: any = async (req: Request, res: Response, next: NextFunction) => {
    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    /* local */
    // const session: any = {
    //   getUsername: () => {
    //     return 'fwd-001';
    //   },
    // };
    // const userName = session.getUsername();

    try {
      const data: any = req.body.data;
      const fileData: any = req.body.fileData;

      const carrierBookingConfirmationSubmit = await this.carrierconfirmationService.carrierconfirmationSubmit(data, fileData, session);

      /* Now push to kafka */
      const messageObj = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        apiType: 'CARC',
        file: fileData,
        userId: userName,
        payload: carrierBookingConfirmationSubmit,
      };
      const topicMessages: any = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      const produceMessage = await this.KafkaService.send(topicMessages);

      return res.status(201).json({ status: true, msg: 'Carrier confirmation(s) uploaded successfully' });
    } catch (err) {
      console.log(err);
      //  next(error);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };
  public returnOrderUploadSubmit: any = async (req: Request, res: Response, next: NextFunction) => {
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername(); //uncomment while building for dev
    // const session: any = {
    //   getUsername: () => {
    //     return 'consignee001';
    //   },
    // };
    // const userName = session.getUsername();
    try {
      // console.log('req.body', req.body);
      const data: any = req.body.data;
      const fileData: any = req.body.fileData;

      const returnOrderUploadSubmit = await this.returnOrderService.returnOrderUploadSubmit(data, fileData, session);
      //now push to kafka
      const messageObj = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        apiType: 'RTRNORDR',
        file: fileData,
        userId: userName,
        payload: returnOrderUploadSubmit,
      };
      const topicMessages: any = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      const produceMessage = await this.KafkaService.send(topicMessages);
      return res.status(201).json({ status: true, msg: 'Return order(s) uploaded successfully' });
    } catch (err) {
      console.log(err);
      // next(err);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };
  public wareHouseUploadSubmit: any = async (req: Request, res: Response, next: NextFunction) => {
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const uploadedBy = session.getFullName?.() || 'UNKNOWN_USER';
    const uploadedByUser = session.getOrganizationId?.() || '';



    //uncomment while building for dev
    // const session: any = {
    //   getUsername: () => {
    //     return 'consignee001';
    //   },
    // };
    // const userName = session.getUsername();

    const { shipmentReference } = req.query;



    try {
      // console.log('req.body', req.body);
      const data: any = req.body.data;
      const fileData: any = req.body.fileData;

      const wareHouseUploadSubmit = await this.wareHouseUploadService.wareHouseUploadSubmit(data, fileData, session, shipmentReference);
      //now push to kafka
      const messageObj = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        apiType: 'WAREHOUSEREQ',
        file: fileData,
        userId: uploadedBy,
        payload: wareHouseUploadSubmit,
        shipmentReference: shipmentReference,

      };
      const topicMessages: any = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      const produceMessage = await this.KafkaService.send(topicMessages);
      return res.status(201).json({ status: true, msg: 'Warehouse request(s) uploaded successfully' });
    } catch (err) {
      console.log(err);
      // next(err);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };


  public wareHouseConfirmationSubmit: any = async (req: Request, res: Response, next: NextFunction) => {
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const uploadedBy = session.getFullName?.() || 'UNKNOWN_USER';
    const uploadedByUser = session.getOrganizationId?.() || '';

    //uncomment while building for dev
    // const session: any = {
    //   getUsername: () => {
    //     return 'consignee001';
    //   },
    // };
    // const userName = session.getUsername();
    try {
      console.log('req.body', req.body);
      const data: any = req.body.data;
      const fileData: any = req.body.fileData;

      const wareHouseConfirmationSubmit = await this.wareHouseConfirmationService.wareHouseConfirmationSubmit(data, fileData, session);
      //now push to kafka
      const messageObj = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        apiType: 'WAREHOUSECONFM',
        file: fileData,
        userId: uploadedBy,
        payload: wareHouseConfirmationSubmit,
      };
      const topicMessages: any = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      const produceMessage = await this.KafkaService.send(topicMessages);
      return res.status(201).json({ status: true, msg: 'Warehouse confirmation(s) uploaded successfully' });
    } catch (err) {
      console.log(err);
      // next(err);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };

  //
  public getAcceptedPOlines: any = async (req: Request, res: Response, next: NextFunction) => {
    try {
      //======= dev start====
      const session: any = this.securityContext.session(req);
      if (!session) {
        throw new HttpException(401, 'Unauthorized');
      }
      //======= dev end ====

      // const session = {
      //   getUsername: () => {
      //     return 'shipper001';
      //   },
      // };

      if (Object.keys(req.query).length === 0 && !req.query.filterOn) {
        throw new HttpException(400, 'Invalid request');
      }

      const acceptedPOlines = await this.bookingRequestService.acceptedPOlines(session, req.query);
      return res.status(200).json({ status: true, data: acceptedPOlines });
    } catch (error) {
      console.log('error', error);
      next(error);
    }
  };
  public addDraftPackageInfoForPO: any = async (req: Request, res: Response, next: NextFunction) => {
    try {
      //======= dev start====
      const session: any = this.securityContext.session(req);
      if (!session) {
        throw new HttpException(401, 'Unauthorized');
      }
      //======= dev end ====
      // const session = {
      //   getUsername: () => {
      //     return 'shipper001';
      //   },
      // };

      if (Object.keys(req.body).length === 0 && !req.body.uuid && !req.body._id) {
        throw new HttpException(400, 'Invalid request, uui and _id is required');
      }

      const packageInfo = {
        poLineReference: req.body._id,
        uuid: req.body.uuid,
        purchaseOrderNumber: req.body.purchaseOrderNumber,
        invoiceNo: req.body.invoiceNo,
        noOfPackages: req.body.noOfPackages,
        packageType: req.body.packageType,
        packageWeight: req.body.packageWeight,
        hzCode: req.body.hzCode,
        length: req.body.length,
        width: req.body.width,
        height: req.body.height,
        specialInstructions: req.body.specialInstructions,
        hscode: req.body.hscode,
        hscodeDescription: req.body.hscodeDescription,
        batchNumber: req.body.batchNumber,
        lotNumber: req.body.lotNumber,
      };

      const addDraftPackageInfo = await this.bookingRequestService.addDraftPackageInfo(session, packageInfo);
      return res.status(200).json({ status: true, data: addDraftPackageInfo, message: 'Package Info added successfully' });
    } catch (error) {
      console.log('error', error);
      next(error);
    }
  };
  public deleteDraftPackageInfoForPO: any = async (req: Request, res: Response, next: NextFunction) => {
    try {
      //======= dev start====
      // const session: any = this.securityContext.session(req);
      // if (!session) {
      //   throw new HttpException(401, 'Unauthorized');
      // }
      //======= dev end ====
      const session = {
        getUsername: () => {
          return 'shipper001';
        },
      };
      console.log('req.body', req.body);
      if (!req.body.ids || !Array.isArray(req.body.ids)) {
        throw new HttpException(400, 'Invalid request: Missing or invalid IDs');
      }
      if (req.body.ids.length === 0) {
        throw new HttpException(400, 'Invalid request: Empty array');
      }
      if (req.body.ids.some((id: any) => id === null || id === undefined)) {
        throw new HttpException(400, 'Invalid request: One or more IDs are null or undefined');
      }
      const deleteDraftPackageInfo = await this.bookingRequestService.deleteDraftPackageInfo(session, req.body);
      return res.status(200).json({ status: true, data: deleteDraftPackageInfo, message: 'Package info(s) Deleted successfully' });
    } catch (error) {
      console.log('error', error);
      next(error);
    }
  };
  public deleteSelectedFBRfromList: any = async (req: Request, res: Response, next: NextFunction) => {
    try {
      //======= dev start====
      const session: any = this.securityContext.session(req);
      if (!session) {
        throw new HttpException(401, 'Unauthorized');
      }
      //======= dev end ====
      // const session = {
      //   getUsername: () => {
      //     return 'shipper001';
      //   },
      // };

      console.log('req.body', req.body);
      if (!req.body.ids || !Array.isArray(req.body.ids)) {
        throw new HttpException(400, 'Invalid request: Missing or invalid IDs');
      }
      if (req.body.ids.length === 0) {
        throw new HttpException(400, 'Invalid request: Empty array');
      }
      if (req.body.ids.some((id: any) => id === null || id === undefined)) {
        throw new HttpException(400, 'Invalid request: One or more IDs are null or undefined');
      }
      const deleteSelectedFBRfromList = await this.bookingRequestService.deleteSelectedFBRfromListService(session, req.body);
      return res.status(200).json({ status: true, data: deleteSelectedFBRfromList, message: 'Deleted successfully' });
    } catch (error) {
      console.log('error', error);
      next(error);
    }
  };
  public createBRforForwarder: any = async (req: Request, res: Response, next: NextFunction) => {
    try {
      //======= dev start====
      const session: any = this.securityContext.session(req);
      if (!session) {
        throw new HttpException(401, 'Unauthorized');
      }
      //======= dev end ====

      // const session = {
      //   getUsername: () => {
      //     return 'shipper001';
      //   },
      // };

      if (Object.keys(req.body).length === 0) {
        throw new HttpException(400, 'Invalid request');
      }
      const generateBRforForwarder: any = await this.bookingRequestService.generateBRforForwarder(session, req.body);
      if (!generateBRforForwarder.status) {
        const response = {
          status: false,
          message: generateBRforForwarder.message,
        };
        return res.status(400).json(response);
      }

      //now push to kafka
      const messageObj = {
        topic: 'BULK_UPLOAD',
        apiType: 'BR',
        file: '',
        userId: session.getUsername(),
        payload: generateBRforForwarder.data,
      };
      const topicMessages: any = {
        topic: 'BULK_UPLOAD',
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      console.log('messageObj', messageObj);
      const produceMessage = await this.KafkaService.send(topicMessages);
      return res.status(201).json({ status: true, message: 'Booking request(s) uploaded successfully' });
    } catch (error) {
      console.log('error', error);
      next(error);
    }
  };
  public getRejectedFBRlines: any = async (req: Request, res: Response, next: NextFunction) => {
    try {
      //======= dev start====
      // const session: any = this.securityContext.session(req);
      // if (!session) {
      //   throw new HttpException(401, 'Unauthorized');
      // }
      //======= dev end ====

      const session = {
        getUsername: () => {
          return 'shipper001';
        },
      };

      if (Object.keys(req.query).length === 0 && !req.query.filterOn) {
        throw new HttpException(400, 'Invalid request');
      }
      const rejectedFBRlines = await this.bookingRequestService.rejectedFBRlines(session, req.query);
      return res.status(200).json({ status: true, data: rejectedFBRlines });
    } catch (error) {
      console.log('error', error);
      next(error);
    }
  };
  public getAcceptedFBRlines: any = async (req: Request, res: Response, next: NextFunction) => {
    try {
      //======= dev start====
      // const session: any = this.securityContext.session(req);
      // if (!session) {
      //   throw new HttpException(401, 'Unauthorized');
      // }
      //======= dev end ====
      const session = {
        getUsername: () => {
          return 'fwd-001';
        },
      };
      if (Object.keys(req.query).length === 0 && !req.query.filterOn) {
        throw new HttpException(400, 'Invalid request');
      }
      const acceptedFBRlines = await this.bookingRequestService.acceptedFBRlines(session, req.query);
      return res.status(200).json({ status: true, data: acceptedFBRlines });
    } catch (error) {
      console.log('error', error);
      next(error);
    }
  };
  public getRejectedCBRlines: any = async (req: Request, res: Response, next: NextFunction) => {
    try {
      //======= dev start====
      // const session: any = this.securityContext.session(req);
      // if (!session) {
      //   throw new HttpException(401, 'Unauthorized');
      // }
      //======= dev end ====

      const session = {
        getUsername: () => {
          return 'fwd-001';
        },
      };

      if (Object.keys(req.query).length === 0 && !req.query.filterOn) {
        throw new HttpException(400, 'Invalid request');
      }
      const rejectedCBRlines = await this.bookingRequestService.rejectedCBRlines(session, req.query);
      return res.status(200).json({ status: true, data: rejectedCBRlines });
    } catch (error) {
      console.log('error', error);
      next(error);
    }
  };

  // public shipmentRegistrations = async (req: Request, res: Response, next: NextFunction) => {
  //   try {
  //     // const session: any = this.securityContext.session(req);
  //     // if (!session) {
  //     //   throw new HttpException(401, 'Unauthorized');
  //     // }

  //     const session = {
  //       getUsername: () => {
  //         return 'fwd-001';
  //       },
  //     };

  //     if (!req.params.type) {
  //       throw new HttpException(400, 'Invalid request');
  //     }

  //     const type = req?.params?.type || '';
  //     console.log(`type: ${type}`);
  //     if (type == 'preview') {

  //       const sampleFile: any = req.files.file;
  //       if (!sampleFile) {
  //         return res.status(400).send({ status: false, msg: 'No files were uploaded.' });
  //       }
  //       const only_name_array: any = sampleFile.name.split('.');
  //       const only_length = only_name_array.length - 1;
  //       const file_ext = only_name_array[only_length];
  //       let validExt = false;
  //       if (file_ext == 'xls' || file_ext == 'xlsx' || file_ext == 'csv') {
  //         validExt = true;
  //       }
  //       if (!validExt) return res.status(400).send({ status: false, msg: 'Wrong file extension.' });
  //       const filePath = '../shipmentFiles/';
  //       const uploadPath = filePath + sampleFile.name;
  //       await sampleFile.mv(uploadPath);
  //       console.log(`uploadPath:${uploadPath}`)
  //       await this.shipmentRegistrationsService.previewOfShipmentRegistrations(session, uploadPath)
  //       return res.status(400).send({ status: false, msg: `uploaded at :${uploadPath}` });

  //     } else {
  //       console.log(`submit entered`)
  //     }
  //     return res.status(200).json({ status: true, data: { status: 'success' } });

  //   } catch (error) {
  //     console.log('error', error);
  //     next(error);
  //   }
  // };
}

export default FileUploadController;
