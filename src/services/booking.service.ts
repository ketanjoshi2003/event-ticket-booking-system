import crypto from 'node:crypto';
import { pool } from '../db/pool.js';
import { withTransaction } from '../db/transaction.js';
import {
  BookingRecord,
  BookTicketsResult,
  UserBookingDetails,
} from '../types/booking.types.js';
import { HttpError } from '../utils/httpError.js';

interface BookingRow extends Omit<BookingRecord, 'total_price'> {
  total_price: string | number;
}

interface UserBookingRow
  extends Omit<UserBookingDetails, 'total_price' | 'ticket_price'> {
  total_price: string | number;
  ticket_price: string | number;
}

interface LockedEventRow {
  id: number;
  date_time: Date;
  ticket_price: string | number;
  seats_available: number;
}

const BOOKING_COLUMNS = `
  id, booking_code, user_id, event_id, tickets,
  total_price, status, booked_at, cancelled_at
`;

function mapBookingRow(row: BookingRow): BookingRecord {
  return {
    ...row,
    total_price: Number(row.total_price),
  };
}

function generateBookingCode(): string {
  return `BKG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function bookTickets(
  userId: number,
  eventId: number,
  tickets: number,
): Promise<BookTicketsResult> {
  return withTransaction(async (client) => {
    const eventResult = await client.query<LockedEventRow>(
      `SELECT id, date_time, ticket_price, seats_available
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      throw new HttpError(404, 'Event not found');
    }

    const event = eventResult.rows[0];
    if (new Date(event.date_time).getTime() <= Date.now()) {
      throw new HttpError(400, 'Cannot book tickets for a past event');
    }

    if (event.seats_available < tickets) {
      throw new HttpError(409, 'Not enough seats available');
    }

    const updatedEvent = await client.query<{ seats_available: number }>(
      `UPDATE events
       SET seats_available = seats_available - $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING seats_available`,
      [tickets, eventId],
    );

    const totalPrice = Number((Number(event.ticket_price) * tickets).toFixed(2));
    const bookingCode = generateBookingCode();

    const bookingResult = await client.query<BookingRow>(
      `INSERT INTO bookings (
         booking_code, user_id, event_id, tickets, total_price, status
       )
       VALUES ($1, $2, $3, $4, $5, 'confirmed')
       RETURNING ${BOOKING_COLUMNS}`,
      [bookingCode, userId, eventId, tickets, totalPrice],
    );

    return {
      booking: mapBookingRow(bookingResult.rows[0]),
      seats_available: updatedEvent.rows[0].seats_available,
    };
  });
}

export async function getUserBookings(
  userId: number,
): Promise<UserBookingDetails[]> {
  const result = await pool.query<UserBookingRow>(
    `SELECT
       b.id, b.booking_code, b.user_id, b.event_id, b.tickets,
       b.total_price, b.status, b.booked_at, b.cancelled_at,
       e.event_code, e.name AS event_name, e.venue, e.category,
       e.date_time, e.ticket_price
     FROM bookings b
     INNER JOIN events e ON e.id = b.event_id
     WHERE b.user_id = $1
     ORDER BY b.booked_at DESC, b.id DESC`,
    [userId],
  );

  return result.rows.map((row) => ({
    ...row,
    total_price: Number(row.total_price),
    ticket_price: Number(row.ticket_price),
  }));
}

export async function cancelBooking(
  userId: number,
  bookingId: number,
): Promise<BookingRecord> {
  return withTransaction(async (client) => {
    const bookingResult = await client.query<BookingRow>(
      `SELECT ${BOOKING_COLUMNS}
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      throw new HttpError(404, 'Booking not found');
    }

    const booking = bookingResult.rows[0];
    if (booking.user_id !== userId) {
      throw new HttpError(
        403,
        'Forbidden: you can only cancel your own bookings',
      );
    }

    if (booking.status === 'cancelled') {
      throw new HttpError(409, 'Booking is already cancelled');
    }

    const eventResult = await client.query<{ date_time: Date }>(
      `SELECT date_time
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [booking.event_id],
    );

    if (
      eventResult.rows.length === 0 ||
      new Date(eventResult.rows[0].date_time).getTime() <= Date.now()
    ) {
      throw new HttpError(
        400,
        'Cannot cancel a booking after the event has started',
      );
    }

    const updatedBooking = await client.query<BookingRow>(
      `UPDATE bookings
       SET status = 'cancelled',
           cancelled_at = NOW()
       WHERE id = $1
       RETURNING ${BOOKING_COLUMNS}`,
      [bookingId],
    );

    await client.query(
      `UPDATE events
       SET seats_available = seats_available + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets, booking.event_id],
    );

    return mapBookingRow(updatedBooking.rows[0]);
  });
}
