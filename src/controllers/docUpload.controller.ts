import { NextFunction, Request, response, Response } from 'express';
import FileUploadService from '../services/fileUploads.service';
import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { SecurityContext } from '../security/SecurityContext';
import { today } from '../utils/util';
import md5File from 'md5-file';
import { v4 as uuidv4 } from 'uuid';
import moment from 'moment-timezone';
import xlsx from 'xlsx';
import PurchaseOrderValidtion from '../validations/purchaseOrderValidations';
import { EventEmitter } from 'node:events';
require('dotenv').config();
import KafkaService from '../kafka/kafkaService';
import { isEmpty } from '../utils/util';
import BookingRequestService from '../services/bookingRequestServices';
import PurchaseOrderService from '../services/purchaseOrderServices';
import ForwarderConfirmationService from '../services/forwarderConfirmationServices';
import CarrierBookingsService from '../services/carrierBookingsService';
import CarrierConfirmationService from '../services/carrierConfirmationService';
import session from 'express-session';
import masterDocumentAgainstModel from '../models/documents/masterDocumentAgainstModel';
import masterDocumentTypeModel from '../models/documents/masterDocumentTypeModel';
import documentsModel from '../models/documents/documentModel';
import documentsReferenceModel from '../models/documentReferenceModel';
import DocumentValidtion from '../validations/documentValidation';
import documentAgainstModel from '../models/documents/masterDocumentAgainstModel';
import fs from 'fs';
import path from 'path';
import AzureBlob from '../helpers/azureBlob';
global.paths = {
  UPLOAD: __dirname + '/uploads/',
};
import bookingRequestModel from '../models/bookingRequestsModel/bookingRequestsModel';
import purchaseOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import carrierBookingLinesModel from '../models/carrierBookingsModel/carrierBookingLinesModel';
import carrierBookingsModel from '../models/carrierBookingsModel/carrierBookingsModel';
import bookingRequestLinesModel from '../models/bookingRequestsModel/bookingRequestLinesModel';
import shipementRegistrationssModel from '../models/shipmentRegistrations';

class DocUploadController {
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
  public documentValidtion = new DocumentValidtion();
  public azureBlob = new AzureBlob();

