import express from 'express';
import http from 'http';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import hpp from 'hpp';
import morgan from 'morgan';
import session, { MemoryStore } from 'express-session';
const Keycloak = require('keycloak-connect');
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import fileUpload from 'express-fileupload';
import { XMLParser } from "fast-xml-parser";
import path from 'path';
import YAML from 'yamljs';
import fs from 'fs';
import { connect, set } from 'mongoose';
import { DI } from './di/DIContainer';
import { dbConnection } from './databases/index';
import { Routes } from './interfaces/routes.interface';
import errorMiddleware from './middlewares/error.middleware';
import { logger, stream } from './utils/logger';
import FileUploadController from './controllers/fileUploads.controller';
import TransfesaController from './controllers/Transfessa/uploadFilesController';
import DHLTurkeyWebhookController from './controllers/DHL_Turkey/webhook';
import EnlogEdiController from './controllers/enlog/ediController';
import InternalShipmentController from './controllers/PSABDP/internalShipment.controller';
import DsvShipmentController from './controllers/DSV/dsv.controller';
import { validateApiKeyWithClient } from './middlewares/apiKey.middleware';
import KafkaService from './kafka/kafkaService';
import swaggerJsdoc from "swagger-jsdoc";
import { initScheduledJobs } from './schedulers/schedulers';

dotenv.config();

export const STAGE_DIR = path.join(__dirname, '..', 'tmp', 'shipmentBooking', 'stage');
if (!fs.existsSync(STAGE_DIR)) fs.mkdirSync(STAGE_DIR, { recursive: true });

export const TRANSFESSA_DIR = path.join(__dirname, '..', 'transfessa');
if (!fs.existsSync(TRANSFESSA_DIR)) {
  fs.mkdirSync(TRANSFESSA_DIR, { recursive: true });
}

class App {
  public app: express.Application;
  public env: string;
  public port: string | number;
  public server!: http.Server;
  public kafkaService = new KafkaService();
  public fileUploadController = new FileUploadController();
  public TransfesaController = new TransfesaController();
  public enlogController = new EnlogEdiController();
  public internalShipmentController = new InternalShipmentController();
  public dsvShipmentController = new DsvShipmentController();
  public keycloak: any;

  constructor(routes: Routes[]) {
    this.app = express();
    this.env = process.env.NODE_ENV || 'development';
    this.port = process.env.PORT || 5000;

    this.connectToDatabase();
    this.initializeSwagger();
    this.initializeMiddlewares();

    this.initializePublicRoutes();
    this.initializeKeycloak();
    this.initializeRoutes(routes);

    this.initializeErrorHandling();
    this.initializeSchedulers();
    this.initializeServer();
    this.kafka();
  }

  private connectToDatabase() {
    set('strictQuery', false);
    connect(dbConnection.url)
      .then(() => console.log('MongoDB connected'))
      .catch(err => console.error('MongoDB connection error:', err));
  }

  private initializeSwagger() {
    const yamlPath = path.join(process.cwd(), "swagger.yaml");
    const yamlDoc = fs.existsSync(yamlPath) ? YAML.load(yamlPath) : {};

    const swaggerSpec: any = swaggerJsdoc({
      definition: yamlDoc,
      apis: [],
    });

    this.app.use("/api-docs", swaggerUi.serveFiles(swaggerSpec), swaggerUi.setup(swaggerSpec));

    const warehouseYamlPath = path.join(process.cwd(), "warehouse-swagger.yaml");
    const warehouseYamlDoc = fs.existsSync(warehouseYamlPath)
      ? YAML.load(warehouseYamlPath)
      : {};

    const warehouseSwaggerSpec: any = swaggerJsdoc({
      definition: warehouseYamlDoc,
      apis: [],
    });



    this.app.use(
      "/wareHousedocs",
      swaggerUi.serveFiles(warehouseSwaggerSpec),
      swaggerUi.setup(warehouseSwaggerSpec)
    );

    const psaYamlPath = path.join(
      process.cwd(),
      'psabdp-swagger.yaml'
    );

    const psaYamlDoc = YAML.load(psaYamlPath);

    this.app.use(
      '/psa-docs',
      swaggerUi.serve,
      swaggerUi.setup(psaYamlDoc)
    );

    const dsvYamlPath = path.join(
      process.cwd(),
      "dsv-swagger.yaml"
    );

    const dsvYamlDoc = YAML.load(dsvYamlPath);

    this.app.use(
      "/dsv-docs",
      swaggerUi.serveFiles(dsvYamlDoc),
      swaggerUi.setup(dsvYamlDoc)
    );
  }

