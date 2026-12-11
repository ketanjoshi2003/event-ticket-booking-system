import request from 'supertest';
import { app } from '../src/app.js';
import { pool, closePool } from '../src/db/pool.js';

function futureIsoDate(daysFromNow: number): string {
  const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  return date.toISOString();
}

function pastIsoDate(daysAgo: number): string {
  const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return date.toISOString();
}

async function createUserAndToken(
  role: 'user' | 'admin',
  email: string,
): Promise<string> {
  const password = 'Password123!';
  await request(app).post('/api/auth/register').send({
    name: role === 'admin' ? 'Admin User' : 'Booking User',
    email,
    password,
  });

  if (role === 'admin') {
    await pool.query("UPDATE users SET role = 'admin' WHERE email = $1", [
      email.toLowerCase(),
    ]);
  }

  const loginRes = await request(app).post('/api/auth/login').send({
    email,
    password,
  });
  return loginRes.body.data.token as string;
}

describe('Bookings API (/api/events/:id/book, /add-seats & /api/bookings)', () => {
  let adminToken: string;
  let userToken: string;
  let otherUserToken: string;
  let eventId: number;

  beforeAll(async () => {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'user',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        event_code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(200) NOT NULL,
        description TEXT,
        venue VARCHAR(200) NOT NULL,
        category VARCHAR(100) NOT NULL,
        date_time TIMESTAMPTZ NOT NULL,
        ticket_price NUMERIC(10, 2) NOT NULL CHECK (ticket_price >= 0),
        seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        booking_code VARCHAR(50) NOT NULL UNIQUE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        tickets INTEGER NOT NULL CHECK (tickets > 0),
        total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
        status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
        booked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        cancelled_at TIMESTAMPTZ
      );
    `);
  });

  beforeEach(async () => {
    await pool.query(
      'TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE',
    );
    adminToken = await createUserAndToken('admin', 'admin@example.com');
    userToken = await createUserAndToken('user', 'user1@example.com');
    otherUserToken = await createUserAndToken('user', 'user2@example.com');

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        event_code: 'EVT-CONCERT-1',
        name: 'Summer Rock Concert',
        venue: 'City Stadium',
        category: 'concert',
        date_time: futureIsoDate(10),
        ticket_price: 50,
        seats_available: 10,
      });

    eventId = eventRes.body.data.event.id as number;
  });

  afterAll(async () => {
    await closePool();
  });

  describe('Authentication & Authorization', () => {
    it('returns 401 Unauthorized when booking endpoints are accessed without a token', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${eventId}/book`)
        .send({ tickets: 2 });
      const addSeatsRes = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .send({ seats: 10 });
      const myBookingsRes = await request(app).get('/api/bookings/me');
      const cancelRes = await request(app).post('/api/bookings/1/cancel');

      expect(bookRes.status).toBe(401);
      expect(addSeatsRes.status).toBe(401);
      expect(myBookingsRes.status).toBe(401);
      expect(cancelRes.status).toBe(401);
    });

    it('returns 403 Forbidden when a non-admin user calls POST /api/events/:id/add-seats', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 20 });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, decreases seats_available, and returns 201 Created', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.booking).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          booking_code: expect.any(String),
          event_id: eventId,
          tickets: 3,
          total_price: 150,
          status: 'confirmed',
        }),
      );
      expect(res.body.data.seats_available).toBe(7);

      const dbEvent = await pool.query(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(dbEvent.rows[0].seats_available).toBe(7);
    });

    it('returns 409 Conflict when requested tickets exceed seats_available', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 15 });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);

      const dbEvent = await pool.query(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(dbEvent.rows[0].seats_available).toBe(10);
    });

    it('prevents overbooking under concurrent booking requests', async () => {
      await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats_available: 5 });

      const [res1, res2] = await Promise.all([
        request(app)
          .post(`/api/events/${eventId}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: 3 }),
        request(app)
          .post(`/api/events/${eventId}/book`)
          .set('Authorization', `Bearer ${otherUserToken}`)
          .send({ tickets: 3 }),
      ]);

      const statuses = [res1.status, res2.status].sort();
      expect(statuses).toEqual([201, 409]);

      const dbEvent = await pool.query(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(dbEvent.rows[0].seats_available).toBe(2);
    });

    it('returns 400 Bad Request for invalid ticket count or past event', async () => {
      const invalidRes = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 0 });
      expect(invalidRes.status).toBe(400);

      const pastInsert = await pool.query<{ id: number }>(
        `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [
          'EVT-PAST-BOOK',
          'Expired Event',
          'Old Hall',
          'theatre',
          pastIsoDate(2),
          40,
          20,
        ],
      );

      const pastRes = await request(app)
        .post(`/api/events/${pastInsert.rows[0].id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });
      expect(pastRes.status).toBe(400);
    });

    it('returns 404 Not Found for a non-existent event', async () => {
      const res = await request(app)
        .post('/api/events/9999/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(404);
    });

    it('returns 400 Bad Request for non-integer ticket count and leaves seats_available unchanged', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1.5 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);

      const dbEvent = await pool.query(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(dbEvent.rows[0].seats_available).toBe(10);
    });
  });

  describe('POST /api/events/:id/add-seats (Admin only)', () => {
    it('adds seats to an event and returns updated event', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.event.seats_available).toBe(60);
    });

    it('returns 400 Bad Request when seats is not a positive integer', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: -5 });

      expect(res.status).toBe(400);
    });

    it('returns 404 Not Found when adding seats to a non-existent event', async () => {
      const res = await request(app)
        .post('/api/events/9999/add-seats')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 });

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/bookings/me', () => {
    it("returns only the logged-in user's bookings with event details", async () => {
      await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ tickets: 4 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.bookings).toHaveLength(1);
      expect(res.body.data.bookings[0]).toEqual(
        expect.objectContaining({
          tickets: 2,
          total_price: 100,
          status: 'confirmed',
          event_code: 'EVT-CONCERT-1',
          event_name: 'Summer Rock Concert',
          venue: 'City Stadium',
        }),
      );
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels a booking owned by the user and restores seats_available', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });

      const bookingId = bookRes.body.data.booking.id as number;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.success).toBe(true);
      expect(cancelRes.body.data.booking.status).toBe('cancelled');

      const dbEvent = await pool.query(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(dbEvent.rows[0].seats_available).toBe(10);
    });

    it('returns 403 Forbidden when another user attempts to cancel someone else’s booking', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      const bookingId = bookRes.body.data.booking.id as number;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);

      expect(cancelRes.status).toBe(403);
      expect(cancelRes.body.success).toBe(false);

      const dbEvent = await pool.query(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(dbEvent.rows[0].seats_available).toBe(8);
    });

    it('returns 409 Conflict when cancelling an already cancelled booking', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      const bookingId = bookRes.body.data.booking.id as number;

      await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(secondCancel.status).toBe(409);
      expect(secondCancel.body.success).toBe(false);
    });

    it('returns 404 Not Found for a non-existent booking', async () => {
      const res = await request(app)
        .post('/api/bookings/9999/cancel')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(404);
    });

    it('returns 400 Bad Request when cancelling a booking after the event has started', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      const bookingId = bookRes.body.data.booking.id as number;

      // Move event start time into the past
      await pool.query('UPDATE events SET date_time = $1 WHERE id = $2', [
        pastIsoDate(1),
        eventId,
      ]);

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(400);
      expect(cancelRes.body.success).toBe(false);

      const dbBooking = await pool.query(
        'SELECT status FROM bookings WHERE id = $1',
        [bookingId],
      );
      expect(dbBooking.rows[0].status).toBe('confirmed');

      const dbEvent = await pool.query(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(dbEvent.rows[0].seats_available).toBe(8);
    });
  });
});
