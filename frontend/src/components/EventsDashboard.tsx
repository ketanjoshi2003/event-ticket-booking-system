import { FormEvent, useState } from 'react';
import {
  Calendar,
  MapPin,
  Search,
  SlidersHorizontal,
  Ticket,
} from 'lucide-react';
import type { EventFilters, EventItem, User } from '../types/api';

interface EventsDashboardProps {
  user: User;
  events: EventItem[];
  loading: boolean;
  onSearch: (filters: EventFilters) => void;
  onResetSearch: () => void;
  onBookClick: (event: EventItem) => void;
  onCreateClick: () => void;
  onEditClick: (event: EventItem) => void;
  onDeleteClick: (event: EventItem) => void;
  onAddSeatsClick: (event: EventItem) => void;
}

const EMPTY_FILTERS: EventFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function EventsDashboard({
  user,
  events,
  loading,
  onSearch,
  onResetSearch,
  onBookClick,
  onCreateClick,
  onEditClick,
  onDeleteClick,
  onAddSeatsClick,
}: EventsDashboardProps) {
  const [filters, setFilters] = useState<EventFilters>(EMPTY_FILTERS);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const totalSeats = events.reduce((acc, ev) => acc + ev.seats_available, 0);

  function handleFilterSubmit(e: FormEvent) {
    e.preventDefault();
    onSearch(filters);
  }

  function handleReset() {
    setFilters(EMPTY_FILTERS);
    onResetSearch();
  }

  return (
    <div className="space-y-6">
      {/* Minimal Header */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
            Upcoming Events
          </h1>
          <p className="mt-1 text-sm text-neutral-500 tabular-nums">
            {events.length} {events.length === 1 ? 'event' : 'events'} ·{' '}
            {totalSeats} seats available
          </p>
        </div>

        {user.role === 'admin' && (
          <button
            type="button"
            onClick={onCreateClick}
            className="inline-flex items-center justify-center rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 transition cursor-pointer"
          >
            + Create Event
          </button>
        )}
      </section>

      {/* Clean Search & Filter Toolbar */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-3.5">
        <form onSubmit={handleFilterSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={filters.name}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Search by event name..."
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50/50 pl-9 pr-3 py-2 text-sm text-neutral-950 placeholder-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-4">
              <input
                type="text"
                value={filters.venue}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, venue: e.target.value }))
                }
                placeholder="Venue..."
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50/50 px-3 py-2 text-sm text-neutral-950 placeholder-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by category"
                value={filters.category}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, category: e.target.value }))
                }
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50/50 px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:bg-white focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>
          </div>

          {showAdvanced && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-neutral-100">
              <div>
                <label className="block text-[11px] font-medium text-neutral-500 mb-1">
                  Min Price ($)
                </label>
                <input
                  type="number"
                  min={0}
                  value={filters.minPrice}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, minPrice: e.target.value }))
                  }
                  placeholder="0"
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-500 mb-1">
                  Max Price ($)
                </label>
                <input
                  type="number"
                  min={0}
                  value={filters.maxPrice}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))
                  }
                  placeholder="500"
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="filter-from-date"
                  className="block text-[11px] font-medium text-neutral-500 mb-1"
                >
                  From Date
                </label>
                <input
                  id="filter-from-date"
                  type="date"
                  value={filters.startDate}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, startDate: e.target.value }))
                  }
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="filter-to-date"
                  className="block text-[11px] font-medium text-neutral-500 mb-1"
                >
                  To Date
                </label>
                <input
                  id="filter-to-date"
                  type="date"
                  value={filters.endDate}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, endDate: e.target.value }))
                  }
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-950 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {showAdvanced ? 'Fewer filters' : 'Date & price filters'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950 cursor-pointer"
              >
                Reset
              </button>

              <button
                type="submit"
                className="rounded-lg bg-neutral-950 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 transition cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl border border-neutral-200 bg-white"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <Ticket className="mx-auto h-8 w-8 text-neutral-300 mb-2.5" />
          <h2 className="text-sm font-semibold text-neutral-900">
            No matching events
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Adjust your filters or check back later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event) => {
            const isSoldOut = event.seats_available <= 0;
            const hasStarted = new Date(event.date_time).getTime() <= Date.now();
            const isBookDisabled = isSoldOut || hasStarted;

            return (
              <article
                key={event.id}
                data-testid={`event-card-${event.id}`}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-400"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium capitalize text-neutral-700">
                      {event.category}
                    </span>
                    <span className="font-mono text-[11px] text-neutral-400">
                      {event.event_code}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-neutral-950 leading-snug">
                      {event.name}
                    </h3>
                    {event.description && (
                      <p className="mt-1 text-xs text-neutral-500 line-clamp-2">
                        {event.description}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs text-neutral-600 pt-1">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                      <span>{formatDateTime(event.date_time)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                      <span>{event.venue}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-neutral-100 pt-4 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-semibold text-neutral-950 tabular-nums">
                      ${event.ticket_price.toFixed(2)}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums ${
                        isSoldOut
                          ? 'text-rose-600'
                          : event.seats_available <= 10
                            ? 'text-amber-600'
                            : 'text-emerald-700'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSoldOut
                            ? 'bg-rose-500'
                            : event.seats_available <= 10
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                        }`}
                      />
                      {isSoldOut
                        ? 'Sold Out'
                        : `${event.seats_available} seats left`}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isBookDisabled}
                    onClick={() => onBookClick(event)}
                    className="w-full rounded-lg bg-neutral-950 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400 cursor-pointer"
                  >
                    {hasStarted
                      ? 'Event Started'
                      : isSoldOut
                        ? 'Sold Out'
                        : 'Book Tickets'}
                  </button>

                  {user.role === 'admin' && (
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditClick(event)}
                        className="rounded-lg border border-neutral-200 px-2 py-1.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddSeatsClick(event)}
                        className="rounded-lg border border-neutral-200 px-2 py-1.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                      >
                        Add Seats
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteClick(event)}
                        className="rounded-lg border border-neutral-200 px-2 py-1.5 text-[11px] font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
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
