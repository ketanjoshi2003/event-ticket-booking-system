import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import App from '../App';

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

const mockEvents = [
  {
    id: 1,
    event_code: 'EVT-MUSIC-01',
    name: 'Neon Synth Concert',
    description: 'Live electronic music showcase',
    venue: 'Grand Arena',
    category: 'concert',
    date_time: futureDate,
    ticket_price: 75,
    seats_available: 12,
  },
  {
    id: 2,
    event_code: 'EVT-SOLD-02',
    name: 'Sold Out Tech Summit',
    description: 'Full house conference',
    venue: 'Convention Center',
    category: 'conference',
    date_time: futureDate,
    ticket_price: 150,
    seats_available: 0,
  },
  {
    id: 3,
    event_code: 'EVT-PAST-03',
    name: 'Started Theatre Night',
    description: 'Already begun',
    venue: 'Royal Theatre',
    category: 'theatre',
    date_time: pastDate,
    ticket_price: 45,
    seats_available: 20,
  },
];

const mockBookings = [
  {
    id: 101,
    booking_code: 'BKG-ACTIVE1',
    user_id: 2,
    event_id: 1,
    tickets: 2,
    total_price: 150,
    status: 'confirmed',
    booked_at: new Date().toISOString(),
    cancelled_at: null,
    event_code: 'EVT-MUSIC-01',
    event_name: 'Neon Synth Concert',
    venue: 'Grand Arena',
    category: 'concert',
    date_time: futureDate,
    ticket_price: 75,
  },
  {
    id: 102,
    booking_code: 'BKG-PAST002',
    user_id: 2,
    event_id: 3,
    tickets: 1,
    total_price: 45,
    status: 'confirmed',
    booked_at: pastDate,
    cancelled_at: null,
    event_code: 'EVT-PAST-03',
    event_name: 'Started Theatre Night',
    venue: 'Royal Theatre',
    category: 'theatre',
    date_time: pastDate,
    ticket_price: 45,
  },
  {
    id: 103,
    booking_code: 'BKG-CANC003',
    user_id: 2,
    event_id: 1,
    tickets: 1,
    total_price: 75,
    status: 'cancelled',
    booked_at: new Date().toISOString(),
    cancelled_at: new Date().toISOString(),
    event_code: 'EVT-MUSIC-01',
    event_name: 'Neon Synth Concert',
    venue: 'Grand Arena',
    category: 'concert',
    date_time: futureDate,
    ticket_price: 75,
  },
];

