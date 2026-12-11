import type { BookingItem, EventFilters, EventItem, User } from '../types/api';

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.success) {
    throw new Error(payload.message || 'Request failed');
  }

  return payload.data as T;
}

export function loginRequest(email: string, password: string) {
  return apiRequest<{ user: User; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function registerRequest(name: string, email: string, password: string) {
  return apiRequest<{ user: User; token: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export function fetchEventsRequest(token: string) {
  return apiRequest<{ events: EventItem[] }>(
    '/api/events',
    { method: 'GET' },
    token,
  );
}

export function searchEventsRequest(token: string, filters: EventFilters) {
  const params = new URLSearchParams();
  if (filters.name.trim()) params.set('name', filters.name.trim());
  if (filters.venue.trim()) params.set('venue', filters.venue.trim());
  if (filters.category.trim()) params.set('category', filters.category.trim());
  if (filters.startDate) {
    params.set('startDate', new Date(`${filters.startDate}T00:00:00`).toISOString());
  }
  if (filters.endDate) {
    params.set('endDate', new Date(`${filters.endDate}T23:59:59.999`).toISOString());
  }
  if (filters.minPrice !== '') params.set('minPrice', filters.minPrice);
  if (filters.maxPrice !== '') params.set('maxPrice', filters.maxPrice);

  return apiRequest<{ events: EventItem[] }>(
    `/api/events/search?${params.toString()}`,
    { method: 'GET' },
    token,
  );
}

export function bookTicketsRequest(
  token: string,
  eventId: number,
  tickets: number,
) {
  return apiRequest<{ booking: BookingItem; seats_available: number }>(
    `/api/events/${eventId}/book`,
    { method: 'POST', body: JSON.stringify({ tickets }) },
    token,
  );
}

export function fetchMyBookingsRequest(token: string) {
  return apiRequest<{ bookings: BookingItem[] }>(
    '/api/bookings/me',
    { method: 'GET' },
    token,
  );
}

export function cancelBookingRequest(token: string, bookingId: number) {
  return apiRequest<{ booking: BookingItem }>(
    `/api/bookings/${bookingId}/cancel`,
    { method: 'POST' },
    token,
  );
}

export interface EventMutationPayload {
  event_code?: string;
  name: string;
  description?: string | null;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
  seats_available: number;
}

export function createEventRequest(token: string, payload: EventMutationPayload) {
  return apiRequest<{ event: EventItem }>(
    '/api/events',
    { method: 'POST', body: JSON.stringify(payload) },
    token,
  );
}

export function updateEventRequest(
  token: string,
  eventId: number,
  payload: Partial<EventMutationPayload>,
) {
  return apiRequest<{ event: EventItem }>(
    `/api/events/${eventId}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token,
  );
}

export async function deleteEventRequest(token: string, eventId: number) {
  const response = await fetch(`/api/events/${eventId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const payload = (await response.json()) as {
    success: boolean;
    message?: string;
  };
  if (!response.ok || !payload.success) {
    throw new Error(payload.message || 'Failed to delete event');
  }
}

export function addSeatsRequest(token: string, eventId: number, seats: number) {
  return apiRequest<{ event: EventItem }>(
    `/api/events/${eventId}/add-seats`,
    { method: 'POST', body: JSON.stringify({ seats }) },
    token,
  );
}
