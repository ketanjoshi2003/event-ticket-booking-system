export type BookingStatus = 'confirmed' | 'cancelled';

export interface BookingRecord {
  id: number;
  booking_code: string;
  user_id: number;
  event_id: number;
  tickets: number;
  total_price: number;
  status: BookingStatus;
  booked_at: Date;
  cancelled_at: Date | null;
}

export interface UserBookingDetails extends BookingRecord {
  event_code: string;
  event_name: string;
  venue: string;
  category: string;
  date_time: Date;
  ticket_price: number;
}

export interface BookTicketsResult {
  booking: BookingRecord;
  seats_available: number;
}
