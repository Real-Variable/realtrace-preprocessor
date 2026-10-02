import { Router } from 'express';
import { Routes } from '@interfaces/routes.interface';
import {BookingCountController}  from '../controllers/bookingsCount.controller'

class BookingCountRoute implements Routes {
    public path = '/api/v1/count';
    public router = Router();
    public bookingcount = new BookingCountController();

    constructor() {
        this.initializeRoutes();

    }

    private initializeRoutes() {
        this.router.get(`${this.path}/bookingsCounts`, this.bookingcount.bookingRequestInsights);
        this.router.get(`${this.path}/bookingsCounts/spot`, this.bookingcount.bookingRequestInsightsSpot);

    }

}

export default BookingCountRoute