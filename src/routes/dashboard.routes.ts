import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import DashBoardController from '../controllers/dashboard.controller';

class DashBoardRoute implements Routes {
  public path = '/api/v1/';
  public router = Router();
  public dashboardController = new DashBoardController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    //DASHBOARD COUNTS
    this.router.get(`${this.path}dashboard/dashboardCounts`, this.dashboardController.dashboardCounts);

    //Analytics
    //DROPDOWUN APIS
    this.router.get(`${this.path}dashboard/etaAnalyticsFilterForRole`, this.dashboardController.etaAnalyticsFilterForRole);
    this.router.get(`${this.path}dashboard/etaAnalyticsFilterForCountry`, this.dashboardController.etaAnalyticsFilterForCountry);

    //ETA DEVIATIONS
    this.router.get(`${this.path}dashboard/etaDeviationAnalytics`, this.dashboardController.etaDeviationAnalytics);

    //DELIVERED SHIPMENTS
    this.router.get(`${this.path}dashboard/deliveredShipmentAnalytics`, this.dashboardController.deliveredShipmentAnalytics);
    this.router.get(`${this.path}dashboard/deliveredShipmentByCarrierAnalytics`, this.dashboardController.deliveredShipmentByCarrierAnalytics);
    this.router.get(`${this.path}dashboard/deliveredShipmentReliability`, this.dashboardController.deliveredShipmentReliability);

    //INTRANSIT EVENTS - DONUT
    this.router.get(`${this.path}dashboard/inTransitShipmentEventAnalytics`, this.dashboardController.inTransitShipmentEventAnalytics);

    //SHIPMENT LIFECYCLE
    this.router.get(`${this.path}dashboard/shipmentLifeCycleWidgets`, this.dashboardController.shipmentLifeCycleWidgets);
    this.router.get(`${this.path}dashboard/LifeCycleTopResponsesGraph`, this.dashboardController.LifeCycleTopResponsesGraph);
    this.router.get(`${this.path}dashboard/LifeCycleReponseInThreeHrGraph`, this.dashboardController.LifeCycleReponseInThreeHrGraph);
    this.router.get(`${this.path}dashboard/lifeCycleMonthTrend`, this.dashboardController.lifeCycleMonthTrend);


    //Shipment Summary
    this.router.get(`${this.path}dashboard/bookingRequestInsights`, this.dashboardController.bookingRequestInsights);
    this.router.get(`${this.path}dashboard/bookingRequestBarChart`, this.dashboardController.bookingRequestBarChart);
    this.router.get(`${this.path}dashboard/accBRMonthOnMonthTrend`, this.dashboardController.accBRMonthOnMonthTrend);
    
    


    this.router.get(`${this.path}dashboard/carrierBookingRequestInsights`, this.dashboardController.carrierBookingRequestInsights);
    this.router.get(`${this.path}dashboard/carrierBookingRequestBarChart`, this.dashboardController.carrierBookingRequestBarChart);
    this.router.get(`${this.path}dashboard/accCarrierBRMonthOnMonthTrend`, this.dashboardController.accCarrierBRMonthOnMonthTrend);

    //Intransit Shipmets summary
    this.router.get(`${this.path}dashboard/inTransitShipmentInsights`, this.dashboardController.inTransitShipmentInsights);
    // this.router.get(`${this.path}dashboard/inTransitShipmentDonut`, this.dashboardController.inTransitShipmentDonut);
    // this.router.get(`${this.path}dashboard/inTransitShipmentCountryWiseInsights`, this.dashboardController.inTransitShipmentCountryWiseInsights);
    // this.router.get(`${this.path}dashboard/inTransitShipmentConsigneeWiseInsights`, this.dashboardController.inTransitShipmentConsigneeWiseInsights);

    //Eta Deviation Summary
    this.router.get(`${this.path}dashboard/etaDeviationShipmentInsights`, this.dashboardController.etaDeviationShipmentInsights);
    this.router.get(`${this.path}dashboard/etaDeviationShipmentCountryWiseInsights`, this.dashboardController.etaDeviationShipmentCountryWiseInsights);
    // this.router.get(`${this.path}dashboard/etaDeviationShipmentConsigneeWiseInsights`, this.dashboardController.etaDeviationShipmentConsigneeWiseInsights);

    //deviated delivered shipment summary
    this.router.get(`${this.path}dashboard/deliveredDeviationShipmentCountryWiseInsights`, this.dashboardController.deliveredDeviationShipmentCountryWiseInsights);
    // this.router.get(`${this.path}dashboard/deliveredDeviationShipmentConsigneeWiseInsights`, this.dashboardController.deliveredDeviationShipmentConsigneeWiseInsights);
    this.router.get(`${this.path}dashboard/dropOffTrend`, this.dashboardController.dropOffTrend);


  }
}

export default DashBoardRoute;
