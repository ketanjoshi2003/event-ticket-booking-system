import bcrypt from 'bcryptjs';
import { pool, closePool } from './pool.js';
import { runMigrations } from './migrate.js';

function daysFromNowIso(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export async function seedDatabase(): Promise<void> {
  await runMigrations();

  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const userPasswordHash = await bcrypt.hash('User123!', 10);

  const adminResult = await pool.query<{ id: number }>(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE
       SET role = 'admin'
     RETURNING id`,
    ['Admin User', 'admin@eventpulse.dev', adminPasswordHash],
  );

  await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'user')
     ON CONFLICT (email) DO NOTHING`,
    ['Demo User', 'user@eventpulse.dev', userPasswordHash],
  );

  const adminId = adminResult.rows[0].id;

  const sampleEvents = [
    {
      event_code: 'EVT-CON-101',
      name: 'Midnight Symphony Orchestra',
      description: 'An intimate evening of modern classical compositions.',
      venue: 'Symphony Hall, Downtown',
      category: 'concert',
      date_time: daysFromNowIso(5),
      ticket_price: 85,
      seats_available: 42,
    },
    {
      event_code: 'EVT-CNF-102',
      name: 'TypeScript & Distributed Systems Summit',
      description: 'Full-day engineering talks on resilient backend architectures.',
      venue: 'Tech Convention Center',
      category: 'conference',
      date_time: daysFromNowIso(9),
      ticket_price: 140,
      seats_available: 120,
    },
    {
      event_code: 'EVT-SPT-103',
      name: 'Metropolitan Championship Finals',
      description: 'Season-deciding finals under the stadium floodlights.',
      venue: 'National Arena',
      category: 'sports',
      date_time: daysFromNowIso(14),
      ticket_price: 65,
      seats_available: 8,
    },
    {
      event_code: 'EVT-THT-104',
      name: 'The Glass Horizon',
      description: 'Award-winning contemporary drama in three acts.',
      venue: 'Royal Playhouse Theatre',
      category: 'theatre',
      date_time: daysFromNowIso(18),
      ticket_price: 55,
      seats_available: 0,
    },
    {
      event_code: 'EVT-CON-105',
      name: 'Acoustic Sessions Live',
      description: 'Stripped-back performances by independent folk artists.',
      venue: 'Harbor Pavilion',
      category: 'concert',
      date_time: daysFromNowIso(24),
      ticket_price: 45,
      seats_available: 75,
    },
  ];

  for (const ev of sampleEvents) {
    await pool.query(
      `INSERT INTO events (
         event_code, name, description, venue, category,
         date_time, ticket_price, seats_available, created_by
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (event_code) DO NOTHING`,
      [
        ev.event_code,
        ev.name,
        ev.description,
        ev.venue,
        ev.category,
        ev.date_time,
        ev.ticket_price,
        ev.seats_available,
        adminId,
      ],
    );
  }
}

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      console.log('Seed completed successfully');
      console.log('Admin login: admin@eventpulse.dev / Admin123!');
      console.log('User login:  user@eventpulse.dev / User123!');
      await closePool();
    })
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await closePool();
      process.exit(1);
    });
}
