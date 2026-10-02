import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import SeaRatesController from '../controllers/seaRates.controller';

class SeaRatesRoute implements Routes {
  public path = '/api/v1/seaRates';
  public router = Router();
  public seaRatesController = new SeaRatesController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/requestForm`, this.seaRatesController.requestForm);
  }
}

export default SeaRatesRoute;
