'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getNotifications, getUnreadCount, markNotificationsRead,
  type AppNotification,
} from '@/lib/api';

/**
 * Notification bell for the top bar.
 *
 * Shows an unread-count badge, and a dropdown listing recent notifications.
 * Opening the dropdown marks everything read. Polls the unread count every
 * 60s so the badge stays roughly current.
 */
export function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // poll unread count
  useEffect(() => {
    let alive = true;
    const tick = () => getUnreadCount().then(n => { if (alive) setUnread(n); }).catch(() => {});
    tick();
    const t = setInterval(tick, 60000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  // close on outside click
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      setLoading(true);
      try {
        const list = await getNotifications();
        setItems(list);
        if (list.some(n => !n.is_read)) {
          await markNotificationsRead();
          setUnread(0);
        }
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    }
  }

  function openItem(n: AppNotification) {
    setOpen(false);
    if (n.url) router.push(n.url);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        aria-label="Notifications"
        className="relative w-9 h-9 rounded-full flex items-center justify-center
                   text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full
                           bg-orange-500 text-white text-2xs font-bold
                           flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-gray-200
                        shadow-lg overflow-hidden z-50">
          <div className="px-4 py-2.5 border-b border-gray-100">
            <span className="text-sm font-semibold text-gray-900">Notifications</span>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading && (
              <div className="px-4 py-6 text-center text-xs text-gray-400">Loading…</div>
            )}
            {!loading && items.length === 0 && (
              <div className="px-4 py-8 text-center">
                <div className="text-sm text-gray-500">No notifications yet</div>
                <p className="text-xs text-gray-400 mt-1">
                  Comments, votes, and manuscript updates will show up here.
                </p>
              </div>
            )}
            {!loading && items.map(n => (
              <button
                key={n.id}
                onClick={() => openItem(n)}
                className={`w-full text-left px-4 py-3 border-b border-gray-50 last:border-0
                            hover:bg-gray-50 transition-colors
                            ${n.is_read ? '' : 'bg-orange-50/50'}`}
              >
                <div className="text-xs text-gray-800 leading-snug">{n.message}</div>
                <div className="text-2xs text-gray-400 mt-1">
                  {new Date(n.created_at).toLocaleString()}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
