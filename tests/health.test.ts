import request from 'supertest';
import { app } from '../src/app.js';
import { pool, closePool } from '../src/db/pool.js';

describe('GET /api/health', () => {
  afterAll(async () => {
    await closePool();
  });

  it('returns 200 OK with database connected status when DB is reachable', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual(
      expect.objectContaining({
        success: true,
        status: 'ok',
        database: 'connected',
      }),
    );
    expect(typeof response.body.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(response.body.timestamp))).toBe(false);
  });

  it('returns 503 Service Unavailable when database query fails', async () => {
    const querySpy = jest
      .spyOn(pool, 'query')
      .mockImplementationOnce(() => Promise.reject(new Error('Connection refused')));

    const response = await request(app).get('/api/health');

    expect(querySpy).toHaveBeenCalled();
    expect(response.status).toBe(503);
    expect(response.body).toEqual(
      expect.objectContaining({
        success: false,
        status: 'error',
        database: 'disconnected',
      }),
    );
  });
});
