import { Router } from "express";
import { Routes } from "@interfaces/routes.interface";

import TransfesaController from "../../controllers/Transfessa/uploadFilesController";

class TransfesaRoute implements Routes {
    public path = "/transfesa";

    public router = Router();

    public transfesaController =
        new TransfesaController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}/outbound`,
            this.transfesaController.getOutboundByWarehouse
        );

        this.router.get(
            `${this.path}/inventory`,
            this.transfesaController.getInventoryByWarehouse
        );



        // Token based APIs

        this.router.get(
            `${this.path}/warehouse-outbound`,
            this.transfesaController.getOutbound
        );

        this.router.get(
            `${this.path}/warehouse-inventory`,
            this.transfesaController.getInventory
        );
    }
}

export default TransfesaRoute;