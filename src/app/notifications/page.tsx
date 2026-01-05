'use client';

import { useEffect, useMemo, useState } from 'react';
import Layout from '@/components/Layout';
import {
  IconBell,
  IconCheckOut,
  IconInfo,
  IconRefresh,
  IconSpark,
  IconTrash,
  IconWrench,
} from '@/components/Icons';
import { useLanguage } from '@/contexts/LanguageContext';

interface Notification {
  _id: string;
  type: string;
  message: string;
  relatedRoom?: {
    number: string;
    type: string;
  };
  isRead: boolean;
  createdAt: string;
}

type FilterOption = 'all' | 'unread' | 'read';

type TypeMeta = {
  label: string;
  tone: string;
  ring: string;
  bg: string;
  Icon: (props: React.SVGProps<SVGSVGElement>) => React.ReactElement;
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterOption>('all');
  const [error, setError] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const user = undefined;
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';

  const copy =
    language === 'ar'
      ? {
          title: 'الإشعارات',
          headline: 'تنبيهات تبقي التشغيل في المسار.',
          subtitle: 'راجع تحديثات الغرف والخدمة والصيانة في مكان واحد.',
          all: 'الكل',
          unread: 'غير مقروءة',
          read: 'مقروءة',
          markRead: 'تحديد كمقروء',
          markAllRead: 'تحديد الكل كمقروء',
          delete: 'حذف',
          refresh: 'تحديث',
          unreadCount: 'تنبيه غير مقروء',
          allCaughtUp: 'لا توجد تنبيهات جديدة الآن.',
          emptyTitle: 'لا توجد إشعارات',
          emptyBody: 'لا يوجد ما يحتاج إلى مراجعة حالياً.',
          loading: 'جاري تحميل الإشعارات...',
          error: 'تعذر تحميل الإشعارات.',
          deleteConfirm: 'هل تريد حذف هذا التنبيه؟',
          minutesAgo: 'دقيقة',
          hoursAgo: 'ساعة',
          justNow: 'الآن',
          room: 'غرفة',
          lastUpdated: 'آخر تحديث',
          totalAlerts: 'إجمالي التنبيهات',
          unreadLabel: 'غير مقروءة',
          readLabel: 'مقروءة',
          typeCheckout: 'مغادرة',
          typeMaintenance: 'صيانة',
          typeService: 'خدمة',
          typeGeneral: 'عام',
        }
      : {
          title: 'Notifications',
          headline: 'Alerts that keep operations moving.',
          subtitle: 'Review room, service, and maintenance updates in one place.',
          all: 'All',
          unread: 'Unread',
          read: 'Read',
          markRead: 'Mark read',
          markAllRead: 'Mark all read',
          delete: 'Delete',
          refresh: 'Refresh',
          unreadCount: 'unread alert',
          allCaughtUp: 'All caught up for now.',
          emptyTitle: 'No notifications',
          emptyBody: 'Nothing to review yet.',
          loading: 'Loading notifications...',
          error: 'Unable to load notifications.',
          deleteConfirm: 'Delete this notification?',
          minutesAgo: 'm ago',
          hoursAgo: 'h ago',
          justNow: 'Just now',
          room: 'Room',
          lastUpdated: 'Updated',
          totalAlerts: 'Total alerts',
          unreadLabel: 'Unread',
          readLabel: 'Read',
          typeCheckout: 'Checkout',
          typeMaintenance: 'Maintenance',
          typeService: 'Service',
          typeGeneral: 'General',
        };

  const filteredNotifications = useMemo(() => {
    switch (filter) {
      case 'unread':
        return notifications.filter((item) => !item.isRead);
      case 'read':
        return notifications.filter((item) => item.isRead);
      default:
        return notifications;
    }
  }, [notifications, filter]);

  const unreadLocal = notifications.filter((item) => !item.isRead).length;
  const readLocal = notifications.filter((item) => item.isRead).length;
  const totalLocal = notifications.length;
  const unreadDisplay = Math.max(unreadCount, unreadLocal);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async (silent = false) => {
    try {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      const response = await fetch('/api/notifications', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to load notifications');
      }

      const data = await response.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError(copy.error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'PUT',
        credentials: 'include',
      });

      if (response.ok) {
        setNotifications((prev) =>
          prev.map((item) =>
            item._id === id ? { ...item, isRead: true } : item
          )
        );
        setUnreadCount((prev) => Math.max(prev - 1, 0));
      }
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const markAllRead = async () => {
    const unreadItems = notifications.filter((item) => !item.isRead);
    if (unreadItems.length === 0) return;
    setRefreshing(true);
    try {
      await Promise.all(
        unreadItems.map((item) =>
          fetch(`/api/notifications/${item._id}`, {
            method: 'PUT',
            credentials: 'include',
          })
        )
      );
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true }))
      );
      setUnreadCount(0);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error marking all as read:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const deleteNotification = async (id: string) => {
    if (!confirm(copy.deleteConfirm)) return;

    try {
      const wasUnread =
        notifications.find((item) => item._id === id)?.isRead === false;
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        setNotifications((prev) => prev.filter((item) => item._id !== id));
        if (wasUnread) {
          setUnreadCount((prev) => Math.max(prev - 1, 0));
        }
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const getTypeMeta = (type: string): TypeMeta => {
    switch (type) {
      case 'checkout':
        return {
          label: copy.typeCheckout,
          tone: 'text-sky-700',
          ring: 'border-sky-200',
          bg: 'bg-sky-50',
          Icon: IconCheckOut,
        };
      case 'maintenance':
        return {
          label: copy.typeMaintenance,
          tone: 'text-amber-700',
          ring: 'border-amber-200',
          bg: 'bg-amber-50',
          Icon: IconWrench,
        };
      case 'service_request':
        return {
          label: copy.typeService,
          tone: 'text-violet-700',
          ring: 'border-violet-200',
          bg: 'bg-violet-50',
          Icon: IconBell,
        };
      default:
        return {
          label: copy.typeGeneral,
          tone: 'text-slate-600',
          ring: 'border-slate-200',
          bg: 'bg-slate-50',
          Icon: IconInfo,
        };
    }
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (minutes < 1) {
      return copy.justNow;
    }
    if (minutes < 60) {
      return language === 'ar'
        ? `${minutes} ${copy.minutesAgo}`
        : `${minutes}${copy.minutesAgo}`;
    }
    if (hours < 24) {
      return language === 'ar'
        ? `${hours} ${copy.hoursAgo}`
        : `${hours}${copy.hoursAgo}`;
    }
    return d.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDateTime = (value: Date | null) => {
    if (!value) return '—';
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(value);
  };

  const roomTypeLabel = (type: string) => {
    if (language !== 'ar') return type;
    const map: Record<string, string> = {
      single: 'مفردة',
      double: 'مزدوجة',
      suite: 'جناح',
      deluxe: 'ديلوكس',
    };
    return map[type] || type;
  };

  if (loading) {
    return (
      <Layout user={user}>
        <div className="flex h-64 items-center justify-center">
          <div className="text-lg text-slate-600">{copy.loading}</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout user={user}>
      <div className="space-y-8">
        <section className="surface-card rounded-3xl p-6 sm:p-8 fade-up">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <span className="logo-glow flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-500/30">
                <IconBell className="h-6 w-6" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {copy.title}
                </p>
                <h1 className="font-display text-3xl text-slate-900">
                  {copy.headline}
                </h1>
                <p className="mt-2 text-sm text-slate-500">{copy.subtitle}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-xs text-slate-500">
                {copy.lastUpdated}: {formatDateTime(lastUpdated)}
              </span>
              <button
                type="button"
                onClick={() => fetchNotifications(true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-500 transition hover:text-slate-900"
              >
                <IconRefresh className="h-4 w-4" />
                {refreshing ? '...' : copy.refresh}
              </button>
              <button
                type="button"
                onClick={markAllRead}
                disabled={unreadDisplay === 0}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <IconSpark className="h-4 w-4" />
                {copy.markAllRead}
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            {
              label: copy.totalAlerts,
              value: totalLocal,
              tone: 'text-slate-700',
              bg: 'bg-slate-100',
              icon: IconBell,
            },
            {
              label: copy.unreadLabel,
              value: unreadDisplay,
              tone: 'text-violet-700',
              bg: 'bg-violet-50',
              icon: IconSpark,
            },
            {
              label: copy.readLabel,
              value: readLocal,
              tone: 'text-emerald-700',
              bg: 'bg-emerald-50',
              icon: IconInfo,
            },
          ].map((card) => (
            <div key={card.label} className="surface-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    {card.label}
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-slate-900">
                    {card.value}
                  </p>
                </div>
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.bg} ${card.tone}`}
                >
                  <card.icon className="h-6 w-6" />
                </span>
              </div>
            </div>
          ))}
        </section>

        <div className="surface-panel rounded-2xl p-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: copy.all },
              { id: 'unread', label: `${copy.unread} (${unreadDisplay})` },
              { id: 'read', label: copy.read },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id as FilterOption)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === item.id
                    ? 'bg-indigo-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="surface-panel rounded-2xl border border-rose-100 bg-rose-50 px-5 py-4 text-sm text-rose-600">
            {error}
          </div>
        ) : null}

        <div className="space-y-3">
          {filteredNotifications.map((notification) => {
            const meta = getTypeMeta(notification.type);
            const ItemIcon = meta.Icon;
            const containerClass = notification.isRead
              ? 'surface-panel'
              : 'surface-card border-violet-100 shadow-lg shadow-violet-100/40';
            return (
              <div
                key={notification._id}
                className={`${containerClass} rounded-2xl border p-4`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${meta.ring} ${meta.bg} ${meta.tone}`}
                  >
                    <ItemIcon className="h-5 w-5" />
                  </span>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.ring} ${meta.tone}`}
                      >
                        {meta.label}
                      </span>
                      {!notification.isRead && (
                        <span className="h-2 w-2 rounded-full bg-violet-500"></span>
                      )}
                      <span className="text-xs text-slate-400">
                        {formatDate(notification.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {notification.message}
                    </p>
                    {notification.relatedRoom && (
                      <p className="text-xs text-slate-500">
                        {copy.room} {notification.relatedRoom.number} (
                        {roomTypeLabel(notification.relatedRoom.type)})
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!notification.isRead && (
                      <button
                        onClick={() => markAsRead(notification._id)}
                        className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-violet-200 hover:text-violet-700"
                        title={copy.markRead}
                      >
                        {copy.markRead}
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(notification._id)}
                      className="rounded-full border border-rose-200 px-2.5 py-1 text-rose-600 transition hover:bg-rose-50"
                      title={copy.delete}
                    >
                      <IconTrash className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredNotifications.length === 0 && (
          <div className="surface-panel rounded-3xl p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-50 text-violet-600">
              <IconBell className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-semibold text-slate-900">
              {copy.emptyTitle}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {filter === 'all'
                ? copy.emptyBody
                : language === 'ar'
                ? `لا توجد إشعارات ${
                    filter === 'unread' ? copy.unread : copy.read
                  }.`
                : `No ${filter} notifications.`}
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
