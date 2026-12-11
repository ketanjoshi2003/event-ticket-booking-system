import { Router } from 'express';
import {
  createEventHandler,
  listUpcomingEventsHandler,
  searchEventsHandler,
  updateEventHandler,
  deleteEventHandler,
} from '../controllers/event.controller.js';
import {
  bookTicketsHandler,
  addSeatsHandler,
} from '../controllers/booking.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';

export const eventRouter = Router();

eventRouter.use(authenticate);

eventRouter.get('/', listUpcomingEventsHandler);
eventRouter.get('/search', searchEventsHandler);
eventRouter.post('/', requireRole('admin'), createEventHandler);
eventRouter.put('/:id', requireRole('admin'), updateEventHandler);
eventRouter.delete('/:id', requireRole('admin'), deleteEventHandler);
eventRouter.post('/:id/book', bookTicketsHandler);
eventRouter.post('/:id/add-seats', requireRole('admin'), addSeatsHandler);
