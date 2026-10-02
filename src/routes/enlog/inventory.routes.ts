import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import EnlogEdiController from '../../controllers/enlog/ediController';

class InventoryRoute implements Routes {
  public path = '/api/v1/enlog';
  private enlogEdiController = new EnlogEdiController();
  public router = Router();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/inventory`,
      this.enlogEdiController.getInventory
    );

    this.router.get(
      `${this.path}/inventory/trace`,
      this.enlogEdiController.getWareHouseInventory
    );
  }
}

export default InventoryRoute;