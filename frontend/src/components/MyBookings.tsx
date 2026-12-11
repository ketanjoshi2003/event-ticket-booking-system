import { Calendar, MapPin, Ticket } from 'lucide-react';
import type { BookingItem } from '../types/api';

interface MyBookingsProps {
  bookings: BookingItem[];
  loading: boolean;
  cancellingId: number | null;
  onCancelBooking: (bookingId: number) => void;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function MyBookings({
  bookings,
  loading,
  cancellingId,
  onCancelBooking,
}: MyBookingsProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Your reserved passes and eligible cancellations before event start time.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-neutral-200 bg-white"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <Ticket className="mx-auto h-8 w-8 text-neutral-300 mb-2.5" />
          <h2 className="text-sm font-semibold text-neutral-900">
            No bookings yet
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Browse upcoming events to reserve your first tickets.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const eventStarted =
              new Date(booking.date_time).getTime() <= Date.now();
            const canCancel =
              booking.status === 'confirmed' && !eventStarted;

            return (
              <article
                key={booking.id}
                data-testid={`booking-card-${booking.id}`}
                className="flex flex-col md:flex-row md:items-center justify-between gap-5 rounded-2xl border border-neutral-200 bg-white p-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-medium text-neutral-700 bg-neutral-100 rounded-md px-2 py-0.5">
                      {booking.booking_code}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                        booking.status === 'confirmed'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-neutral-100 text-neutral-500 border border-neutral-200'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          booking.status === 'confirmed'
                            ? 'bg-emerald-500'
                            : 'bg-neutral-400'
                        }`}
                      />
                      {booking.status}
                    </span>

                    <span className="font-mono text-[11px] text-neutral-400">
                      {booking.event_code}
                    </span>
                  </div>

                  <h2 className="text-base font-semibold text-neutral-950">
                    {booking.event_name}
                  </h2>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                      {formatDateTime(booking.date_time)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                      {booking.venue}
                    </span>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 md:border-l border-neutral-100 pt-4 md:pt-0 md:pl-6">
                  <div className="text-left md:text-right">
                    <p className="text-xs text-neutral-500">
                      {booking.tickets}{' '}
                      {booking.tickets === 1 ? 'ticket' : 'tickets'}
                    </p>
                    <p className="text-lg font-semibold text-neutral-950 tabular-nums">
                      ${booking.total_price.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Booked {formatDateTime(booking.booked_at)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => onCancelBooking(booking.id)}
                      className="rounded-lg border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 transition cursor-pointer"
                    >
                      {cancellingId === booking.id
                        ? 'Cancelling...'
                        : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