  public docUpload: any = async (req: Request, res: Response, next: NextFunction) => {
    //////dev
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();
    // const roles = session.getRoles();
    // console.log('roles', roles);

    // //////local
    // const session = {
    //   getUsername: () => {
    //     return 'consignee001';
    //   },
    // };
    // const userName = session.getUsername();

    try {
      //VALIDATIONS
      let dataKey: any = ""
      let docArray: any = []
      const valid: any = await this.documentValidtion.documentValidtion(req.body, session);
      if (!valid.status) return res.status(400).json({ status: false, msg: 'Validation failed' });
      if (!req.files || Object.keys(req.files).length === 0) {
        return res.status(400).json({ status: false, msg: 'No Documents Uploaded.' });
      }
      const sampleFile: any = req.files.file;
      console.log(`Files Size ${req.files.length}`)
      const only_name_array: any = sampleFile.name.split('.');
      const only_length = only_name_array.length - 1;
      const file_ext = only_name_array[only_length];
      let validExt = true;
      if (file_ext == 'xls' || file_ext == 'xlsx' || file_ext == 'csv') {
        validExt = false;
      }
      if (!validExt) return res.status(400).json({ status: false, msg: 'Invalid file type, Please upload a file with one of these extensions: .jpeg, .png, .pdf' });
      console.log("Payload", req.body)
      if (req.body.documentAgainstId === "63bcf9bd3e00ddef757819e1") {
        dataKey = "purchaseOrderNumber"
      }
      if (req.body.documentAgainstId === "63bcf9bd3e00ddef757819e3") {
        dataKey = "hblNumber"
      }
      if (req.body.documentAgainstId === "63bcf9bd3e00ddef757819e2") {
        dataKey = "invoiceNumber"
      }
      if (req.body.documentAgainstId === "63bcf9bd3e00ddef757819e4") {
        dataKey = "mblNumber"
      }
      if (req.body.documentAgainstId === "652679b66a9f1a654790a66c") {
        dataKey = "hawbNumber"
      }
      if (req.body.documentAgainstId === "652f7c11482d009e1814d2ed") {
        dataKey = "awbNumber"
      }
      let docReferenceDetails = [];
      let docReferenceCarrierDetails: any = []
      // let docReferencePoDetails: any = []
      console.log("dataKeys", dataKey)
      // if (dataKey === "purchaseOrderNumber") {
      //   let bookingPoDetails: any = await bookingRequestModel.find({ [dataKey]: req.body.documentReference, createdBy: userName });
      //   bookingPoDetails.filter(async (key: any) => {
      //     docReferencePoDetails = await bookingRequestLinesModel.find({ docReference: key.docReference, createdBy: userName });
      //   })
      //   if (docReferencePoDetails.length > 0) {
      //     docReferenceDetails = docReferencePoDetails
      //   }
      //   else {
      //     return res.status(400).json({ status: false, msg: 'Please Enter The Registered Reference Number' });
      //   }
      // }
      // else {
      // let docReferenceBookingDetails: any = await bookingRequestLinesModel.find({ [dataKey]: req.body.documentReference, createdBy: userName });
      // if (docReferenceBookingDetails.length > 0) {
      //   docReferenceDetails = docReferenceBookingDetails;
      // }
      // else if (docReferenceBookingDetails.length === 0) {
      //   docReferenceCarrierDetails = await carrierBookingLinesModel.find({ [dataKey]: req.body.documentReference, createdBy: userName });
      //   if (docReferenceCarrierDetails.length > 0) {
      //     docReferenceDetails = docReferenceCarrierDetails
      //   }
      //   else {
      //     return res.status(400).json({ status: false, msg: 'Please Enter The Registered Reference Number' });
      //   }
      // }
      // else {
      //   return res.status(400).json({ status: false, msg: 'Please Enter The Registered Reference Number' });
      // }
      // }

      docReferenceCarrierDetails = await carrierBookingLinesModel.find({ [dataKey]: req.body.documentReference, createdBy: userName });
      if (docReferenceCarrierDetails.length > 0) {
        docReferenceDetails = docReferenceCarrierDetails
      }
      else {
        return res.status(400).json({ status: false, msg: 'Please Enter The Registered Reference Number' });
      }

      if (docReferenceDetails.length === 0) {
        return res.status(400).json({ status: false, msg: 'Please Enter The Registered Reference Number' });
      }
      else {
        //upload to azure
        const params = {
          file_name: sampleFile.name,
          data: sampleFile.data,
          mimetype: sampleFile.mimetype,
        };

        const uploadToAzure: any = await this.azureBlob.uploadBlobsToContainer(params);
        if (!uploadToAzure.status) {
          return res.status(500).json({ status: false, msg: 'Internal server error' });
        }

        const docObj = {
          id: uuidv4(),
          documentAgainstId: req.body.documentAgainstId,
          documentTypeId: req.body.documentTypeId,
          documentReference: req.body.documentReference,
          docHash: sampleFile.md5,
          docSize: sampleFile.size,
          originalName: sampleFile.name,
          docPath: uploadToAzure.docPath,
          docExtension: file_ext,
          uploadedBy: userName,
          uploadedUserRole: req.body.uploadedUserRole,
          uploadedDate: today,
        };
        docReferenceDetails = docReferenceDetails.filter((obj, index) => {
          return index === docReferenceDetails.findIndex(o => obj.hblNumber === o.hblNumber && obj.mblNumber === o.mblNumber && obj.awbNumber === o.awbNumber);
        });
        console.log("docReferenceDetails", docReferenceDetails)
        for (let doc of docReferenceDetails) {
          let obj = {
            hblNumber: doc.hblNumber ?? '',
            mblNumber: doc.mblNumber ?? '',
            invoiceNumber: doc.invoiceNumber ?? '',
            purchaseOrderNumber: dataKey === "purchaseOrderNumber" ? req.body.documentReference : "",
            hawbNumber: doc.hawbNumber ?? '',
            awbNumber: doc.awbNumber ?? '',
            referenceNumber: req.body.documentReference ?? '',
            referenceId: docObj.id,
            uploadedBy: userName
          }
          // let docDetails: any = await documentsReferenceModel.find({ referenceNumber: req.body.documentReference })
          // if (docDetails.length > 0) {
          //   await documentsReferenceModel.update({ referenceNumber: req.body.documentReference }, { "$set": obj })
          // }
          // else {
          let docReference = new documentsReferenceModel(obj);
          await docReference.save()
          // }
          // docArray.push(obj)
        }

        const newDoc = new documentsModel(docObj);
        const savingDoc = await newDoc.save();

        return res.status(201).json({ status: true, msg: 'Document uploaded successfully' });
      }

    } catch (err) {
      console.log(err);
      // next(err);
      return res.status(500).json({ status: false, msg: 'Error in uploading docs' });
    }
  };

