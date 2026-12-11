import { FormEvent, useState } from 'react';
import { Armchair, X } from 'lucide-react';
import type { EventItem } from '../types/api';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: number, seats: number) => Promise<void>;
}

export function AddSeatsModal({
  event,
  onClose,
  onConfirm,
}: AddSeatsModalProps) {
  const [seats, setSeats] = useState('25');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(event.id, Number(seats));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Armchair className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">Add Event Seats</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add seats modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Adding capacity to <strong className="text-slate-200">{event.name}</strong>{' '}
          (currently {event.seats_available} seats).
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="seats-to-add"
              className="block text-sm font-medium text-slate-300 mb-1.5"
            >
              Seats to Add
            </label>
            <input
              id="seats-to-add"
              type="number"
              min={1}
              step={1}
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Adding...' : 'Add Capacity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
