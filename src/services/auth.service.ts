import bcrypt from 'bcryptjs';
import { pool } from '../db/pool.js';
import { PublicUser } from '../types/auth.types.js';
import { HttpError } from '../utils/httpError.js';
import { signAuthToken } from '../utils/jwt.js';

const SALT_ROUNDS = 10;

interface UserRow extends PublicUser {
  password_hash: string;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    created_at: row.created_at,
  };
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
): Promise<AuthResult> {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await pool.query<{ id: number }>(
    'SELECT id FROM users WHERE email = $1',
    [normalizedEmail],
  );
  if (existing.rows.length > 0) {
    throw new HttpError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const result = await pool.query<PublicUser>(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'user')
       RETURNING id, name, email, role, created_at`,
      [name.trim(), normalizedEmail, passwordHash],
    );

    const user = result.rows[0];
    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return { user, token };
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === '23505'
    ) {
      throw new HttpError(409, 'Email is already registered');
    }
    throw err;
  }
}

export async function loginUser(
  email: string,
  password: string,
): Promise<AuthResult> {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query<UserRow>(
    `SELECT id, name, email, password_hash, role, created_at
     FROM users
     WHERE email = $1`,
    [normalizedEmail],
  );

  if (result.rows.length === 0) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const userRow = result.rows[0];
  const isPasswordValid = await bcrypt.compare(password, userRow.password_hash);
  if (!isPasswordValid) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const user = toPublicUser(userRow);
  const token = signAuthToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return { user, token };
}

export async function getUserById(userId: number): Promise<PublicUser> {
  const result = await pool.query<PublicUser>(
    `SELECT id, name, email, role, created_at
     FROM users
     WHERE id = $1`,
    [userId],
  );

  if (result.rows.length === 0) {
    throw new HttpError(401, 'User not found');
  }

  return result.rows[0];
}
