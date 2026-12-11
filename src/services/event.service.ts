import crypto from 'node:crypto';
import { pool } from '../db/pool.js';
import {
  CreateEventInput,
  EventRecord,
  EventSearchFilters,
  UpdateEventInput,
} from '../types/event.types.js';
import { HttpError } from '../utils/httpError.js';

interface EventRow extends Omit<EventRecord, 'ticket_price'> {
  ticket_price: string | number;
}

const EVENT_COLUMNS = `
  id, event_code, name, description, venue, category,
  date_time, ticket_price, seats_available, created_by,
  created_at, updated_at
`;

function mapEventRow(row: EventRow): EventRecord {
  return {
    ...row,
    ticket_price: Number(row.ticket_price),
  };
}

function generateEventCode(): string {
  return `EVT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: string }).code === '23505'
  );
}

export async function createEvent(
  input: CreateEventInput,
  createdBy: number,
): Promise<EventRecord> {
  const eventCode = input.event_code?.trim() || generateEventCode();

  try {
    const result = await pool.query<EventRow>(
      `INSERT INTO events (
         event_code, name, description, venue, category,
         date_time, ticket_price, seats_available, created_by
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING ${EVENT_COLUMNS}`,
      [
        eventCode,
        input.name.trim(),
        input.description ?? null,
        input.venue.trim(),
        input.category.trim(),
        input.date_time,
        input.ticket_price,
        input.seats_available,
        createdBy,
      ],
    );

    return mapEventRow(result.rows[0]);
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw new HttpError(409, 'Event code already exists');
    }
    throw err;
  }
}

export async function listUpcomingEvents(): Promise<EventRecord[]> {
  const result = await pool.query<EventRow>(
    `SELECT ${EVENT_COLUMNS}
     FROM events
     WHERE date_time >= NOW()
     ORDER BY date_time ASC`,
  );

  return result.rows.map(mapEventRow);
}

export async function searchEvents(
  filters: EventSearchFilters,
): Promise<EventRecord[]> {
  const conditions: string[] = [];
  const values: unknown[] = [];

  const addCondition = (clause: (paramIndex: number) => string, value: unknown) => {
    values.push(value);
    conditions.push(clause(values.length));
  };

  if (filters.name) {
    addCondition((i) => `name ILIKE $${i}`, `%${filters.name.trim()}%`);
  }
  if (filters.venue) {
    addCondition((i) => `venue ILIKE $${i}`, `%${filters.venue.trim()}%`);
  }
  if (filters.category) {
    addCondition((i) => `category ILIKE $${i}`, `%${filters.category.trim()}%`);
  }
  if (filters.startDate) {
    addCondition((i) => `date_time >= $${i}`, filters.startDate);
  } else {
    conditions.push('date_time >= NOW()');
  }
  if (filters.endDate) {
    addCondition((i) => `date_time <= $${i}`, filters.endDate);
  }
  if (filters.minPrice !== undefined) {
    addCondition((i) => `ticket_price >= $${i}`, filters.minPrice);
  }
  if (filters.maxPrice !== undefined) {
    addCondition((i) => `ticket_price <= $${i}`, filters.maxPrice);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await pool.query<EventRow>(
    `SELECT ${EVENT_COLUMNS}
     FROM events
     ${whereClause}
     ORDER BY date_time ASC`,
    values,
  );

  return result.rows.map(mapEventRow);
}

export async function updateEvent(
  eventId: number,
  input: UpdateEventInput,
): Promise<EventRecord> {
  const assignments: string[] = [];
  const values: unknown[] = [];

  const fields: Array<[keyof UpdateEventInput, unknown]> = [
    ['event_code', input.event_code?.trim()],
    ['name', input.name?.trim()],
    ['description', input.description],
    ['venue', input.venue?.trim()],
    ['category', input.category?.trim()],
    ['date_time', input.date_time],
    ['ticket_price', input.ticket_price],
    ['seats_available', input.seats_available],
  ];

  for (const [column, value] of fields) {
    if (value !== undefined) {
      values.push(value);
      assignments.push(`${column} = $${values.length}`);
    }
  }

  assignments.push('updated_at = NOW()');
  values.push(eventId);

  try {
    const result = await pool.query<EventRow>(
      `UPDATE events
       SET ${assignments.join(', ')}
       WHERE id = $${values.length}
       RETURNING ${EVENT_COLUMNS}`,
      values,
    );

    if (result.rows.length === 0) {
      throw new HttpError(404, 'Event not found');
    }

    return mapEventRow(result.rows[0]);
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw new HttpError(409, 'Event code already exists');
    }
    throw err;
  }
}

export async function deleteEvent(eventId: number): Promise<void> {
  const result = await pool.query(
    'DELETE FROM events WHERE id = $1 RETURNING id',
    [eventId],
  );

  if (result.rowCount === 0) {
    throw new HttpError(404, 'Event not found');
  }
}

export async function addSeatsToEvent(
  eventId: number,
  seats: number,
): Promise<EventRecord> {
  const result = await pool.query<EventRow>(
    `UPDATE events
     SET seats_available = seats_available + $1,
         updated_at = NOW()
     WHERE id = $2
     RETURNING ${EVENT_COLUMNS}`,
    [seats, eventId],
  );

  if (result.rows.length === 0) {
    throw new HttpError(404, 'Event not found');
  }

  return mapEventRow(result.rows[0]);
}
