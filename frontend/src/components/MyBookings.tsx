import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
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
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          My Bookings
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          View your digital ticket passes and manage eligible cancellations before
          event start time.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
          <Ticket className="mx-auto h-10 w-10 text-slate-600 mb-3" />
          <h2 className="text-lg font-semibold text-white">No bookings yet</h2>
          <p className="text-sm text-slate-400 mt-1">
            Browse upcoming events and reserve your first tickets.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventStarted =
              new Date(booking.date_time).getTime() <= Date.now();
            const canCancel =
              booking.status === 'confirmed' && !eventStarted;

            return (
              <article
                key={booking.id}
                data-testid={`booking-card-${booking.id}`}
                className="flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-3xl border border-slate-800 bg-slate-900/85 p-6 shadow-lg"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/30 rounded-lg px-2.5 py-1">
                      {booking.booking_code}
                    </span>

                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                        booking.status === 'confirmed'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {booking.status}
                    </span>

                    <span className="text-xs font-mono text-slate-500">
                      {booking.event_code}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-white">
                    {booking.event_name}
                  </h2>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-indigo-400" />
                      {formatDateTime(booking.date_time)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-pink-400" />
                      {booking.venue}
                    </span>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
                  <div className="text-left md:text-right">
                    <p className="text-xs text-slate-400">
                      {booking.tickets}{' '}
                      {booking.tickets === 1 ? 'Ticket' : 'Tickets'}
                    </p>
                    <p className="text-2xl font-extrabold text-white">
                      ${booking.total_price.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Booked {formatDateTime(booking.booked_at)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => onCancelBooking(booking.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 hover:bg-rose-500/20 disabled:opacity-50 transition cursor-pointer"
                    >
                      <XCircle className="h-4 w-4" />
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
