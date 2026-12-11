import dotenv from 'dotenv';

dotenv.config();

export interface EnvConfig {
  port: number;
  nodeEnv: string;
  databaseUrl: string;
  testDatabaseUrl: string;
  jwtSecret: string;
}

export const env: EnvConfig = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://event_user:postgres@localhost:5432/event_booking_dev',
  testDatabaseUrl:
    process.env.TEST_DATABASE_URL ||
    'postgresql://event_user:postgres@localhost:5432/event_booking_test',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
};
