import { Router } from 'express';
import {
  registerHandler,
  loginHandler,
  meHandler,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

export const authRouter = Router();

authRouter.post('/register', registerHandler);
authRouter.post('/login', loginHandler);
authRouter.get('/me', authenticate, meHandler);
