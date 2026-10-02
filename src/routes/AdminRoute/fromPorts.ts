import { Router } from "express";
import { Routes } from "@interfaces/routes.interface";
import PortsController from "../../controllers/AdminControllers/fromPorts";

class PortsRoute implements Routes {
  public path = "/api/v1/ports";
  public router = Router();
  public portsController = new PortsController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/create`, this.portsController.createSpotPort);
    this.router.post(`${this.path}/create-contract`, this.portsController.createContractPort);
    this.router.get(`${this.path}/spot`, this.portsController.getSpotPorts);
   this.router.get(`${this.path}/contract`, this.portsController.getContractPorts);
this.router.get(
  `${this.path}/forwarder-orgs`,
  this.portsController.getForwarderOrganizations
);

this.router.get(
  `${this.path}/spot/forwarder-orgs`,
  this.portsController.getForwarderOrganizationsspot
);

    this.router.get(
      `${this.path}/forwarders`,
      this.portsController.getForwardersByOrganizationId
    );

     this.router.put(`${this.path}/spot/updateTradelanestatus/:id`, this.portsController.updateSpotTradelaneStatus);
     this.router.put(`${this.path}/contract/updateTradelanestatus/:id`, this.portsController.updateContractTradelaneStatus);
     
    

    this.router.patch(`${this.path}/update-status/:id`, this.portsController.updatePortStatus);
    this.router.get(`${this.path}/manageLanes`, this.portsController.getfromManageTradeLanes);
    this.router.get(`${this.path}/to/manageLanes/:fromName`, this.portsController.getToManageTradeLanes);

    this.router.patch(`${this.path}/update/:id`, this.portsController.updatePort);
    this.router.delete(`${this.path}/delete/:id`, this.portsController.deletePort);
     this.router.get(`${this.path}/getincotermsbyforwarder`, this.portsController.getIncotermsByForwarder);

  }
}

export default PortsRoute;
