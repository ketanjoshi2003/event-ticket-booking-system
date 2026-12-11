import request from 'supertest';
import { app } from '../src/app.js';
import { pool, closePool } from '../src/db/pool.js';

describe('Auth API (/api/auth)', () => {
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
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE TABLE users RESTART IDENTITY CASCADE');
  });

  afterAll(async () => {
    await closePool();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user, hashes password, and returns 201 with user and JWT token', async () => {
      const payload = {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          name: 'Alice Johnson',
          email: 'alice@example.com',
          role: 'user',
        }),
      );
      expect(response.body.data.user.password).toBeUndefined();
      expect(response.body.data.user.password_hash).toBeUndefined();
      expect(typeof response.body.data.token).toBe('string');
      expect(response.body.data.token.length).toBeGreaterThan(20);

      const dbResult = await pool.query(
        'SELECT email, password_hash, role FROM users WHERE email = $1',
        ['alice@example.com'],
      );
      expect(dbResult.rows).toHaveLength(1);
      expect(dbResult.rows[0].password_hash).not.toBe(payload.password);
      expect(dbResult.rows[0].role).toBe('user');
    });

    it('returns 409 Conflict when email is already registered (case-insensitive)', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      const response = await request(app).post('/api/auth/register').send({
        name: 'Alice Duplicate',
        email: 'ALICE@example.com',
        password: 'Password123!',
      });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });

    it('returns 400 Bad Request when required fields are missing or invalid', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'not-an-email',
        password: '123',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'SecretPassword1!',
      });
    });

    it('returns 200 OK with user and JWT token for valid credentials', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'SecretPassword1!',
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toEqual(
        expect.objectContaining({
          name: 'Bob Smith',
          email: 'bob@example.com',
          role: 'user',
        }),
      );
      expect(response.body.data.user.password_hash).toBeUndefined();
      expect(typeof response.body.data.token).toBe('string');
      expect(response.body.data.token.length).toBeGreaterThan(20);
    });

    it('returns 401 Unauthorized for wrong password', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'WrongPassword!',
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('returns 401 Unauthorized for non-existent email', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'SecretPassword1!',
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('returns 400 Bad Request when email or password is missing', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns 200 OK with authenticated user profile when valid Bearer token is provided', async () => {
      const registerRes = await request(app).post('/api/auth/register').send({
        name: 'Carol Danvers',
        email: 'carol@example.com',
        password: 'StrongPassword1!',
      });
      const token = registerRes.body.data?.token as string;

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toEqual(
        expect.objectContaining({
          name: 'Carol Danvers',
          email: 'carol@example.com',
          role: 'user',
        }),
      );
      expect(response.body.data.user.password_hash).toBeUndefined();
    });

    it('returns 401 Unauthorized when Authorization header is missing or invalid', async () => {
      const missingRes = await request(app).get('/api/auth/me');
      expect(missingRes.status).toBe(401);

      const invalidRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(invalidRes.status).toBe(401);
    });
  });
});
