import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import type { EventMutationPayload } from '../lib/api';
import type { EventItem } from '../types/api';

interface EventFormModalProps {
  initialEvent: EventItem | null;
  onClose: () => void;
  onSubmit: (
    payload: EventMutationPayload,
    existingId?: number,
  ) => Promise<void>;
}

function toDatetimeLocalValue(isoDate?: string): string {
  if (!isoDate) {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return tomorrow.toISOString().slice(0, 16);
  }
  const date = new Date(isoDate);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export function EventFormModal({
  initialEvent,
  onClose,
  onSubmit,
}: EventFormModalProps) {
  const [eventCode, setEventCode] = useState(initialEvent?.event_code ?? '');
  const [name, setName] = useState(initialEvent?.name ?? '');
  const [description, setDescription] = useState(
    initialEvent?.description ?? '',
  );
  const [venue, setVenue] = useState(initialEvent?.venue ?? '');
  const [category, setCategory] = useState(
    initialEvent?.category ?? 'concert',
  );
  const [dateTime, setDateTime] = useState(
    toDatetimeLocalValue(initialEvent?.date_time),
  );
  const [ticketPrice, setTicketPrice] = useState(
    initialEvent ? String(initialEvent.ticket_price) : '50',
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    initialEvent ? String(initialEvent.seats_available) : '100',
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await onSubmit(
        {
          ...(eventCode.trim() ? { event_code: eventCode.trim() } : {}),
          name: name.trim(),
          description: description.trim() || null,
          venue: venue.trim(),
          category: category.trim(),
          date_time: new Date(dateTime).toISOString(),
          ticket_price: Number(ticketPrice),
          seats_available: Number(seatsAvailable),
        },
        initialEvent?.id,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event');
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/35 p-4 backdrop-blur-[2px] overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-neutral-950">
            {initialEvent ? 'Update Event' : 'Create New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event modal"
            className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Event Code (optional)
              </label>
              <input
                type="text"
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="EVT-2026-01"
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Event Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Global AI Summit 2026"
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Venue
            </label>
            <input
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Grand Convention Center"
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief event summary..."
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-xs text-neutral-950 focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Price ($)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Seats Available
              </label>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-neutral-950 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? 'Saving...'
                : initialEvent
                  ? 'Save Changes'
                  : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