  public getMasterDocAgainst = async (req: Request, res: Response, next: NextFunction) => {
    //dev
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }

    let shipmentType: any = req.query.shipmentType ?? ""
    // const userName = session.getUsername();
    // const roles = session.getRoles();
    // console.log('roles', roles);
    // console.log('userName', userName);

    // // local
    // const session = {
    //   getUsername: () => {
    //     return 'consignee001';
    //   },
    // };
    // const userName = session.getUsername();
    try {
      let masterList = await masterDocumentAgainstModel.find();
      if (shipmentType == "Ocean") {
        masterList = masterList.filter((obj: any) => (obj.name == 'INVOICE' || obj.name == 'HBL' || obj.name == 'MBL'))
      } else if (shipmentType == "Air") {
        masterList = masterList.filter((obj: any) => (obj.name == 'INVOICE' || obj.name == 'HAWB' || obj.name == 'MAWB'))
      } else {
        masterList = []
      }
      return res.status(200).json({ status: true, data: masterList });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };

  public getMasterDocTypes = async (req: Request, res: Response, next: NextFunction) => {
    if (req.query._id === undefined || req.query._id === '') {
      throw new HttpException(400, { status: false, msg: 'Invalid request' });
    }
    console.log('req.query', req.query);
    const documentAgainstId = req.query._id;
    try {
      const masterListOfTypes = await masterDocumentTypeModel.find({ documentAgainstId: documentAgainstId });
      return res.status(200).json({ status: true, data: masterListOfTypes });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };

  public getDocs = async (req: Request, res: Response, next: NextFunction) => {
    // const documentReference = req.query.documentReference; //hbl,mbl,invoice numbers
    req.query.docAgainst = req.query.docAgainst; //PO  INVOICE
    // const documentReference = 'INV-21-04-A005';
    //req.query.docAgainst = 'INVOICE';
    try {
      let docAgainst: any;
      let details: any = {}
      const documentReference = req.query.documentReference;
      if (!documentReference) return res.status(400).json({ status: false, msg: 'Invalid request' });

      if (req.query.docAgainst == 'PO') {
        docAgainst = 'PO';
        const check_RefNum_exists = await purchaseOrderModel.findOne({ purchaseOrderNumber: documentReference });
        console.log('check_RefNum_exists', check_RefNum_exists);
        if (!check_RefNum_exists) {
          return res.status(400).json({ status: false, msg: 'Reference number not found' });
        }
        let bookingDetails: any = await bookingRequestModel.find({ purchaseOrderNumber: documentReference })
        if (bookingDetails.length > 0) {
          details = await documentsReferenceModel.find({ invoiceNumber: bookingDetails[0].invoiceNumber })
        }
        else {
          details = await documentsReferenceModel.find({ referenceNumber: documentReference })
        }

      } else if (req.query.docAgainst == 'INV') {
        docAgainst = 'INVOICE';
        let check_RefNum_exists: any = {}
        let bookingRequest: any = await bookingRequestModel.find({ invoiceNumber: documentReference });
        if (bookingRequest.length > 0) {
          check_RefNum_exists = bookingRequest
        }
        else {
          let carrierBookingRequest: any = await carrierBookingsModel.find({ invoiceNumber: documentReference });
          check_RefNum_exists = carrierBookingRequest
        }
        if (!check_RefNum_exists) {
          return res.status(400).json({ status: false, msg: 'Reference number not found' });
        }
        details = await documentsReferenceModel.find({ invoiceNumber: documentReference })
        //CHECK  PO'S DOCS FOR INVOICE
      } else {
        return res.status(400).json({ status: false, msg: 'Invalid request' });
      }
      let docs: any = []
      //below query needs to be dynamic
      // const docAganistDetails = await documentAgainstModel.findOne({ name: docAgainst });
      // if (!docAganistDetails) return res.status(400).json({ status: false, msg: 'Invalid request' });
      console.log("Details", details)
      let detailsArray = []
      let docsArray: any = []
      details.filter(function (obj: any) {
        let filterObject = {
          invoiceNumber: obj.invoiceNumber,
          mblNumber: obj.mblNumber,
          hblNumber: obj.hblNumber,
          purchaseOrderNumber: obj.purchaseOrderNumber,
          awbNumber: obj.awbNumber
        }
        detailsArray.push(filterObject)
      })
      console.log("DetailsArray", detailsArray)
      detailsArray = detailsArray.filter((obj: any, index: any) => {
        return index === detailsArray.findIndex((o: any) => obj.invoiceNumber === o.invoiceNumber && obj.mblNumber === o.mblNumber && obj.hblNumber === o.hblNumber && obj.purchaseOrderNumber === o.purchaseOrderNumber && obj.awbNumber === o.awbNumber)
      })
      for (let reference of detailsArray) {
        console.log("References", reference)
        let referenceValues: any = Object.values(reference)
        // console.log("References222", reference)
        for (let ref of referenceValues) {
          console.log("Docrefrence", ref);
          // console.log("DocReference",`${reference[ref]}`)
          docs = await documentsModel.find({ documentReference: ref }).populate('documentAgainstId').populate('documentTypeId');
          console.log("Docsssssss", docs)

          for (let doc of docs) {
            docsArray.push(doc)
          }

        }
      }
      docsArray = docsArray.filter((obj: any, index: any) => {
        return index === docsArray.findIndex((o: any) => obj.docHash === o.docHash && obj.documentReference === o.documentReference && obj.originalName === o.originalName)
      })
      console.log("Docsssssss Outside", docsArray)
      if (!docsArray.length) return res.status(200).json({ status: true, msg: 'No docs found', data: docs });
      return res.status(200).json({ status: true, data: docsArray });

    } catch (err) {
      console.log(err);
      return res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };

  public downloadDoc = async (req: Request, res: Response, next: NextFunction) => {
    console.log('req.query', req.query);
    const docId: any = req.query.docId;
    if (!docId) return res.status(400).json({ status: false, msg: 'Invalid request' });
    try {
      const docs = await documentsModel.findById(docId);
      res.status(200).json({ status: true, data: docs });
      const uploadPath = global.paths.UPLOAD + docs.originalName;
      console.log('uploadPath', uploadPath);

      setTimeout(() => {
        res.download(uploadPath, error => {
          console.log(error);
        });
      }, 1000);
    } catch (err) {
      console.log(err);
      res.status(500).json({ status: false, msg: 'Database error occurred' });
    }
  };
}

export default DocUploadController;
