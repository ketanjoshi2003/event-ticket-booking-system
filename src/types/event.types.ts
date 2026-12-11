export interface EventRecord {
  id: number;
  event_code: string;
  name: string;
  description: string | null;
  venue: string;
  category: string;
  date_time: Date;
  ticket_price: number;
  seats_available: number;
  created_by: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateEventInput {
  event_code?: string;
  name: string;
  description?: string | null;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
  seats_available: number;
}

export interface UpdateEventInput {
  event_code?: string;
  name?: string;
  description?: string | null;
  venue?: string;
  category?: string;
  date_time?: string;
  ticket_price?: number;
  seats_available?: number;
}

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}
