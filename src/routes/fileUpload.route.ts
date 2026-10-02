import { Router } from 'express';
import FileUploadController from '../controllers/fileUploads.controller';
import { Routes } from '@interfaces/routes.interface';
// import upload from '@/middlewares/fileupload.middleware';
// import multer from 'multer';

// const storage = multer.memoryStorage();
// const upload = multer({ storage: storage });

class FileUplaodRoute implements Routes {
  public path = '/api/v1/';
  public router = Router();
  public fileUploadController = new FileUploadController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}uploadFile/:docType`, this.fileUploadController.uploadFile);
    this.router.post(`${this.path}linesightShipmentRegistrations`, this.fileUploadController.linesightShipmentRegistration);
    // this.router.post(`${this.path}shipmentRegistration/:type`, this.fileUploadController.shipmentRegistrations);
    this.router.post(`${this.path}poSubmit`, this.fileUploadController.poSubmit);
    this.router.post(`${this.path}brSubmit`, this.fileUploadController.brSubmit);
    this.router.post(`${this.path}forwarderConfirmationSubmit`, this.fileUploadController.forwarderConfirmationSubmit);
    this.router.post(`${this.path}carrierBookingsSubmit`, this.fileUploadController.carrierBookingsSubmit);
    this.router.post(`${this.path}carrierconfirmationSubmit`, this.fileUploadController.carrierconfirmationSubmit);
    this.router.post(`${this.path}returnOrderUploadSubmit`, this.fileUploadController.returnOrderUploadSubmit);
    this.router.post(`${this.path}wareHouseUploadSubmit`, this.fileUploadController.wareHouseUploadSubmit);
    this.router.post(`${this.path}wareHouseConfirmationSubmit`, this.fileUploadController.wareHouseConfirmationSubmit);
    this.router.get(`${this.path}getAcceptedPOlines`, this.fileUploadController.getAcceptedPOlines);
    this.router.post(`${this.path}addDraftPackageInfoForPO`, this.fileUploadController.addDraftPackageInfoForPO);
    this.router.post(`${this.path}deleteDraftPackageInfoForPO`, this.fileUploadController.deleteDraftPackageInfoForPO);
    this.router.post(`${this.path}deleteSelectedFBRfromList`, this.fileUploadController.deleteSelectedFBRfromList);
    this.router.post(`${this.path}createBRforForwarder`, this.fileUploadController.createBRforForwarder);

    this.router.get(`${this.path}getRejectedFBRlines`, this.fileUploadController.getRejectedFBRlines);

    this.router.get(`${this.path}getAcceptedFBRlines`, this.fileUploadController.getAcceptedFBRlines);
    this.router.get(`${this.path}getRejectedCBRlines`, this.fileUploadController.getRejectedCBRlines);
  }
}

export default FileUplaodRoute;
