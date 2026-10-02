import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import WareHouseController from '../controllers/wareHouseControllers';


class WareHouseRoute implements Routes {
  public path = '/api/v1/WareHouse';
  public router = Router();
  public WareHouseController = new WareHouseController();
  // keycloak: any;

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/pending-requests`, this.WareHouseController.pendingWareHouseRequests);
    this.router.put(`${this.path}/update-status/:id`, this.WareHouseController.updateWareHouseRequestStatus);
    this.router.get(`${this.path}/confirmed`, this.WareHouseController.ConfirmedWareHouseRequests);
    // this.router.get(`${this.path}/rejected`, this.WareHouseController.RejectedWareHouseRequests);
  }
}

  export default WareHouseRoute;