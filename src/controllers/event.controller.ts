import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  createEvent,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
} from '../services/event.service.js';
import { AuthenticatedRequest } from '../types/auth.types.js';
import { HttpError } from '../utils/httpError.js';

const isoDateString = z
  .string()
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid date format');

const createEventSchema = z.object({
  event_code: z.string().trim().min(1).max(50).optional(),
  name: z.string().trim().min(1, 'Event name is required').max(200),
  description: z.string().trim().nullable().optional(),
  venue: z.string().trim().min(1, 'Venue is required').max(200),
  category: z.string().trim().min(1, 'Category is required').max(100),
  date_time: isoDateString,
  ticket_price: z.number().min(0, 'Ticket price must be non-negative'),
  seats_available: z.number().int().min(0, 'Seats available must be non-negative'),
});

const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const optionalPriceSchema = z
  .string()
  .transform((val) => Number(val))
  .refine(
    (num) => !Number.isNaN(num) && num >= 0,
    'Price filter must be a non-negative number',
  );

const searchQuerySchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    venue: z.string().trim().min(1).optional(),
    category: z.string().trim().min(1).optional(),
    startDate: isoDateString.optional(),
    endDate: isoDateString.optional(),
    minPrice: optionalPriceSchema.optional(),
    maxPrice: optionalPriceSchema.optional(),
  })
  .refine(
    (q) =>
      q.minPrice === undefined ||
      q.maxPrice === undefined ||
      q.minPrice <= q.maxPrice,
    { message: 'minPrice cannot be greater than maxPrice' },
  )
  .refine(
    (q) =>
      q.startDate === undefined ||
      q.endDate === undefined ||
      Date.parse(q.startDate) <= Date.parse(q.endDate),
    { message: 'startDate cannot be after endDate' },
  );

function parseEventId(rawId: string): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'Invalid event ID');
  }
  return id;
}

export async function createEventHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(
        400,
        parsed.error.issues[0]?.message || 'Invalid event input',
      );
    }
    if (!req.user) {
      throw new HttpError(401, 'Authentication required');
    }

    const event = await createEvent(parsed.data, req.user.userId);
    res.status(201).json({ success: true, data: { event } });
  } catch (err) {
    next(err);
  }
}

export async function listUpcomingEventsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const events = await listUpcomingEvents();
    res.status(200).json({ success: true, data: { events } });
  } catch (err) {
    next(err);
  }
}

export async function searchEventsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = searchQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new HttpError(
        400,
        parsed.error.issues[0]?.message || 'Invalid search query',
      );
    }

    const events = await searchEvents(parsed.data);
    res.status(200).json({ success: true, data: { events } });
  } catch (err) {
    next(err);
  }
}

export async function updateEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = parseEventId(req.params.id);
    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(
        400,
        parsed.error.issues[0]?.message || 'Invalid update input',
      );
    }

    const event = await updateEvent(eventId, parsed.data);
    res.status(200).json({ success: true, data: { event } });
  } catch (err) {
    next(err);
  }
}

export async function deleteEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = parseEventId(req.params.id);
    await deleteEvent(eventId);
    res.status(200).json({ success: true, message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
}
