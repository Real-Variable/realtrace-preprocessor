import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import upload from '@/middlewares/fileupload.middleware';
//import InTransitEventsController from '../controllers/inTransitEvents.controller';
import DocUploadController from '../controllers/docUpload.controller';

class DocsUplaodRoute implements Routes {
  public path = '/api/v1/';
  public router = Router();
  public docUploadController = new DocUploadController();

  constructor() {
    this.initializeRoutes();
  }
  private initializeRoutes() {
    this.router.post(`${this.path}docUpload`, this.docUploadController.docUpload);
    this.router.get(`${this.path}documents/getMasterDocAgainst`, this.docUploadController.getMasterDocAgainst);
    this.router.get(`${this.path}documents/getMasterDocTypes`, this.docUploadController.getMasterDocTypes);
    this.router.get(`${this.path}documents/getDocs`, this.docUploadController.getDocs);
    this.router.get(`${this.path}documents/downloadDoc`, this.docUploadController.downloadDoc);
  }
}

export default DocsUplaodRoute;
