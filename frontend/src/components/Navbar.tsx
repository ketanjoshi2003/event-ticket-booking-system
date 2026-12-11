import { CalendarDays, LogOut, Shield, Ticket, User as UserIcon } from 'lucide-react';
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
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-pink-500 shadow-lg shadow-indigo-500/25">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">
              EventPulse
            </span>
            <p className="text-[11px] text-slate-400 leading-none">
              Ticketing Platform
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
          <button
            type="button"
            onClick={() => onTabChange('events')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
              activeTab === 'events'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Upcoming Events
          </button>

          <button
            type="button"
            onClick={() => onTabChange('bookings')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
              activeTab === 'bookings'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Ticket className="h-4 w-4" />
            My Bookings
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3.5 py-1.5">
            {user.role === 'admin' ? (
              <Shield className="h-4 w-4 text-amber-400" />
            ) : (
              <UserIcon className="h-4 w-4 text-indigo-400" />
            )}
            <span className="text-sm font-medium text-slate-200">
              {user.name}
            </span>
            {user.role === 'admin' && (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 border border-amber-500/30">
                Admin
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
