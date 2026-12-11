import { FormEvent, useState } from 'react';
import {
  Armchair,
  Calendar,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Ticket,
  Trash2,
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

const CATEGORY_ACCENT: Record<string, string> = {
  concert: 'from-indigo-500 via-purple-500 to-pink-500',
  conference: 'from-cyan-500 via-sky-500 to-indigo-500',
  sports: 'from-emerald-500 via-teal-500 to-cyan-500',
  theatre: 'from-amber-500 via-orange-500 to-rose-500',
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
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-indigo-950/50 to-slate-900 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Upcoming Live Events
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              Explore upcoming concerts, conferences, sports, and theatre shows.
              Lock in your seats before they sell out.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-center">
              <p className="text-xs text-slate-400">Events</p>
              <p className="text-lg font-bold text-white">{events.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-center">
              <p className="text-xs text-slate-400">Seats Open</p>
              <p className="text-lg font-bold text-emerald-400">{totalSeats}</p>
            </div>

            {user.role === 'admin' && (
              <button
                type="button"
                onClick={onCreateClick}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-violet-500 transition cursor-pointer"
              >
                + Create Event
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Search & Filter Panel */}
      <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-5 shadow-lg">
        <form onSubmit={handleFilterSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.name}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Search by event name..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <input
              type="text"
              value={filters.venue}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, venue: e.target.value }))
              }
              placeholder="Filter by venue..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />

            <select
              aria-label="Filter by category"
              value={filters.category}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, category: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          {showAdvanced && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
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
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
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
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, startDate: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, endDate: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {showAdvanced ? 'Hide Date & Price Filters' : 'More Filters (Date & Price)'}
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
                Apply Filters
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
          <Ticket className="mx-auto h-10 w-10 text-slate-600 mb-3" />
          <h2 className="text-lg font-semibold text-white">No events found</h2>
          <p className="text-sm text-slate-400 mt-1">
            Try clearing your filters or check back later for new listings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const isSoldOut = event.seats_available <= 0;
            const hasStarted = new Date(event.date_time).getTime() <= Date.now();
            const isBookDisabled = isSoldOut || hasStarted;
            const accent =
              CATEGORY_ACCENT[event.category.toLowerCase()] ||
              'from-indigo-500 via-violet-500 to-fuchsia-500';

            return (
              <article
                key={event.id}
                data-testid={`event-card-${event.id}`}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/85 shadow-xl transition hover:border-indigo-500/40 hover:-translate-y-0.5"
              >
                <div>
                  <div className={`h-2 w-full bg-gradient-to-r ${accent}`} />
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-xs font-semibold capitalize text-indigo-300">
                        {event.category}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {event.event_code}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-indigo-300 transition">
                        {event.name}
                      </h3>
                      {event.description && (
                        <p className="mt-1.5 text-sm text-slate-400 line-clamp-2">
                          {event.description}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 text-sm text-slate-300">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-indigo-400 shrink-0" />
                        <span>{formatDateTime(event.date_time)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-pink-400 shrink-0" />
                        <span>{event.venue}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 bg-slate-950/40 px-6 py-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-400">Ticket Price</p>
                      <p className="text-xl font-extrabold text-white">
                        ${event.ticket_price.toFixed(2)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isSoldOut
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          : event.seats_available <= 10
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {isSoldOut
                        ? 'Sold Out'
                        : `${event.seats_available} seats left`}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isBookDisabled}
                    onClick={() => onBookClick(event)}
                    className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:shadow-none cursor-pointer"
                  >
                    {hasStarted
                      ? 'Event Started'
                      : isSoldOut
                        ? 'Sold Out'
                        : 'Book Tickets'}
                  </button>

                  {user.role === 'admin' && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onEditClick(event)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-500/50 hover:text-indigo-300 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddSeatsClick(event)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-medium text-emerald-300 hover:border-emerald-500/50 cursor-pointer"
                      >
                        <Armchair className="h-3.5 w-3.5" />
                        <Plus className="h-3 w-3 -ml-1" />
                        Add Seats
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteClick(event)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-medium text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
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
