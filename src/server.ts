console.log('🚀 Starting RealTrace Server...');

import dotenv from 'dotenv';
dotenv.config();

process.on('uncaughtException', err => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', reason => {
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});

import App from './app';
import validateEnv from './utils/validateEnv';


import MobileRoute from './routes/mobile.route';
import InTransitEventsRoute from './routes/inTransitEvents.routes';
import FileUplaodRoute from './routes/fileUpload.route';
import DocsUplaodRoute from './routes/docUpload.routes';
import DashBoardRoute from './routes/dashboard.routes';
import SeaRatesRoute from './routes/seaRates.routes';
import ShipmentRoute from './routes/ShipmentBookingRoute';
import ForwarderRoute from './routes/forwarderContractRoutes';
import PortsRoute from './routes/AdminRoute/fromPorts';
import ContractResponseRoute from './routes/AdminRoute/ContractResposne.route';
import BookingCountRoute from './routes/bookingCounts.route';
import WareHouseRoute from './routes/wareHouse.route';
import TruckDetailsRoute from './routes/truckDetails.route';
import DHLRoute from './routes/DHL Hamburg/DhlRoutes';
import InventoryRoute from './routes/enlog/inventory.routes';
import TransfesaRoute from './routes/Transfesa/transfesa.route';

import { initScheduledJobs } from './schedulers/schedulers';

validateEnv();


const app = new App([]);

const dhlRoute = new DHLRoute();
app.app.use('/', dhlRoute.router);


const routesArray = [
  new FileUplaodRoute(),
  new InTransitEventsRoute(),
  new DocsUplaodRoute(),
  new DashBoardRoute(),
  new MobileRoute(),
  new SeaRatesRoute(),
  new ShipmentRoute(),
  new ForwarderRoute(app.keycloak),
  new PortsRoute(),
  new ContractResponseRoute(),
  new BookingCountRoute(),
  new WareHouseRoute(),
  new TruckDetailsRoute(),
  new InventoryRoute(),
  new TransfesaRoute()
];

routesArray.forEach(route => {
  app.app.use('/', route.router);
});


app.listen();


initScheduledJobs();
