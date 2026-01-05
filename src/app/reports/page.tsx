'use client';

import { useEffect, useMemo, useState } from 'react';
import Layout from '@/components/Layout';
import {
  IconCalendar,
  IconCheckIn,
  IconCheckOut,
  IconGuests,
  IconRefresh,
  IconReports,
  IconRoom,
  IconSpark,
} from '@/components/Icons';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useLanguage } from '@/contexts/LanguageContext';

type ReportRange = 'today' | 'week' | 'month' | 'year';

interface ReportStats {
  totalRooms: number;
  occupiedRooms: number;
  vacantRooms: number;
  maintenanceRooms: number;
  totalReservations: number;
  totalRevenue: number;
  averageStay: number;
  checkedInToday: number;
  checkingOutToday: number;
  totalGuests: number;
}

interface ReportsResponse {
  range: {
    preset: ReportRange;
    start: string;
    end: string;
    generatedAt: string;
  };
  stats: ReportStats;
}

export default function ReportsPage() {
  const [range, setRange] = useState<ReportRange>('month');
  const [data, setData] = useState<ReportsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const user = undefined;
  const { currency } = useCurrency();
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const emptyValue = '--';

  const copy =
    language === 'ar'
      ? {
          title: 'التقارير',
          headline: 'رؤية واضحة لأداء الفندق.',
          subtitle: 'تابع الحجوزات والإيرادات ونسب الإشغال حسب الفترة.',
          rangeToday: 'اليوم',
          rangeWeek: '7 أيام',
          rangeMonth: 'هذا الشهر',
          rangeYear: 'هذا العام',
          refresh: 'تحديث',
          period: 'فترة التقرير',
          updated: 'آخر تحديث',
          loading: 'جاري تحميل التقارير...',
          error: 'تعذر تحميل التقارير.',
          totalReservations: 'إجمالي الحجوزات',
          totalRevenue: 'إجمالي الإيرادات',
          avgStay: 'متوسط مدة الإقامة',
          nights: 'ليالٍ',
          currentOccupancy: 'الإشغال الحالي',
          roomsLabel: 'غرف',
          todayPulse: 'ملخص اليوم',
          todayHint: 'الوصول والمغادرة حسب التاريخ والحالة.',
          arrivalsToday: 'وصول اليوم',
          departuresToday: 'مغادرة اليوم',
          guestsOnProperty: 'الضيوف في الفندق',
          roomsStatus: 'حالة الغرف',
          roomsStatusHint: 'المخزون الحالي حسب حالة الغرفة.',
          roomsTotal: 'إجمالي الغرف',
          roomsVacant: 'متاحة',
          roomsOccupied: 'مشغولة',
          roomsMaintenance: 'صيانة',
          empty: 'لا توجد بيانات لهذه الفترة.',
        }
      : {
          title: 'Reports',
          headline: 'Performance insights across your hotel.',
          subtitle:
            'Track reservations, revenue, and occupancy trends by date range.',
          rangeToday: 'Today',
          rangeWeek: '7 days',
          rangeMonth: 'This month',
          rangeYear: 'This year',
          refresh: 'Refresh',
          period: 'Reporting period',
          updated: 'Updated',
          loading: 'Loading reports...',
          error: 'Unable to load reports.',
          totalReservations: 'Total reservations',
          totalRevenue: 'Total revenue',
          avgStay: 'Average stay',
          nights: 'nights',
          currentOccupancy: 'Current occupancy',
          roomsLabel: 'rooms',
          todayPulse: 'Today at a glance',
          todayHint: 'Arrivals and departures filtered by status.',
          arrivalsToday: 'Arrivals today',
          departuresToday: 'Departures today',
          guestsOnProperty: 'Guests on property',
          roomsStatus: 'Room status',
          roomsStatusHint: 'Live inventory by room condition.',
          roomsTotal: 'Total rooms',
          roomsVacant: 'Vacant',
          roomsOccupied: 'Occupied',
          roomsMaintenance: 'Maintenance',
          empty: 'No data available for this period.',
        };

  const rangeOptions = useMemo(
    () => [
      { id: 'today' as const, label: copy.rangeToday },
      { id: 'week' as const, label: copy.rangeWeek },
      { id: 'month' as const, label: copy.rangeMonth },
      { id: 'year' as const, label: copy.rangeYear },
    ],
    [copy]
  );

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const fetchReports = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`/api/reports?range=${range}`, {
          credentials: 'include',
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error('Failed to load reports');
        }
        const payload = (await response.json()) as ReportsResponse;
        if (isMounted) {
          setData(payload);
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError' && isMounted) {
          setError(copy.error);
          setData(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchReports();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [range, refreshKey, copy.error]);

  const formatNumber = (value?: number | null, maximumFractionDigits = 0) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return emptyValue;
    }
    return new Intl.NumberFormat(locale, { maximumFractionDigits }).format(value);
  };

  const formatCurrency = (value?: number | null) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return emptyValue;
    }
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (value?: string | null) => {
    if (!value) return emptyValue;
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
      new Date(value)
    );
  };

  const formatDateTime = (value?: string | null) => {
    if (!value) return emptyValue;
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  };

  const stats = data?.stats;
  const occupancyValue =
    stats && stats.totalRooms > 0
      ? (stats.occupiedRooms / stats.totalRooms) * 100
      : 0;
  const occupancyLabel =
    stats && stats.totalRooms > 0
      ? `${formatNumber(occupancyValue, 1)}%`
      : emptyValue;

  if (loading) {
    return (
      <Layout user={user}>
        <div className="flex h-64 items-center justify-center text-lg text-slate-600">
          {copy.loading}
        </div>
      </Layout>
    );
  }

  return (
    <Layout user={user}>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              {copy.title}
            </p>
            <h1 className="font-display text-3xl text-slate-900">
              {copy.headline}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{copy.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white/80 p-1">
              {rangeOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setRange(option.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    range === option.id
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-500 transition hover:text-slate-900"
            >
              <IconRefresh className="h-4 w-4" />
              {copy.refresh}
            </button>
          </div>
        </div>

        <div className="surface-panel rounded-2xl px-5 py-4">
          <div className="flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <IconCalendar className="h-4 w-4 text-violet-500" />
              <span>{copy.period}</span>
              <span className="font-semibold text-slate-700">
                {data ? `${formatDate(data.range.start)} - ${formatDate(data.range.end)}` : emptyValue}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <IconSpark className="h-4 w-4 text-violet-500" />
              <span>
                {copy.updated} {data ? formatDateTime(data.range.generatedAt) : emptyValue}
              </span>
            </div>
          </div>
        </div>

        {error ? (
          <div className="surface-panel rounded-2xl border border-rose-100 bg-rose-50 px-5 py-4 text-sm text-rose-600">
            {error}
          </div>
        ) : null}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: copy.totalReservations,
              value: formatNumber(stats?.totalReservations),
              icon: IconReports,
              tone: 'text-violet-700',
              bg: 'bg-violet-50',
            },
            {
              label: copy.totalRevenue,
              value: formatCurrency(stats?.totalRevenue),
              icon: IconSpark,
              tone: 'text-emerald-700',
              bg: 'bg-emerald-50',
            },
            {
              label: copy.avgStay,
              value:
                stats && stats.totalReservations > 0
                  ? `${formatNumber(stats.averageStay, 1)} ${copy.nights}`
                  : emptyValue,
              icon: IconCalendar,
              tone: 'text-amber-700',
              bg: 'bg-amber-50',
            },
            {
              label: copy.currentOccupancy,
              value: occupancyLabel,
              icon: IconRoom,
              tone: 'text-slate-700',
              bg: 'bg-slate-100',
              footer: (
                <div className="mt-3 h-2 w-full rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-violet-500"
                    style={{ width: `${occupancyValue}%` }}
                  />
                </div>
              ),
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
              {card.footer}
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="surface-panel rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl text-slate-900">
                  {copy.todayPulse}
                </h3>
                <p className="text-sm text-slate-500">{copy.todayHint}</p>
              </div>
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500">
                {occupancyLabel}
              </span>
            </div>
            <div className="mt-6 space-y-4">
              {[
                {
                  label: copy.arrivalsToday,
                  value: formatNumber(stats?.checkedInToday),
                  icon: IconCheckIn,
                  tone: 'text-emerald-700',
                  bg: 'bg-emerald-50',
                },
                {
                  label: copy.departuresToday,
                  value: formatNumber(stats?.checkingOutToday),
                  icon: IconCheckOut,
                  tone: 'text-sky-700',
                  bg: 'bg-sky-50',
                },
                {
                  label: copy.guestsOnProperty,
                  value: formatNumber(stats?.totalGuests),
                  icon: IconGuests,
                  tone: 'text-amber-700',
                  bg: 'bg-amber-50',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-2xl ${item.bg} ${item.tone}`}
                    >
                      <item.icon className="h-5 w-5" />
                    </span>
                    <p className="text-sm font-medium text-slate-800">
                      {item.label}
                    </p>
                  </div>
                  <span className="text-xl font-semibold text-slate-900">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-panel rounded-2xl p-6">
            <div>
              <h3 className="font-display text-xl text-slate-900">
                {copy.roomsStatus}
              </h3>
              <p className="text-sm text-slate-500">{copy.roomsStatusHint}</p>
            </div>
            <div className="mt-6 space-y-4">
              {[
                {
                  label: copy.roomsTotal,
                  count: stats?.totalRooms ?? 0,
                  color: 'bg-slate-200',
                  tone: 'text-slate-700',
                },
                {
                  label: copy.roomsVacant,
                  count: stats?.vacantRooms ?? 0,
                  color: 'bg-emerald-400',
                  tone: 'text-emerald-700',
                },
                {
                  label: copy.roomsOccupied,
                  count: stats?.occupiedRooms ?? 0,
                  color: 'bg-sky-400',
                  tone: 'text-sky-700',
                },
                {
                  label: copy.roomsMaintenance,
                  count: stats?.maintenanceRooms ?? 0,
                  color: 'bg-amber-400',
                  tone: 'text-amber-700',
                },
              ].map((item) => {
                const total = stats?.totalRooms || 0;
                const width = total > 0 ? (item.count / total) * 100 : 0;
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">
                        {item.label}
                      </span>
                      <span className={`font-semibold ${item.tone}`}>
                        {formatNumber(stats ? item.count : null)}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-slate-100">
                      <div
                        className={`h-2 rounded-full ${item.color}`}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {!stats && !error ? (
          <div className="surface-panel rounded-2xl px-5 py-6 text-center text-sm text-slate-500">
            {copy.empty}
          </div>
        ) : null}
      </div>
    </Layout>
  );
}
