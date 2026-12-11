import { Router, Request, Response } from 'express';
import { pool } from '../db/pool.js';

export const healthRouter = Router();

/**
 * Health check endpoint verifying API responsiveness and PostgreSQL connectivity.
 */
healthRouter.get('/', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      success: false,
      status: 'error',
      database: 'disconnected',
    });
  }
});
