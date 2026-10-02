import { HttpException } from '../exceptions/HttpException';
//import { DataStoredInToken, TokenData } from '@interfaces/auth.interface';
import { FileUpload } from '../interfaces/fileuploads.interface';
import fileManagerModel from '../models/fileuploads.model';
import uploadLogsModel from '../models/uploadLogsModel';
import { isEmpty } from '../utils/util';
import xlsx from 'xlsx';
import PurchaseOrderValidtion from '../validations/purchaseOrderValidations';
import { validate } from 'class-validator';

class FileUploadService {
  public fileManager = fileManagerModel;
  public uploadLogsModel = uploadLogsModel;
  public purchaseOrderValidtion = new PurchaseOrderValidtion();

  public async existsByHash(md5: string): Promise<boolean> {
    try {
      const result = await this.fileManager.findOne({ docHash: md5, submittedStatus: true }).lean();
      return !!result; // true if exists, false otherwise
    } catch (error) {
      throw new HttpException(500, 'Error checking document hash existence');
    }
  };
  public async fileUpload(fileobj: FileUpload): Promise<FileUpload> {
    console.log('fileobj', fileobj);

    try {
      if (isEmpty(fileobj)) {
        throw new HttpException(400, 'Invalid Request');
      }

      const fileDetails = await fileManagerModel.find({
        docHash: fileobj.docHash,
        submittedStatus: true,
      });

      if (fileDetails.length) {
        throw new HttpException(400, 'File already exists');
      }

      const uploadFileDetailsToSave = new fileManagerModel(fileobj);
      const uploadFileDetails = await uploadFileDetailsToSave.save();

      console.log('uploadFileDetails', uploadFileDetails);

      return uploadFileDetails;
    } catch (err: any) {
      console.log('Error in fileUpload:', err);

      if (err instanceof HttpException) {
        throw err;
      }

      throw new HttpException(500, err.message || 'Internal server error');
    }
  }


  public logsUpload = async logObj => {
    //not using
    try {
      const logsDetailsToSave = new uploadLogsModel(logObj);
      const logsDetails = await logsDetailsToSave.save();
      return logsDetails;
    } catch (error) {
      throw new HttpException(500, error.message);
    }
  };
  public changeFileStatus = async file => {
    //not using
    try {
      const fileDetails = await fileManagerModel.updateOne(
        { _id: file._id },
        {
          $set: {
            status: 'Processing',
          },
        },
      );
      return fileDetails;
    } catch (error) {
      throw new HttpException(500, error.message);
    }
  };
  public changeFileStatusTofail = async file => {
    //not using
    try {
      const fileDetails = await fileManagerModel.updateOne(
        { _id: file._id },
        {
          $set: {
            status: 'Fail',
          },
        },
      );
      return fileDetails;
    } catch (error) {
      throw new HttpException(500, error.message);
    }
  };
}

export default FileUploadService;