  private initializeMiddlewares() {
    this.app.use(morgan(process.env.LOG_FORMAT || 'dev', { stream }));
    this.app.use((req, res, next) => {
      console.log(`➡️ ${req.method} ${req.originalUrl}`);
      next();
    });
    this.app.use(express.json());
    this.app.use(express.text({ type: "application/xml" }));
    this.app.use(express.urlencoded({ extended: true }));

    this.app.use(cors({ origin: true, credentials: true }));

    this.app.use(hpp());
    this.app.use(helmet());
    this.app.use(compression());
    this.app.use(cookieParser());

    const memoryStore = DI.get<MemoryStore>(MemoryStore);

    this.app.use(
      session({
        secret: 'mySecret',
        resave: false,
        saveUninitialized: true,
        store: memoryStore,
      }),
    );

    // ✅ file upload BEFORE routes
    this.app.use(
      fileUpload({
        useTempFiles: false,
        limits: { fileSize: 50 * 1024 * 1024 },
      }),
    );
  }


  private initializePublicRoutes() {
    this.app.post("/Transfesa/Warehouse-outbound", this.TransfesaController.uploadOutbound);
    this.app.post("/Transfesa/Warehouse-inventory", this.TransfesaController.uploadInventory);
    this.app.post("/enlog/upload-edi", this.enlogController.uploadEdiFile);
    this.app.post(
      '/shipment-booking/internal/create',
      this.internalShipmentController.createInternalShipment
    );

    this.app.put("/confirmation", validateApiKeyWithClient, this.internalShipmentController.updatePsaShipmentContract);
    this.app.get("/getShipmentDetails", validateApiKeyWithClient, this.internalShipmentController.getPsaShipments);

    this.app.get("/DSV/getShipmentDetails", validateApiKeyWithClient, this.dsvShipmentController.getDsvShipments);
    this.app.post("/confirm-shipment", validateApiKeyWithClient, this.dsvShipmentController.updateDsvShipmentContract);

    //DHL TURKEY
    this.app.post("/dhl-turkey-webhook/timestamp", DHLTurkeyWebhookController.dhlTimestampWebhook);
  }


  private initializeKeycloak() {
    const memoryStore = DI.get<MemoryStore>(MemoryStore);

    this.keycloak = DI.get(
      Keycloak,
      { store: memoryStore },
      {
        clientId: process.env.KC_CLIENT_ID,
        bearerOnly: true,
        serverUrl: `${process.env.KC_HOST}${process.env.KC_AUTH_PATH}`,
        realm: process.env.KC_REALM,
        'confidential-port': 0,
      },
    );

    this.app.use(
      this.keycloak.middleware({
        logout: '/logout',
        admin: '/secure',
      }),
    );
  }

  /**
   * 🔒 PROTECTED ROUTES
   */
  private initializeRoutes(routes: Routes[]) {
    routes.forEach(route => {
      this.app.use('/', route.router);
    });
  }

  private initializeErrorHandling() {
    this.app.use(errorMiddleware);
  }

  private initializeSchedulers() {
    initScheduledJobs();
  }

  private initializeServer() {
    this.server = http.createServer(this.app);
  }

  public kafka() {
    this.kafkaService.start();
  }

  public listen() {
    this.server.listen(this.port, () => {
      logger.info(`App listening on port ${this.port}`);
    });
  }

  public getServer() {
    return this.app;
  }
}

export default App;