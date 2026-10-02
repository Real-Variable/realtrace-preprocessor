import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import truckDetailsController from '../controllers/truckDetails.controller';

class TruckDetailsRoute implements Routes {
    public path = '/api/v1/truck-details';
    public router = Router();
    public truckDetailsController = new truckDetailsController();
    constructor() {
        this.initializeRoutes();
    }
    private initializeRoutes() {
        this.router.get(`${this.path}/inward`, this.truckDetailsController.getInwardTrucks);
        this.router.get(`${this.path}/outward`, this.truckDetailsController.getOutwardTrucks);
        this.router.post(`${this.path}/inward`, this.truckDetailsController.inwardTruck);
        this.router.post(`${this.path}/outward`, this.truckDetailsController.outwardTruck);
        this.router.get(`${this.path}/outForDelivery`, this.truckDetailsController.getOutForDeliveryShipments);
        this.router.get(`${this.path}/spaceUtilization`, this.truckDetailsController.getShipperSpaceUtilization);
        this.router.get(`${this.path}/wareHouse/space`, this.truckDetailsController.getWarehouseSpaceUtilization);
    }
}
export default TruckDetailsRoute;