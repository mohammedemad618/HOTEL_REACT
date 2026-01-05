'use client';

import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import {
  IconCalendar,
  IconCheckIn,
  IconCheckOut,
  IconGuests,
  IconRoom,
  IconSpark,
} from '@/components/Icons';
import { useLanguage } from '@/contexts/LanguageContext';

interface DashboardStats {
  totalRooms: number;
  occupiedRooms: number;
  vacantRooms: number;
  maintenanceRooms: number;
  totalReservations: number;
  checkedInToday: number;
  checkingOutToday: number;
  totalGuests: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const user = undefined;
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const emptyValue = '--';

  const copy =
    language === 'ar'
      ? {
          pulse: 'نبض اليوم',
          heroTitle: 'مرحبًا بعودتك. الفندق يعمل بسلاسة.',
          heroSubtitle:
            'تابع الإشغال المباشر، المغادرات، وأولويات الفريق في شاشة واحدة.',
          occupancyToday: 'إشغال اليوم',
          occupied: 'مشغولة',
          available: 'متاحة',
          totalRooms: 'إجمالي الغرف',
          inventory: 'نظرة على المخزون',
          activeReservations: 'الحجوزات النشطة',
          channels: 'عبر جميع القنوات',
          arrivals: 'الوصول اليوم',
          arrivalsHint: 'ضيوف قيد الوصول',
          departures: 'المغادرة اليوم',
          departuresHint: 'مغادرات مخططة',
          liveActivity: 'الحركة المباشرة',
          activityHint: 'تحركات الاستقبال خلال 6 ساعات القادمة.',
          updated: '?? ?????? ???????? ????????',
          checkinsScheduled: 'تسجيلات وصول مجدولة',
          checkoutsScheduled: 'تسجيلات مغادرة مجدولة',
          guestsOnProperty: 'الضيوف في الفندق',
          autosync: 'مزامنة تلقائية مع الحجوزات',
          quickActions: 'إجراءات سريعة',
          quickHint: 'اختصارات لمهام اليوم.',
          newReservation: 'حجز جديد',
          manageRooms: 'إدارة الغرف',
          guestProfiles: 'ملفات الضيوف',
          viewReports: 'عرض التقارير',
          go: 'ابدأ',
          loading: 'جاري التحميل...',
        }
      : {
          pulse: 'Daily Pulse',
          heroTitle: 'Welcome back. Your hotel is running smoothly.',
          heroSubtitle:
            'Track live occupancy, departures, and team priorities in one view.',
          occupancyToday: 'Occupancy today',
          occupied: 'occupied',
          available: 'available',
          totalRooms: 'Total rooms',
          inventory: 'Inventory overview',
          activeReservations: 'Active reservations',
          channels: 'Across all channels',
          arrivals: 'Arrivals today',
          arrivalsHint: 'Guests checking in',
          departures: 'Departures today',
          departuresHint: 'Planned check-outs',
          liveActivity: 'Live activity',
          activityHint: 'Front desk movements for the next 6 hours.',
          updated: 'Awaiting live data',
          checkinsScheduled: 'Check-ins scheduled',
          checkoutsScheduled: 'Check-outs scheduled',
          guestsOnProperty: 'Guests on property',
          autosync: 'Auto-sync with reservations',
          quickActions: 'Quick actions',
          quickHint: 'Shortcut to daily workflows.',
          newReservation: 'New reservation',
          manageRooms: 'Manage rooms',
          guestProfiles: 'Guest profiles',
          viewReports: 'View reports',
          go: 'Go',
          loading: 'Loading...',
        };

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardStats = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/dashboard', {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch dashboard stats');
        }

        const data = await response.json();
        if (isMounted) {
          setStats(data.stats);
          setLastUpdated(new Date());
        }
      } catch (error) {
        console.error('Dashboard stats error:', error);
        if (isMounted) {
          setStats(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardStats();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg text-slate-600">{copy.loading}</div>
      </div>
    );
  }

  const hasStats = Boolean(stats);
  const occupancyValue =
    stats && stats.totalRooms > 0
      ? (stats.occupiedRooms / stats.totalRooms) * 100
      : 0;
  const occupancyRate = hasStats
    ? new Intl.NumberFormat(locale, {
        maximumFractionDigits: 1,
      }).format(occupancyValue)
    : emptyValue;
  const occupancyLabel = hasStats ? `${occupancyRate}%` : emptyValue;
  const occupiedLabel = hasStats ? stats?.occupiedRooms ?? emptyValue : emptyValue;
  const vacantLabel = hasStats ? stats?.vacantRooms ?? emptyValue : emptyValue;
  const updatedLabel = lastUpdated
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(lastUpdated)
    : copy.updated;

  return (
    <Layout user={user}>
      <div className="space-y-8">
        <section className="surface-card rounded-3xl p-6 sm:p-8 fade-up">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-violet-700">
                <IconSpark className="h-4 w-4" />
                {copy.pulse}
              </p>
              <h1 className="font-display text-3xl text-slate-900 sm:text-4xl">
                {copy.heroTitle}
              </h1>
              <p className="text-sm text-slate-500">{copy.heroSubtitle}</p>
            </div>
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>{copy.occupancyToday}</span>
                <span className="font-semibold text-slate-700">
                  {occupancyLabel}
                </span>
              </div>
              <div className="mt-3 h-3 w-full rounded-full bg-slate-100">
                <div
                  className="h-3 rounded-full bg-violet-500"
                  style={{ width: `${occupancyValue}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {occupiedLabel} {copy.occupied}
                </span>
                <span>
                  {vacantLabel} {copy.available}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: copy.totalRooms,
              value: stats?.totalRooms,
              hint: copy.inventory,
              icon: IconRoom,
              tone: 'text-violet-700',
              bg: 'bg-violet-50',
            },
            {
              label: copy.activeReservations,
              value: stats?.totalReservations,
              hint: copy.channels,
              icon: IconCalendar,
              tone: 'text-sky-700',
              bg: 'bg-sky-50',
            },
            {
              label: copy.arrivals,
              value: stats?.checkedInToday,
              hint: copy.arrivalsHint,
              icon: IconCheckIn,
              tone: 'text-amber-700',
              bg: 'bg-amber-50',
            },
            {
              label: copy.departures,
              value: stats?.checkingOutToday,
              hint: copy.departuresHint,
              icon: IconCheckOut,
              tone: 'text-slate-700',
              bg: 'bg-slate-100',
            },
          ].map((card, index) => {
            const cardValue = hasStats ? card.value ?? emptyValue : emptyValue;
            return (
              <div
                key={card.label}
                className={`surface-panel rounded-2xl p-5 fade-up fade-up-delay-${index + 1}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      {card.label}
                    </p>
                    <p className="mt-3 text-3xl font-semibold text-slate-900">
                      {cardValue}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">{card.hint}</p>
                  </div>
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.bg} ${card.tone}`}
                  >
                    <card.icon className="h-6 w-6" />
                  </span>
                </div>
              </div>
            );
          })}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="surface-panel rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl text-slate-900">
                  {copy.liveActivity}
                </h3>
                <p className="text-sm text-slate-500">{copy.activityHint}</p>
              </div>
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500">
                {updatedLabel}
              </span>
            </div>
            <div className="mt-6 space-y-4">
              {[
                {
                  title: copy.checkinsScheduled,
                  value: stats?.checkedInToday,
                  icon: IconCheckIn,
                  tone: 'text-emerald-700',
                  bg: 'bg-emerald-50',
                },
                {
                  title: copy.checkoutsScheduled,
                  value: stats?.checkingOutToday,
                  icon: IconCheckOut,
                  tone: 'text-sky-700',
                  bg: 'bg-sky-50',
                },
                {
                  title: copy.guestsOnProperty,
                  value: stats?.totalGuests,
                  icon: IconGuests,
                  tone: 'text-amber-700',
                  bg: 'bg-amber-50',
                },
              ].map((item) => {
                const itemValue = hasStats ? item.value ?? emptyValue : emptyValue;
                return (
                  <div
                    key={item.title}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-2xl ${item.bg} ${item.tone}`}
                      >
                        <item.icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500">{copy.autosync}</p>
                      </div>
                    </div>
                    <span className="text-xl font-semibold text-slate-900">
                      {itemValue}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="surface-panel rounded-2xl p-6">
            <h3 className="font-display text-xl text-slate-900">
              {copy.quickActions}
            </h3>
            <p className="mt-1 text-sm text-slate-500">{copy.quickHint}</p>
            <div className="mt-6 grid gap-3">
              {[
                {
                  label: copy.newReservation,
                  href: '/reservations/new',
                  tone: 'bg-violet-600 hover:bg-violet-700',
                },
                {
                  label: copy.manageRooms,
                  href: '/rooms',
                  tone: 'bg-indigo-500 hover:bg-indigo-400',
                },
                {
                  label: copy.guestProfiles,
                  href: '/guests',
                  tone: 'bg-amber-500 hover:bg-amber-600',
                },
                {
                  label: copy.viewReports,
                  href: '/reports',
                  tone: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
                },
              ].map((action) => (
                <a
                  key={action.label}
                  href={action.href}
                  className={`flex items-center justify-between rounded-2xl px-5 py-4 text-sm font-semibold text-white shadow-sm transition ${action.tone}`}
                >
                  <span>{action.label}</span>
                  <span className="text-xs uppercase tracking-[0.2em] opacity-80">
                    {copy.go}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
