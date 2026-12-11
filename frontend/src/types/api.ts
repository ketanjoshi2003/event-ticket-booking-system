export type UserRole = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at?: string;
}

export interface EventItem {
  id: number;
  event_code: string;
  name: string;
  description: string | null;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
  seats_available: number;
}

export interface BookingItem {
  id: number;
  booking_code: string;
  user_id: number;
  event_id: number;
  tickets: number;
  total_price: number;
  status: 'confirmed' | 'cancelled';
  booked_at: string;
  cancelled_at: string | null;
  event_code: string;
  event_name: string;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
}

export interface EventFilters {
  name: string;
  venue: string;
  category: string;
  startDate: string;
  endDate: string;
  minPrice: string;
  maxPrice: string;
}
