import { FormEvent, useState } from 'react';
import { Minus, Plus, Ticket, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="booking-modal-title"
                className="text-lg font-bold text-white"
              >
                Book Tickets
              </h2>
              <p className="text-xs font-mono text-slate-400">
                {event.event_code}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-1">
          <p className="font-semibold text-white">{event.name}</p>
          <p className="text-sm text-slate-400">{event.venue}</p>
          <div className="flex items-center justify-between pt-2 text-xs text-slate-300">
            <span>${event.ticket_price.toFixed(2)} / ticket</span>
            <span className="text-emerald-400 font-medium">
              {event.seats_available} seats left
            </span>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="ticket-count"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Number of Tickets
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease tickets"
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-slate-200 hover:bg-slate-700 cursor-pointer"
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
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-center text-lg font-bold text-white focus:border-indigo-500 focus:outline-none"
              />

              <button
                type="button"
                aria-label="Increase tickets"
                onClick={() =>
                  setTickets((prev) => Math.min(event.seats_available, prev + 1))
                }
                className="rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-3">
            <span className="text-sm font-medium text-indigo-200">
              Total Amount
            </span>
            <span className="text-xl font-extrabold text-white">
              ${totalPrice}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || tickets < 1 || tickets > event.seats_available}
              className="w-2/3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
