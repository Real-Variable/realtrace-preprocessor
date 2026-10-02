import { NextFunction, Request, response, Response } from 'express';
import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { SecurityContext } from '../security/SecurityContext';
import { today } from '../utils/util';
import { v4 as uuidv4 } from 'uuid';
import FileUploadService from '../services/fileUploads.service';
import InTransitEventsService from '../services/inTransitEventsService';
import KafkaService from '../kafka/kafkaService';
import masterEventsModel from '../models/masterEvents';
import { Console } from 'console';

class InTransitEventsController {
  public securityContext = new SecurityContext();
  public fileUploadService = new FileUploadService();
  public inTransitEventsService = new InTransitEventsService();
  public KafkaService = new KafkaService();

  public uploadFile: any = async (req: Request, res: Response, next: NextFunction) => {
    /*dev*/
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername();

    /*local*/
    // const session = {
    //   getUsername: () => {
    //     return 'carrier001';
    //   },
    // };
    // const userName = session.getUsername();

    try {
      if (req.params.docType === undefined || req.params.docType === '') {
        throw new HttpException(400, { status: false, msg: 'Please specify document type' });
      }
      if (!req.files || Object.keys(req.files).length === 0) {
        return res.status(400).send({ status: false, msg: 'No files were uploaded.' });
      }
      const sampleFile: any = req.files.file;
      const only_name_array: any = sampleFile.name.split('.');
      const only_length = only_name_array.length - 1;
      const file_ext = only_name_array[only_length];
      let validExt = false;
      if (file_ext == 'xls' || file_ext == 'xlsx' || file_ext == 'csv') {
        validExt = true;
      }
      if (!validExt) return res.status(400).send({ status: false, msg: 'Wrong file extension.' });
      let filePath = '';
      if (req.params.docType === 'InTransitEvents') {
        filePath = './tmp/intransitevents/stage/';
      } else {
        return res.status(400).send({ status: false, msg: 'Wrong doc Type' });
      }

      const fileObj: FileUpload = {
        id: uuidv4(),
        docHash: sampleFile.md5,
        docType: req.params.docType,
        fileSize: sampleFile.size,
        originalName: sampleFile.name,
        uploadedBy: userName,
        uploadedDate: today,
        status: 'Stage',
        remarks: 'NA',
        submittedStatus: false,
      };
      const fileUpload: any = await this.fileUploadService.fileUpload(fileObj);
      const uploadPath = filePath + sampleFile.name;
      const fileMovedToPath = await sampleFile.mv(uploadPath);
      if (req.params.docType === 'InTransitEvents') {
        const InTransitEvents = await this.inTransitEventsService.inTransitEvents(uploadPath, fileUpload, session);
        return res.status(200).json({ status: true, data: InTransitEvents.finalData, fileData: InTransitEvents.file });
      } else {
        return res.status(400).json({ status: false, msg: 'Invalid request' });
      }
    } catch (err) {
      console.log(err);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };

  public inTransitEventsSubmit: any = async (req: Request, res: Response, next: NextFunction) => {
    ///dev
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).send({ status: false, msg: 'Unauthorized' });
    }
    const userName = session.getUsername(); //uncomment while building for dev

    // ///local
    // const session: any = {
    //   getUsername: () => {
    //     return 'carrier001';
    //   },
    // };
    // const userName = session.getUsername();

    try {
      const data: any = req.body.data;
      const fileData: any = req.body.fileData;

      const inTransitEventsSubmit = await this.inTransitEventsService.inTransitEventsSubmit(data, fileData, session);
      //now push to kafka
      const messageObj = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        apiType: 'INTRANSEVNTS',
        file: fileData,
        userId: userName,
        payload: inTransitEventsSubmit,
      };
      const topicMessages: any = {
        topic: process.env.BULK_UPLOAD_TOPIC,
        messages: [
          {
            value: JSON.stringify(messageObj),
            key: null,
          },
        ],
      };
      const produceMessage = await this.KafkaService.send(topicMessages);
      return res.status(201).json({ status: true, msg: 'Event updated succesfully' });
    } catch (err) {
      console.log(err);
      return res.status(err.status).json({ status: false, msg: err.message });
    }
  };
}

export default InTransitEventsController;
