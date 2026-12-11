import { Router } from 'express';
import {
  getMyBookingsHandler,
  cancelBookingHandler,
} from '../controllers/booking.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

export const bookingRouter = Router();

bookingRouter.use(authenticate);

bookingRouter.get('/me', getMyBookingsHandler);
bookingRouter.post('/:id/cancel', cancelBookingHandler);
