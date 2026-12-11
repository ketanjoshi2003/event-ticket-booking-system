import { Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  bookTickets,
  cancelBooking,
  getUserBookings,
} from '../services/booking.service.js';
import { addSeatsToEvent } from '../services/event.service.js';
import { AuthenticatedRequest } from '../types/auth.types.js';
import { HttpError } from '../utils/httpError.js';
import { parsePositiveId } from '../utils/params.js';

const bookTicketsSchema = z.object({
  tickets: z
    .number()
    .int('Tickets must be a whole number')
    .min(1, 'At least 1 ticket must be booked'),
});

const addSeatsSchema = z.object({
  seats: z
    .number()
    .int('Seats must be a whole number')
    .min(1, 'At least 1 seat must be added'),
});

export async function bookTicketsHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required');
    }

    const eventId = parsePositiveId(req.params.id, 'event ID');
    const parsed = bookTicketsSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(
        400,
        parsed.error.issues[0]?.message || 'Invalid booking input',
      );
    }

    const result = await bookTickets(
      req.user.userId,
      eventId,
      parsed.data.tickets,
    );
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function addSeatsHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = parsePositiveId(req.params.id, 'event ID');
    const parsed = addSeatsSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(
        400,
        parsed.error.issues[0]?.message || 'Invalid seats input',
      );
    }

    const event = await addSeatsToEvent(eventId, parsed.data.seats);
    res.status(200).json({ success: true, data: { event } });
  } catch (err) {
    next(err);
  }
}

export async function getMyBookingsHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required');
    }

    const bookings = await getUserBookings(req.user.userId);
    res.status(200).json({ success: true, data: { bookings } });
  } catch (err) {
    next(err);
  }
}

export async function cancelBookingHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required');
    }

    const bookingId = parsePositiveId(req.params.id, 'booking ID');
    const booking = await cancelBooking(req.user.userId, bookingId);
    res.status(200).json({ success: true, data: { booking } });
  } catch (err) {
    next(err);
  }
}
