import { NextFunction, Request, Response } from 'express';
import { HttpException } from '@exceptions/HttpException';
import { logger } from '@utils/logger';
import multer from 'multer';

const upload = multer({
  storage: multer.diskStorage({
    destination: function (req: any, file: any, cb) {
      let filePath = '';
      if (req.params.docType === 'PurchaseOrders') {
        filePath = './tmp/purchaseorders/stage/';
      } else if (req.params.docType === 'BookingRequests') {
        filePath = './tmp/bookingrequests/stage/';
      }
      cb(null, filePath);
    },
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, file.fieldname + '-' + uniqueSuffix + '.' + file.originalname.split('.')[file.originalname.split('.').length - 1]);
    },
  }),
  limits: { fileSize: 1000000000, files: 1 },

  fileFilter(req, file, cb) {
    if (!file.originalname.match(/\.(xls|xlsx|.csv)$/)) {
      return cb(new HttpException(400, 'Only files with .xlsx, .xls and .csv are allowed to upload'));
    }
    cb(null, true);
  },
});

export default upload;
