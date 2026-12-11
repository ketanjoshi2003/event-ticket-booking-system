import { FormEvent, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { EventItem } from '../types/api';

interface BookingModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: number, tickets: number) => Promise<void>;
}

export function BookingModal({
  event,
  onClose,
  onConfirm,
}: BookingModalProps) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalPrice = (tickets * event.ticket_price).toFixed(2);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(event.id, tickets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/35 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="booking-modal-title"
              className="text-base font-semibold text-neutral-950"
            >
              Book Tickets
            </h2>
            <p className="text-xs font-mono text-neutral-400 mt-0.5">
              {event.event_code}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 space-y-1">
          <p className="text-sm font-medium text-neutral-950">{event.name}</p>
          <p className="text-xs text-neutral-500">{event.venue}</p>
          <div className="flex items-center justify-between pt-1.5 text-xs text-neutral-600 tabular-nums">
            <span>${event.ticket_price.toFixed(2)} / ticket</span>
            <span className="font-medium text-emerald-700">
              {event.seats_available} seats left
            </span>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="ticket-count"
              className="block text-xs font-medium text-neutral-700 mb-2"
            >
              Number of Tickets
            </label>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Decrease tickets"
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="rounded-lg border border-neutral-200 bg-white p-2.5 text-neutral-700 hover:bg-neutral-50 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>

              <input
                id="ticket-count"
                type="number"
                min={1}
                max={event.seats_available}
                step={1}
                required
                value={tickets}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTickets(Number.isNaN(val) ? 1 : val);
                }}
                className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2 text-center text-base font-semibold text-neutral-950 tabular-nums focus:border-neutral-900 focus:outline-none"
              />

              <button
                type="button"
                aria-label="Increase tickets"
                onClick={() =>
                  setTickets((prev) => Math.min(event.seats_available, prev + 1))
                }
                className="rounded-lg border border-neutral-200 bg-white p-2.5 text-neutral-700 hover:bg-neutral-50 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-neutral-100 pt-4">
            <span className="text-sm text-neutral-500">Total</span>
            <span className="text-xl font-semibold text-neutral-950 tabular-nums">
              ${totalPrice}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 rounded-lg border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || tickets < 1 || tickets > event.seats_available}
              className="w-2/3 rounded-lg bg-neutral-950 px-4 py-2.5 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
