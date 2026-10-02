import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import upload from '@/middlewares/fileupload.middleware';
import InTransitEventsController from '../controllers/inTransitEvents.controller';

class InTransitEventsRoute implements Routes {
  public path = '/api/v1/';
  public router = Router();
  public inTransitEventsController = new InTransitEventsController();

  constructor() {
    this.initializeRoutes();
  }
  private initializeRoutes() {
    this.router.post(`${this.path}inTransitUploadFile/:docType`, this.inTransitEventsController.uploadFile);
    this.router.post(`${this.path}inTransitEventsSubmit`, this.inTransitEventsController.inTransitEventsSubmit);
  }
}

export default InTransitEventsRoute;
