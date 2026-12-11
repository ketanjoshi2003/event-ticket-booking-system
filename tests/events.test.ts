import request from 'supertest';
import { app } from '../src/app.js';
import { pool, closePool } from '../src/db/pool.js';

interface EventPayload {
  event_code?: string;
  name: string;
  description?: string;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
  seats_available: number;
}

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
    name: role === 'admin' ? 'Admin User' : 'Regular User',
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

describe('Events API (/api/events)', () => {
  let adminToken: string;
  let userToken: string;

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
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE TABLE events, users RESTART IDENTITY CASCADE');
    adminToken = await createUserAndToken('admin', 'admin@example.com');
    userToken = await createUserAndToken('user', 'user@example.com');
  });

  afterAll(async () => {
    await closePool();
  });

  describe('Authentication & Authorization', () => {
    it('returns 401 Unauthorized when accessing event endpoints without a token', async () => {
      const listRes = await request(app).get('/api/events');
      const searchRes = await request(app).get('/api/events/search');
      const createRes = await request(app).post('/api/events').send({});
      const updateRes = await request(app).put('/api/events/1').send({});
      const deleteRes = await request(app).delete('/api/events/1');

      expect(listRes.status).toBe(401);
      expect(searchRes.status).toBe(401);
      expect(createRes.status).toBe(401);
      expect(updateRes.status).toBe(401);
      expect(deleteRes.status).toBe(401);
    });

    it('returns 403 Forbidden when a non-admin user attempts POST, PUT, or DELETE', async () => {
      const createRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'User Attempt Event',
          venue: 'City Hall',
          category: 'Music',
          date_time: futureIsoDate(5),
          ticket_price: 50,
          seats_available: 100,
        });

      const updateRes = await request(app)
        .put('/api/events/1')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Updated Name' });

      const deleteRes = await request(app)
        .delete('/api/events/1')
        .set('Authorization', `Bearer ${userToken}`);

      expect(createRes.status).toBe(403);
      expect(updateRes.status).toBe(403);
      expect(deleteRes.status).toBe(403);
    });
  });

  describe('POST /api/events (Admin only)', () => {
    it('creates a new event and returns 201 Created', async () => {
      const payload: EventPayload = {
        event_code: 'EVT-ROCK-001',
        name: 'Rock Night Live',
        description: 'An electrifying evening of rock music.',
        venue: 'Madison Square Arena',
        category: 'Music',
        date_time: futureIsoDate(10),
        ticket_price: 75,
        seats_available: 250,
      };

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          event_code: 'EVT-ROCK-001',
          name: 'Rock Night Live',
          venue: 'Madison Square Arena',
          category: 'Music',
          ticket_price: 75,
          seats_available: 250,
        }),
      );
    });

    it('returns 400 Bad Request on invalid payload', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: '',
          venue: 'Arena',
          category: 'Music',
          date_time: 'not-a-date',
          ticket_price: -10,
          seats_available: -5,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('returns 409 Conflict when event_code already exists', async () => {
      const payload: EventPayload = {
        event_code: 'EVT-DUP-001',
        name: 'Tech Summit',
        venue: 'Convention Center',
        category: 'Conference',
        date_time: futureIsoDate(7),
        ticket_price: 120,
        seats_available: 300,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, name: 'Another Tech Summit' });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.success).toBe(false);
    });
  });

  describe('GET /api/events (Upcoming events)', () => {
    it('returns only upcoming events ordered chronologically for authenticated users', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-LATER',
          name: 'Future Jazz Festival',
          venue: 'Blue Note Hall',
          category: 'Music',
          date_time: futureIsoDate(15),
          ticket_price: 90,
          seats_available: 150,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-SOON',
          name: 'AI Developers Meetup',
          venue: 'Tech Hub',
          category: 'Conference',
          date_time: futureIsoDate(3),
          ticket_price: 25,
          seats_available: 80,
        });

      // Insert a past event directly to verify GET /api/events filters out past events
      await pool.query(
        `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          'EVT-PAST',
          'Past Comedy Show',
          'Laugh Club',
          'Comedy',
          pastIsoDate(5),
          30,
          50,
        ],
      );

      const response = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.events).toHaveLength(2);
      expect(response.body.data.events[0].event_code).toBe('EVT-SOON');
      expect(response.body.data.events[1].event_code).toBe('EVT-LATER');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const seedEvents: EventPayload[] = [
        {
          event_code: 'EVT-S1',
          name: 'Symphony Orchestra Gala',
          venue: 'Grand Opera House',
          category: 'Music',
          date_time: futureIsoDate(5),
          ticket_price: 150,
          seats_available: 200,
        },
        {
          event_code: 'EVT-S2',
          name: 'Indie Rock Showcase',
          venue: 'Downtown Arena',
          category: 'Music',
          date_time: futureIsoDate(12),
          ticket_price: 45,
          seats_available: 120,
        },
        {
          event_code: 'EVT-S3',
          name: 'Cloud Architecture Conf',
          venue: 'Downtown Convention Center',
          category: 'Tech',
          date_time: futureIsoDate(20),
          ticket_price: 200,
          seats_available: 400,
        },
      ];

      for (const evt of seedEvents) {
        await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(evt);
      }
    });

    it('filters events by name, venue, and category', async () => {
      const byName = await request(app)
        .get('/api/events/search?name=rock')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body.data.events).toHaveLength(1);
      expect(byName.body.data.events[0].event_code).toBe('EVT-S2');

      const byVenue = await request(app)
        .get('/api/events/search?venue=downtown')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.status).toBe(200);
      expect(byVenue.body.data.events).toHaveLength(2);

      const byCategory = await request(app)
        .get('/api/events/search?category=Tech')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body.data.events).toHaveLength(1);
      expect(byCategory.body.data.events[0].event_code).toBe('EVT-S3');
    });

    it('filters events by price range and date range', async () => {
      const byPrice = await request(app)
        .get('/api/events/search?minPrice=40&maxPrice=160')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.status).toBe(200);
      expect(byPrice.body.data.events).toHaveLength(2);

      const startDate = futureIsoDate(10);
      const endDate = futureIsoDate(25);
      const byDate = await request(app)
        .get(
          `/api/events/search?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`,
        )
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDate.status).toBe(200);
      expect(byDate.body.data.events).toHaveLength(2);
    });

    it('returns 400 Bad Request for invalid price range query', async () => {
      const response = await request(app)
        .get('/api/events/search?minPrice=200&maxPrice=50')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('excludes past events by default when no startDate filter is provided', async () => {
      await pool.query(
        `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          'EVT-PAST-SEARCH',
          'Past Rock Reunion',
          'Old Arena',
          'Music',
          pastIsoDate(3),
          45,
          100,
        ],
      );

      const res = await request(app)
        .get('/api/events/search?name=rock')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.events).toHaveLength(1);
      expect(res.body.data.events[0].event_code).toBe('EVT-S2');
    });
  });

  describe('PUT /api/events/:id (Admin only)', () => {
    it('updates an existing event and returns 200 OK', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-UPD-1',
          name: 'Original Event',
          venue: 'Old Venue',
          category: 'Sports',
          date_time: futureIsoDate(8),
          ticket_price: 60,
          seats_available: 100,
        });

      const eventId = created.body.data.event.id as number;

      const updateRes = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Championship',
          venue: 'National Stadium',
          ticket_price: 85,
          seats_available: 150,
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.success).toBe(true);
      expect(updateRes.body.data.event).toEqual(
        expect.objectContaining({
          id: eventId,
          name: 'Updated Championship',
          venue: 'National Stadium',
          ticket_price: 85,
          seats_available: 150,
        }),
      );
    });

    it('returns 404 Not Found when updating a non-existent event', async () => {
      const response = await request(app)
        .put('/api/events/9999')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Does Not Exist' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('returns 409 Conflict when updating an event to an existing event_code', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-EXISTING',
          name: 'First Event',
          venue: 'Hall A',
          category: 'conference',
          date_time: futureIsoDate(5),
          ticket_price: 50,
          seats_available: 100,
        });

      const second = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-SECOND',
          name: 'Second Event',
          venue: 'Hall B',
          category: 'conference',
          date_time: futureIsoDate(6),
          ticket_price: 60,
          seats_available: 100,
        });

      const secondId = second.body.data.event.id as number;

      const response = await request(app)
        .put(`/api/events/${secondId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ event_code: 'EVT-EXISTING' });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/events/:id (Admin only)', () => {
    it('deletes an existing event and returns 200 OK', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-DEL-1',
          name: 'Temporary Event',
          venue: 'Small Hall',
          category: 'Theater',
          date_time: futureIsoDate(4),
          ticket_price: 40,
          seats_available: 50,
        });

      const eventId = created.body.data.event.id as number;

      const deleteRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.success).toBe(true);

      const listRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      expect(listRes.body.data.events).toHaveLength(0);
    });

    it('returns 404 Not Found when deleting a non-existent event', async () => {
      const response = await request(app)
        .delete('/api/events/9999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
