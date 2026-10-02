import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import DHLHamburgController from '../../controllers/DHLHamburg.controller';
import { validateApiKeyWithClient } from '../../middlewares/apiKey.middleware';

class DHLRoute implements Routes {
    public path = '/api/v1/warehouse';
    public router = Router();
    public DHLHamburgController = new DHLHamburgController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}/warehouseBooking-details`,validateApiKeyWithClient,
            this.DHLHamburgController.getDHLDeliverySchedule
        );

        this.router.post(
            `${this.path}/actual-delivery`,validateApiKeyWithClient,
            this.DHLHamburgController.createOrUpdateActualDelivery
        );

        this.router.post(
            `${this.path}/stock-details`,validateApiKeyWithClient,
            this.DHLHamburgController.createOrUpdateStockDetails
        );

        this.router.post(
            `${this.path}/container-at-harbour`,validateApiKeyWithClient,
            this.DHLHamburgController.createContainerAtHarbour
        );
    }
}

export default DHLRoute;