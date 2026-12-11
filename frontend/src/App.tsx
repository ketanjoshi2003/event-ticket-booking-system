import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import {
  addSeatsRequest,
  bookTicketsRequest,
  cancelBookingRequest,
  createEventRequest,
  deleteEventRequest,
  fetchEventsRequest,
  fetchMyBookingsRequest,
  searchEventsRequest,
  updateEventRequest,
  type EventMutationPayload,
} from './lib/api';
import type { BookingItem, EventFilters, EventItem, User } from './types/api';
import { AuthView } from './components/AuthView';
import { Navbar } from './components/Navbar';
import { EventsDashboard } from './components/EventsDashboard';
import { BookingModal } from './components/BookingModal';
import { MyBookings } from './components/MyBookings';
import { EventFormModal } from './components/EventFormModal';
import { AddSeatsModal } from './components/AddSeatsModal';

const STORAGE_KEY = 'eventpulse_session';

interface StoredSession {
  user: User;
  token: string;
}

function readStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState<StoredSession | null>(() =>
    readStoredSession(),
  );
  const [activeTab, setActiveTab] = useState<'events' | 'bookings'>('events');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const [bookingTarget, setBookingTarget] = useState<EventItem | null>(null);
  const [eventFormTarget, setEventFormTarget] = useState<EventItem | null | undefined>(
    undefined,
  );
  const [addSeatsTarget, setAddSeatsTarget] = useState<EventItem | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  }, []);

  const loadEvents = useCallback(async (token: string) => {
    setLoadingEvents(true);
    try {
      const data = await fetchEventsRequest(token);
      setEvents(data.events);
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'Failed to load events',
      );
    } finally {
      setLoadingEvents(false);
    }
  }, [notify]);

  const loadBookings = useCallback(async (token: string) => {
    setLoadingBookings(true);
    try {
      const data = await fetchMyBookingsRequest(token);
      setBookings(data.bookings);
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'Failed to load bookings',
      );
    } finally {
      setLoadingBookings(false);
    }
  }, [notify]);

  useEffect(() => {
    if (!session) return;
    if (activeTab === 'events') {
      void loadEvents(session.token);
    } else {
      void loadBookings(session.token);
    }
  }, [session, activeTab, loadEvents, loadBookings]);

  function handleAuthenticated(user: User, token: string) {
    const nextSession = { user, token };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    setActiveTab('events');
    setToast(null);
  }

  function handleLogout() {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setEvents([]);
    setBookings([]);
    setToast(null);
  }

  async function handleSearch(filters: EventFilters) {
    if (!session) return;
    const hasFilter = Object.values(filters).some((v) => v.trim() !== '');
    setLoadingEvents(true);
    try {
      const data = hasFilter
        ? await searchEventsRequest(session.token, filters)
        : await fetchEventsRequest(session.token);
      setEvents(data.events);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoadingEvents(false);
    }
  }

  async function handleBookConfirm(eventId: number, tickets: number) {
    if (!session) return;
    const result = await bookTicketsRequest(session.token, eventId, tickets);
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, seats_available: result.seats_available }
          : ev,
      ),
    );
    setBookingTarget(null);
    notify(
      'success',
      `Booking confirmed (${result.booking.booking_code}) for ${tickets} ticket(s)!`,
    );
  }

  async function handleCancelBooking(bookingId: number) {
    if (!session) return;
    setCancellingId(bookingId);
    try {
      const res = await cancelBookingRequest(session.token, bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: res.booking.status } : b,
        ),
      );
      notify('success', 'Booking cancelled and seats returned to availability.');
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'Cancellation failed',
      );
    } finally {
      setCancellingId(null);
    }
  }

  async function handleSaveEvent(
    payload: EventMutationPayload,
    existingId?: number,
  ) {
    if (!session) return;
    if (existingId) {
      const res = await updateEventRequest(session.token, existingId, payload);
      setEvents((prev) =>
        prev.map((ev) => (ev.id === existingId ? res.event : ev)),
      );
      notify('success', `Updated event "${res.event.name}".`);
    } else {
      const res = await createEventRequest(session.token, payload);
      setEvents((prev) => [...prev, res.event]);
      notify('success', `Created event "${res.event.name}".`);
    }
    setEventFormTarget(undefined);
  }

  async function handleDeleteEvent(event: EventItem) {
    if (!session) return;
    try {
      await deleteEventRequest(session.token, event.id);
      setEvents((prev) => prev.filter((ev) => ev.id !== event.id));
      notify('success', `Deleted event "${event.name}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed');
    }
  }

  async function handleAddSeats(eventId: number, seats: number) {
    if (!session) return;
    const res = await addSeatsRequest(session.token, eventId, seats);
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? res.event : ev)),
    );
    setAddSeatsTarget(null);
    notify(
      'success',
      `Added ${seats} seats to "${res.event.name}" (${res.event.seats_available} total).`,
    );
  }

  if (!session) {
    return <AuthView onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_at_top,_rgba(79,70,229,0.14),_transparent_55%)] text-slate-100">
      <Navbar
        user={session.user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {toast && (
          <div
            role="status"
            className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-sm ${
              toast.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs opacity-75 hover:opacity-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'events' ? (
          <EventsDashboard
            user={session.user}
            events={events}
            loading={loadingEvents}
            onSearch={handleSearch}
            onResetSearch={() => void loadEvents(session.token)}
            onBookClick={setBookingTarget}
            onCreateClick={() => setEventFormTarget(null)}
            onEditClick={(ev) => setEventFormTarget(ev)}
            onDeleteClick={(ev) => void handleDeleteEvent(ev)}
            onAddSeatsClick={setAddSeatsTarget}
          />
        ) : (
          <MyBookings
            bookings={bookings}
            loading={loadingBookings}
            cancellingId={cancellingId}
            onCancelBooking={(id) => void handleCancelBooking(id)}
          />
        )}
      </main>

      {bookingTarget && (
        <BookingModal
          event={bookingTarget}
          onClose={() => setBookingTarget(null)}
          onConfirm={handleBookConfirm}
        />
      )}

      {eventFormTarget !== undefined && (
        <EventFormModal
          initialEvent={eventFormTarget}
          onClose={() => setEventFormTarget(undefined)}
          onSubmit={handleSaveEvent}
        />
      )}

      {addSeatsTarget && (
        <AddSeatsModal
          event={addSeatsTarget}
          onClose={() => setAddSeatsTarget(null)}
          onConfirm={handleAddSeats}
        />
      )}
    </div>
  );
}