function createFetchMock(role: 'user' | 'admin' = 'user') {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    const method = init?.method || 'GET';

    if (url.endsWith('/api/auth/login') && method === 'POST') {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            user: { id: 2, name: 'Ketan', email: 'ketan@example.com', role },
            token: 'mock-jwt-token',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/auth/register') && method === 'POST') {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            user: { id: 3, name: 'New User', email: 'new@example.com', role: 'user' },
            token: 'mock-register-token',
          },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/events') && method === 'GET') {
      return new Response(
        JSON.stringify({ success: true, data: { events: mockEvents } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.includes('/api/events/search') && method === 'GET') {
      return new Response(
        JSON.stringify({ success: true, data: { events: [mockEvents[0]] } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/events/1/book') && method === 'POST') {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            booking: { ...mockBookings[0], tickets: 3, total_price: 225 },
            seats_available: 9,
          },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/bookings/me') && method === 'GET') {
      return new Response(
        JSON.stringify({ success: true, data: { bookings: mockBookings } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/bookings/101/cancel') && method === 'POST') {
      return new Response(
        JSON.stringify({
          success: true,
          data: { booking: { ...mockBookings[0], status: 'cancelled' } },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/events') && method === 'POST') {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            event: {
              id: 4,
              event_code: 'EVT-NEW-04',
              name: 'Championship Finals',
              venue: 'National Stadium',
              category: 'sports',
              date_time: futureDate,
              ticket_price: 95,
              seats_available: 200,
            },
          },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/events/1/add-seats') && method === 'POST') {
      return new Response(
        JSON.stringify({
          success: true,
          data: { event: { ...mockEvents[0], seats_available: 62 } },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    return new Response(JSON.stringify({ success: false, message: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

describe('Event Ticket Booking Frontend', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('supports user registration and login forms', async () => {
    const fetchMock = createFetchMock('user');
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(<App />);

    // Switch to Register tab and submit registration
    await user.click(screen.getByRole('button', { name: /create account|register/i }));
    await user.type(screen.getByLabelText(/full name/i), 'New User');
    await user.type(screen.getByLabelText(/email/i), 'new@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign up|register/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/auth/register',
        expect.objectContaining({ method: 'POST' }),
      );
    });
    expect(await screen.findByText('Neon Synth Concert')).toBeInTheDocument();
  });

  it('displays upcoming events, supports search/filter, and disables Book on sold-out or started events', async () => {
    const fetchMock = createFetchMock('user');
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(<App />);

    await user.type(screen.getByLabelText(/email/i), 'ketan@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in|login/i }));

    expect(await screen.findByText('Neon Synth Concert')).toBeInTheDocument();
    expect(screen.getByText('Sold Out Tech Summit')).toBeInTheDocument();
    expect(screen.getByText('Started Theatre Night')).toBeInTheDocument();

    const availableCard = screen.getByTestId('event-card-1');
    const soldOutCard = screen.getByTestId('event-card-2');
    const pastCard = screen.getByTestId('event-card-3');

    expect(within(availableCard).getByRole('button', { name: /book/i })).toBeEnabled();
    expect(within(soldOutCard).getByRole('button', { name: /sold out|book/i })).toBeDisabled();
    expect(within(pastCard).getByRole('button', { name: /started|book/i })).toBeDisabled();

    // Search & filter
    await user.type(screen.getByPlaceholderText(/search by event name/i), 'Neon');
    await user.click(screen.getByRole('button', { name: /apply filters|search/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/api/events/search?'),
        expect.any(Object),
      );
    });
  });

  it('allows booking tickets from an event and cancelling eligible bookings on My Bookings', async () => {
    const fetchMock = createFetchMock('user');
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(<App />);

    await user.type(screen.getByLabelText(/email/i), 'ketan@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in|login/i }));

    const availableCard = await screen.findByTestId('event-card-1');
    await user.click(within(availableCard).getByRole('button', { name: /book/i }));

    const ticketInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(ticketInput);
    await user.type(ticketInput, '3');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/events/1/book',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ tickets: 3 }),
        }),
      );
    });

    // Navigate to My Bookings
    await user.click(screen.getByRole('button', { name: /my bookings/i }));
    expect(await screen.findByText('BKG-ACTIVE1')).toBeInTheDocument();

    const activeBookingRow = screen.getByTestId('booking-card-101');
    const pastBookingRow = screen.getByTestId('booking-card-102');
    const cancelledBookingRow = screen.getByTestId('booking-card-103');

    const cancelBtn = within(activeBookingRow).getByRole('button', { name: /cancel/i });
    expect(cancelBtn).toBeEnabled();
    expect(within(pastBookingRow).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
    expect(within(cancelledBookingRow).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();

    await user.click(cancelBtn);
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/bookings/101/cancel',
        expect.objectContaining({ method: 'POST' }),
      );
    });
  });

  it('shows Admin event management and add-seats controls only for admin users', async () => {
    const fetchMock = createFetchMock('admin');
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(<App />);

    await user.type(screen.getByLabelText(/email/i), 'admin@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in|login/i }));

    expect(await screen.findByRole('button', { name: /\+ create event/i })).toBeInTheDocument();

    const eventCard = await screen.findByTestId('event-card-1');
    expect(within(eventCard).getByRole('button', { name: /edit/i })).toBeInTheDocument();
    expect(within(eventCard).getByRole('button', { name: /delete/i })).toBeInTheDocument();
    expect(within(eventCard).getByRole('button', { name: /add seats/i })).toBeInTheDocument();
  });

  it('displays API error alerts on failed login and failed booking', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method || 'GET';

      if (url.endsWith('/api/auth/login') && method === 'POST') {
        const body = JSON.parse(String(init?.body || '{}')) as { password?: string };
        if (body.password === 'wrongpass') {
          return new Response(
            JSON.stringify({ success: false, message: 'Invalid email or password' }),
            { status: 401, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              user: { id: 2, name: 'Ketan', email: 'ketan@example.com', role: 'user' },
              token: 'mock-jwt-token',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.endsWith('/api/events') && method === 'GET') {
        return new Response(
          JSON.stringify({ success: true, data: { events: mockEvents } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.endsWith('/api/events/1/book') && method === 'POST') {
        return new Response(
          JSON.stringify({ success: false, message: 'Not enough seats available' }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response(JSON.stringify({ success: false, message: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/email/i), 'ketan@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid email or password',
    );

    await user.clear(screen.getByLabelText(/password/i));
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    const card = await screen.findByTestId('event-card-1');
    await user.click(within(card).getByRole('button', { name: /book/i }));
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Not enough seats available',
    );
  });

  it('sends endDate as end-of-day timestamp when filtering by date range', async () => {
    const fetchMock = createFetchMock('user');
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText(/email/i), 'ketan@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await screen.findByText('Neon Synth Concert');
    await user.click(screen.getByRole('button', { name: /date & price filters/i }));

    const endDateInput = screen.getByLabelText(/to date/i);
    await user.type(endDateInput, '2026-12-20');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    const expectedEndIso = new Date('2026-12-20T23:59:59.999').toISOString();
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining(`endDate=${encodeURIComponent(expectedEndIso)}`),
        expect.any(Object),
      );
    });
  });
});
