import { Router } from 'express';
import MobileController from '../controllers/mobile.controller';
import { Routes } from '../interfaces/routes.interface';

class MobileRoute implements Routes {
  public path = '/api/v1/mobile';
  public router = Router();
  public mobileController = new MobileController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/getQRdata/:qrId`, this.mobileController.getQRdata);
  }
}

export default MobileRoute;
