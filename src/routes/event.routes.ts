import { Router } from 'express';
import {
  createEventHandler,
  listUpcomingEventsHandler,
  searchEventsHandler,
  updateEventHandler,
  deleteEventHandler,
} from '../controllers/event.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';

export const eventRouter = Router();

eventRouter.use(authenticate);

eventRouter.get('/', listUpcomingEventsHandler);
eventRouter.get('/search', searchEventsHandler);
eventRouter.post('/', requireRole('admin'), createEventHandler);
eventRouter.put('/:id', requireRole('admin'), updateEventHandler);
eventRouter.delete('/:id', requireRole('admin'), deleteEventHandler);
