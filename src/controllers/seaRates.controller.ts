import { NextFunction, Request, Response } from 'express';
import { HttpException } from '../exceptions/HttpException';
import { v4 as uuidv4 } from 'uuid';
import SeaRatesService from '../services/seaRatesServices';
class SeaRatesController {
  public seaRatesService = new SeaRatesService();

  constructor() {}

  public requestForm = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!Object.keys(req.body).length) throw new HttpException(400, 'Invalid Request');
      const formData: any = {
        uuid: uuidv4(),
        product: req.body.product,
        phoneNumber: req.body.phoneNumber,
        name: req.body.name,
        email: req.body.email,
        description: req.body.description || '',
        transportationBy: req.body.transportationBy || '',
        originOfShipment: req.body.originOfShipment || '',
        destinationOfShipment: req.body.destinationOfShipment || '',
        readyToLoad: req.body.readyToLoad || '',
        typeOfShipment: req.body.typeOfShipment || '',
        typeOfContainer: req.body.typeOfContainer || '',
        weight: (req.body.weight ??= ''),
        volume: (req.body.volume ??= ''),
        weightUnits: (req.body.weightUnits ??= ''),
        volumeUnits: (req.body.volumeUnits ??= ''),
        requestedDate: new Date(),
        deleted: false,
      };
      const createForm = await this.seaRatesService.createForm(formData);
      if (!createForm.status) return res.status(400).json({ status: false, message: createForm.errors });
      return res.status(201).json({ status: true, message: 'The request has been sent successfully' });
    } catch (error) {
      next(error);
    }
  };
}

export default SeaRatesController;
