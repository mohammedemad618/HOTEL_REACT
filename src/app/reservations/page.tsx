'use client';

import { useEffect, useMemo, useState } from 'react';
import Layout from '@/components/Layout';
import Link from 'next/link';
import {
  IconArrowUpDown,
  IconCalendar,
  IconCheckIn,
  IconCheckOut,
  IconFilter,
  IconGrid,
  IconList,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTrash,
} from '@/components/Icons';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface Reservation {
  _id: string;
  guestId: {
    _id: string;
    name: string;
    contactInfo: {
      phone?: string;
      email?: string;
    };
    vipStatus: string;
  };
  roomId: {
    _id: string;
    number: string;
    type: string;
  };
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  status: string;
  totalPrice?: number;
  createdBy: {
    name: string;
  };
  createdAt?: string;
}

type ViewMode = 'table' | 'cards';
type SortKey =
  | 'newest'
  | 'oldest'
  | 'checkin_soon'
  | 'checkout_soon'
  | 'price_high'
  | 'price_low';

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [actionState, setActionState] = useState<Record<string, string>>({});
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Manager', role: 'manager' });
  const { currency } = useCurrency();
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const isRtl = language === 'ar';

  const copy =
    language === 'ar'
      ? {
          title: 'الحجوزات',
          subtitle: 'تابع الحجوزات، الوصول والمغادرة بدقة.',
          control: 'إدارة الحجوزات',
          newReservation: 'حجز جديد',
          searchPlaceholder: 'ابحث بالاسم أو الغرفة أو رقم الحجز...',
          filters: 'فلاتر',
          dateFrom: 'من',
          dateTo: 'إلى',
          status: 'الحالة',
          sort: 'الترتيب',
          reset: 'إعادة تعيين',
          refresh: 'تحديث',
          export: 'تصدير CSV',
          all: 'الكل',
          confirmed: 'مؤكد',
          checkedIn: 'مسجل دخول',
          checkedOut: 'مسجل خروج',
          cancelled: 'ملغى',
          pending: 'قيد الانتظار',
          total: 'الإجمالي',
          guest: 'الضيف',
          room: 'الغرفة',
          checkIn: 'تسجيل الدخول',
          checkOut: 'تسجيل الخروج',
          price: 'السعر',
          action: 'إجراء',
          view: 'عرض التفاصيل',
          noContact: 'لا توجد معلومات اتصال',
          noReservations: 'لا توجد حجوزات',
          noReservationsSubtitle: 'لم يتم إنشاء أي حجز بعد.',
          createFirst: 'إنشاء أول حجز',
          loading: 'جاري تحميل الحجوزات...',
          showing: (filtered: number, total: number) =>
            `عرض ${filtered} من ${total} حجزًا`,
          newest: 'الأحدث',
          oldest: 'الأقدم',
          checkinSoon: 'أقرب وصول',
          checkoutSoon: 'أقرب مغادرة',
          priceHigh: 'السعر الأعلى',
          priceLow: 'السعر الأقل',
          quickActions: 'إجراءات سريعة',
          checkInGuest: 'تسجيل الدخول',
          checkOutGuest: 'تسجيل الخروج',
          cancelReservation: 'إلغاء الحجز',
          processing: 'جاري التنفيذ...',
          confirmCheckIn: 'هل تريد تسجيل دخول هذا الضيف؟',
          confirmCheckOut: 'هل تريد تسجيل خروج هذا الضيف؟',
          confirmCancel: 'هل أنت متأكد من إلغاء هذا الحجز؟',
          failedCheckIn: 'تعذر تسجيل الدخول',
          failedCheckOut: 'تعذر تسجيل الخروج',
          failedCancel: 'تعذر إلغاء الحجز',
          errorCheckIn: 'حدث خطأ أثناء تسجيل الدخول',
          errorCheckOut: 'حدث خطأ أثناء تسجيل الخروج',
          errorCancel: 'حدث خطأ أثناء إلغاء الحجز',
          viewTable: 'عرض جدول',
          viewCards: 'عرض بطاقات',
          guests: 'ضيوف',
          night: 'ليلة',
          vip: 'VIP',
        }
      : {
          title: 'Reservations',
          subtitle: 'Track arrivals, departures, and reservation status.',
          control: 'Booking control',
          newReservation: 'New reservation',
          searchPlaceholder: 'Search by name, room, or booking ID...',
          filters: 'Filters',
          dateFrom: 'From',
          dateTo: 'To',
          status: 'Status',
          sort: 'Sort',
          reset: 'Reset',
          refresh: 'Refresh',
          export: 'Export CSV',
          all: 'All',
          confirmed: 'Confirmed',
          checkedIn: 'Checked in',
          checkedOut: 'Checked out',
          cancelled: 'Cancelled',
          pending: 'Pending',
          total: 'Total',
          guest: 'Guest',
          room: 'Room',
          checkIn: 'Check in',
          checkOut: 'Check out',
          price: 'Price',
          action: 'Action',
          view: 'View details',
          noContact: 'No contact info',
          noReservations: 'No reservations found',
          noReservationsSubtitle: 'No reservations have been made yet.',
          createFirst: 'Create first reservation',
          loading: 'Loading reservations...',
          showing: (filtered: number, total: number) =>
            `Showing ${filtered} of ${total} reservations`,
          newest: 'Newest',
          oldest: 'Oldest',
          checkinSoon: 'Check-in soon',
          checkoutSoon: 'Check-out soon',
          priceHigh: 'Highest price',
          priceLow: 'Lowest price',
          quickActions: 'Quick actions',
          checkInGuest: 'Check in guest',
          checkOutGuest: 'Check out guest',
          cancelReservation: 'Cancel reservation',
          processing: 'Processing...',
          confirmCheckIn: 'Are you sure you want to check in this guest?',
          confirmCheckOut: 'Are you sure you want to check out this guest?',
          confirmCancel: 'Are you sure you want to cancel this reservation?',
          failedCheckIn: 'Failed to check in',
          failedCheckOut: 'Failed to check out',
          failedCancel: 'Failed to cancel reservation',
          errorCheckIn: 'An error occurred during check-in',
          errorCheckOut: 'An error occurred during check-out',
          errorCancel: 'An error occurred while cancelling',
          viewTable: 'Table view',
          viewCards: 'Card view',
          guests: 'guests',
          night: 'night',
          vip: 'VIP',
        };

  useEffect(() => {
    fetchReservations();
  }, [filter, startDate, endDate]);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = params.toString()
        ? `/api/reservations?${params.toString()}`
        : '/api/reservations';

      const response = await fetch(url, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setReservations(data.reservations);
      }
    } catch (error) {
      console.error('Error fetching reservations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredReservations = useMemo(() => {
    if (!searchTerm.trim()) return reservations;
    const term = searchTerm.trim().toLowerCase();
    return reservations.filter((reservation) => {
      const guest = reservation.guestId?.name?.toLowerCase() || '';
      const room = reservation.roomId?.number?.toString().toLowerCase() || '';
      const email = reservation.guestId?.contactInfo?.email?.toLowerCase() || '';
      const phone = reservation.guestId?.contactInfo?.phone?.toLowerCase() || '';
      const status = reservation.status?.toLowerCase() || '';
      const id = reservation._id?.toLowerCase() || '';
      return (
        guest.includes(term) ||
        room.includes(term) ||
        email.includes(term) ||
        phone.includes(term) ||
        status.includes(term) ||
        id.includes(term)
      );
    });
  }, [reservations, searchTerm]);

  const sortedReservations = useMemo(() => {
    const list = [...filteredReservations];
    const getTime = (value?: string) =>
      value ? new Date(value).getTime() : 0;

    switch (sortBy) {
      case 'oldest':
        return list.sort((a, b) =>
          getTime(a.createdAt || a.checkInDate) -
          getTime(b.createdAt || b.checkInDate)
        );
      case 'checkin_soon':
        return list.sort(
          (a, b) => getTime(a.checkInDate) - getTime(b.checkInDate)
        );
      case 'checkout_soon':
        return list.sort(
          (a, b) => getTime(a.checkOutDate) - getTime(b.checkOutDate)
        );
      case 'price_high':
        return list.sort(
          (a, b) => (b.totalPrice || 0) - (a.totalPrice || 0)
        );
      case 'price_low':
        return list.sort(
          (a, b) => (a.totalPrice || 0) - (b.totalPrice || 0)
        );
      case 'newest':
      default:
        return list.sort(
          (a, b) =>
            getTime(b.createdAt || b.checkInDate) -
            getTime(a.createdAt || a.checkInDate)
        );
    }
  }, [filteredReservations, sortBy]);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-sky-50 text-sky-700 border-sky-100';
      case 'checked_in':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'checked_out':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'cancelled':
        return 'bg-rose-50 text-rose-600 border-rose-100';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-100';
    }
  };

  const statusLabel = (status: string) => {
    if (status === 'confirmed') return copy.confirmed;
    if (status === 'checked_in') return copy.checkedIn;
    if (status === 'checked_out') return copy.checkedOut;
    if (status === 'cancelled') return copy.cancelled;
    if (status === 'pending') return copy.pending;
    return status.replace('_', ' ');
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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (value?: number) => {
    if (value === undefined || value === null) {
      return language === 'ar' ? 'غير متوفر' : 'N/A';
    }
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const resetFilters = () => {
    setFilter('all');
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
    setSortBy('newest');
  };

  const handleAction = async (
    reservationId: string,
    action: 'checkin' | 'checkout' | 'cancel'
  ) => {
    const confirmMessage =
      action === 'checkin'
        ? copy.confirmCheckIn
        : action === 'checkout'
        ? copy.confirmCheckOut
        : copy.confirmCancel;

    if (!confirm(confirmMessage)) return;

    setActionState((prev) => ({ ...prev, [reservationId]: action }));
    try {
      const url =
        action === 'checkin'
          ? `/api/reservations/${reservationId}/checkin`
          : action === 'checkout'
          ? `/api/reservations/${reservationId}/checkout`
          : `/api/reservations/${reservationId}`;

      const response = await fetch(url, {
        method: action === 'cancel' ? 'DELETE' : 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        await fetchReservations();
      } else {
        const error = await response.json();
        const fallback =
          action === 'checkin'
            ? copy.failedCheckIn
            : action === 'checkout'
            ? copy.failedCheckOut
            : copy.failedCancel;
        alert(error.error || fallback);
      }
    } catch (error) {
      console.error('Reservation action error:', error);
      const fallback =
        action === 'checkin'
          ? copy.errorCheckIn
          : action === 'checkout'
          ? copy.errorCheckOut
          : copy.errorCancel;
      alert(fallback);
    } finally {
      setActionState((prev) => {
        const next = { ...prev };
        delete next[reservationId];
        return next;
      });
    }
  };

  const exportCsv = () => {
    const headers = [
      copy.guest,
      copy.room,
      copy.checkIn,
      copy.checkOut,
      copy.status,
      copy.price,
    ];
    const rows = sortedReservations.map((reservation) => [
      reservation.guestId?.name || '',
      `${language === 'ar' ? 'غرفة' : 'Room'} ${reservation.roomId?.number}`,
      formatDate(reservation.checkInDate),
      formatDate(reservation.checkOutDate),
      statusLabel(reservation.status),
      formatCurrency(reservation.totalPrice),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reservations.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <Layout user={user}>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-slate-600">{copy.loading}</div>
        </div>
      </Layout>
    );
  }

  const filteredCount = sortedReservations.length;
  const totalCount = reservations.length;

  return (
    <Layout user={user}>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              {copy.title}
            </p>
            <h1 className="font-display text-3xl text-slate-900">
              {copy.control}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{copy.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <IconCalendar className="h-4 w-4" />
              {copy.export}
            </button>
            <button
              onClick={fetchReservations}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <IconRefresh className="h-4 w-4" />
              {copy.refresh}
            </button>
            <Link
              href="/reservations/new"
              className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700"
            >
              <IconPlus className="h-4 w-4" />
              {copy.newReservation}
            </Link>
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
            <div className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-500">
              <IconSearch className="h-4 w-4" />
              <input
                type="search"
                placeholder={copy.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-500">
                <IconFilter className="h-4 w-4" />
                {copy.filters}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-600"
                  aria-label={copy.dateFrom}
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-600"
                  aria-label={copy.dateTo}
                />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-600"
              >
                <option value="all">{copy.all}</option>
                <option value="confirmed">{copy.confirmed}</option>
                <option value="checked_in">{copy.checkedIn}</option>
                <option value="checked_out">{copy.checkedOut}</option>
                <option value="cancelled">{copy.cancelled}</option>
                <option value="pending">{copy.pending}</option>
              </select>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-500">
                  <IconArrowUpDown className="h-4 w-4" />
                  {copy.sort}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-600"
                >
                  <option value="newest">{copy.newest}</option>
                  <option value="oldest">{copy.oldest}</option>
                  <option value="checkin_soon">{copy.checkinSoon}</option>
                  <option value="checkout_soon">{copy.checkoutSoon}</option>
                  <option value="price_high">{copy.priceHigh}</option>
                  <option value="price_low">{copy.priceLow}</option>
                </select>
              </div>
              <button
                onClick={resetFilters}
                className="rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                {copy.reset}
              </button>
              <div className="flex items-center rounded-2xl border border-slate-200 bg-white/80 p-1 text-xs font-semibold text-slate-500">
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`rounded-xl px-2.5 py-1 transition ${
                    viewMode === 'table'
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500'
                  }`}
                  title={copy.viewTable}
                >
                  <IconList className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  className={`rounded-xl px-2.5 py-1 transition ${
                    viewMode === 'cards'
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500'
                  }`}
                  title={copy.viewCards}
                >
                  <IconGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            {
              label: copy.total,
              value: totalCount,
              tone: 'text-slate-900',
            },
            {
              label: copy.confirmed,
              value: reservations.filter((r) => r.status === 'confirmed').length,
              tone: 'text-sky-600',
            },
            {
              label: copy.checkedIn,
              value: reservations.filter((r) => r.status === 'checked_in')
                .length,
              tone: 'text-emerald-600',
            },
            {
              label: copy.checkedOut,
              value: reservations.filter((r) => r.status === 'checked_out')
                .length,
              tone: 'text-slate-600',
            },
          ].map((stat) => (
            <div key={stat.label} className="surface-panel rounded-2xl p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {stat.label}
              </p>
              <p className={`mt-3 text-2xl font-semibold ${stat.tone}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{copy.showing(filteredCount, totalCount)}</span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1">
            {copy.quickActions}
          </span>
        </div>

        {sortedReservations.length === 0 ? (
          <div className="surface-panel rounded-3xl p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-50 text-violet-600">
              <IconCalendar className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-semibold text-slate-900">
              {copy.noReservations}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {filter === 'all' && !searchTerm
                ? copy.noReservationsSubtitle
                : isRtl
                ? 'لا توجد نتائج مطابقة.'
                : 'No matching reservations found.'}
            </p>
            {filter === 'all' && !searchTerm && (
              <Link
                href="/reservations/new"
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700"
              >
                <IconPlus className="h-4 w-4" />
                {copy.createFirst}
              </Link>
            )}
          </div>
        ) : viewMode === 'table' ? (
          <div className="surface-panel rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50/70 text-xs uppercase tracking-[0.2em] text-slate-400">
                  <tr>
                    <th className={`px-6 py-4 font-semibold ${isRtl ? 'text-right' : 'text-left'}`}>
                      {copy.guest}
                    </th>
                    <th className={`px-6 py-4 font-semibold ${isRtl ? 'text-right' : 'text-left'}`}>
                      {copy.room}
                    </th>
                    <th className={`px-6 py-4 font-semibold ${isRtl ? 'text-right' : 'text-left'}`}>
                      {copy.checkIn}
                    </th>
                    <th className={`px-6 py-4 font-semibold ${isRtl ? 'text-right' : 'text-left'}`}>
                      {copy.checkOut}
                    </th>
                    <th className={`px-6 py-4 font-semibold ${isRtl ? 'text-right' : 'text-left'}`}>
                      {copy.status}
                    </th>
                    <th className={`px-6 py-4 font-semibold ${isRtl ? 'text-right' : 'text-left'}`}>
                      {copy.price}
                    </th>
                    <th className={`px-6 py-4 font-semibold ${isRtl ? 'text-right' : 'text-left'}`}>
                      {copy.action}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedReservations.map((reservation) => {
                    const activeAction = actionState[reservation._id];
                    return (
                      <tr
                        key={reservation._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className={`px-6 py-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                          <div className="text-sm font-semibold text-slate-900">
                            {reservation.guestId.name}
                            {reservation.guestId.vipStatus === 'vip' && (
                              <span className="ml-2 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-700">
                                {copy.vip}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">
                            {reservation.guestId.contactInfo.phone ||
                              reservation.guestId.contactInfo.email ||
                              copy.noContact}
                          </div>
                        </td>
                        <td className={`px-6 py-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                          <div className="text-sm font-semibold text-slate-900">
                            {language === 'ar' ? 'غرفة' : 'Room'}{' '}
                            {reservation.roomId.number}
                          </div>
                          <div className="text-xs capitalize text-slate-500">
                            {roomTypeLabel(reservation.roomId.type)}
                          </div>
                        </td>
                        <td className={`px-6 py-4 text-slate-700 ${isRtl ? 'text-right' : 'text-left'}`}>
                          {formatDate(reservation.checkInDate)}
                        </td>
                        <td className={`px-6 py-4 text-slate-700 ${isRtl ? 'text-right' : 'text-left'}`}>
                          {formatDate(reservation.checkOutDate)}
                        </td>
                        <td className={`px-6 py-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                          <span
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              reservation.status
                            )}`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {statusLabel(reservation.status)}
                          </span>
                        </td>
                        <td className={`px-6 py-4 text-slate-700 ${isRtl ? 'text-right' : 'text-left'}`}>
                          {formatCurrency(reservation.totalPrice)}
                        </td>
                        <td className={`px-6 py-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/reservations/${reservation._id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-700"
                            >
                              {copy.view}
                              <IconCalendar className="h-4 w-4" />
                            </Link>
                            {reservation.status === 'confirmed' && (
                              <button
                                onClick={() =>
                                  handleAction(reservation._id, 'checkin')
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                                disabled={!!activeAction}
                              >
                                <IconCheckIn className="h-3 w-3" />
                                {activeAction === 'checkin'
                                  ? copy.processing
                                  : copy.checkInGuest}
                              </button>
                            )}
                            {reservation.status === 'checked_in' && (
                              <button
                                onClick={() =>
                                  handleAction(reservation._id, 'checkout')
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700"
                                disabled={!!activeAction}
                              >
                                <IconCheckOut className="h-3 w-3" />
                                {activeAction === 'checkout'
                                  ? copy.processing
                                  : copy.checkOutGuest}
                              </button>
                            )}
                            {(reservation.status === 'confirmed' ||
                              reservation.status === 'pending') && (
                              <button
                                onClick={() =>
                                  handleAction(reservation._id, 'cancel')
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600"
                                disabled={!!activeAction}
                              >
                                <IconTrash className="h-3 w-3" />
                                {activeAction === 'cancel'
                                  ? copy.processing
                                  : copy.cancelReservation}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sortedReservations.map((reservation) => {
              const activeAction = actionState[reservation._id];
              return (
                <div
                  key={reservation._id}
                  className="surface-panel rounded-2xl p-5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                        {copy.room} {reservation.roomId.number}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold text-slate-900">
                        {reservation.guestId.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {roomTypeLabel(reservation.roomId.type)}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        reservation.status
                      )}`}
                    >
                      {statusLabel(reservation.status)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>{copy.checkIn}</span>
                      <span className="font-semibold text-slate-900">
                        {formatDate(reservation.checkInDate)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{copy.checkOut}</span>
                      <span className="font-semibold text-slate-900">
                        {formatDate(reservation.checkOutDate)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{copy.price}</span>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(reservation.totalPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/reservations/${reservation._id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-700"
                    >
                      {copy.view}
                      <IconCalendar className="h-4 w-4" />
                    </Link>
                    {reservation.status === 'confirmed' && (
                      <button
                        onClick={() =>
                          handleAction(reservation._id, 'checkin')
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                        disabled={!!activeAction}
                      >
                        <IconCheckIn className="h-3 w-3" />
                        {activeAction === 'checkin'
                          ? copy.processing
                          : copy.checkInGuest}
                      </button>
                    )}
                    {reservation.status === 'checked_in' && (
                      <button
                        onClick={() =>
                          handleAction(reservation._id, 'checkout')
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700"
                        disabled={!!activeAction}
                      >
                        <IconCheckOut className="h-3 w-3" />
                        {activeAction === 'checkout'
                          ? copy.processing
                          : copy.checkOutGuest}
                      </button>
                    )}
                    {(reservation.status === 'confirmed' ||
                      reservation.status === 'pending') && (
                      <button
                        onClick={() =>
                          handleAction(reservation._id, 'cancel')
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600"
                        disabled={!!activeAction}
                      >
                        <IconTrash className="h-3 w-3" />
                        {activeAction === 'cancel'
                          ? copy.processing
                          : copy.cancelReservation}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
