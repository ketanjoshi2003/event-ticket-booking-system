import { LogOut, Ticket } from 'lucide-react';
import type { User } from '../types/api';

interface NavbarProps {
  user: User;
  activeTab: 'events' | 'bookings';
  onTabChange: (tab: 'events' | 'bookings') => void;
  onLogout: () => void;
}

export function Navbar({
  user,
  activeTab,
  onTabChange,
  onLogout,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 h-14 sm:px-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-950 text-white">
              <Ticket className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-neutral-950">
              EventPulse
            </span>
          </div>

          <nav className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onTabChange('events')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
                activeTab === 'events'
                  ? 'bg-neutral-100 text-neutral-950'
                  : 'text-neutral-500 hover:text-neutral-950'
              }`}
            >
              Upcoming Events
            </button>

            <button
              type="button"
              onClick={() => onTabChange('bookings')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-neutral-100 text-neutral-950'
                  : 'text-neutral-500 hover:text-neutral-950'
              }`}
            >
              My Bookings
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm text-neutral-600">
            <span>{user.name}</span>
            {user.role === 'admin' && (
              <span className="rounded-md border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-700">
                Admin
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
