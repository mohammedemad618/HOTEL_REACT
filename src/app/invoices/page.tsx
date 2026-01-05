'use client';

import { useEffect, useMemo, useState } from 'react';
import Layout from '@/components/Layout';
import Link from 'next/link';
import {
  IconFilter,
  IconPrinter,
  IconReceipt,
  IconSearch,
} from '@/components/Icons';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface Reservation {
  _id: string;
  guestId?: {
    _id: string;
    name: string;
    contactInfo?: {
      phone?: string;
      email?: string;
    };
  };
  roomId?: {
    _id: string;
    number: string;
    type: string;
    pricePerNight?: number;
  };
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  status: string;
  totalPrice?: number;
  notes?: string;
  createdBy?: {
    name: string;
  };
  createdAt?: string;
}

type InvoiceStatus = 'paid' | 'open' | 'cancelled';
type StatusFilter = 'all' | InvoiceStatus;

const calculateNights = (checkIn: string, checkOut: string) => {
  const start = new Date(checkIn).getTime();
  const end = new Date(checkOut).getTime();
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
};

const invoiceIdFor = (reservation: Reservation) =>
  `INV-${reservation._id.slice(-6).toUpperCase()}`;

export default function InvoicesPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Manager', role: 'manager' });
  const { currency } = useCurrency();
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const isRtl = language === 'ar';

  const copy =
    language === 'ar'
      ? {
          title: 'الفواتير',
          heading: 'مركز الفواتير',
          subtitle: 'أنشئ فواتير احترافية واطبعها عند الحاجة.',
          summary: 'ملخص الفواتير',
          invoiceList: 'قائمة الفواتير',
          previewTitle: 'معاينة الفاتورة',
          searchPlaceholder:
            'ابحث باسم الضيف، رقم الغرفة، أو رقم الفاتورة...',
          filters: 'الفلاتر',
          status: 'الحالة',
          all: 'الكل',
          paid: 'مدفوعة',
          open: 'مستحقة',
          cancelled: 'ملغاة',
          totalInvoices: 'إجمالي الفواتير',
          paidInvoices: 'فواتير مدفوعة',
          openInvoices: 'فواتير مستحقة',
          revenue: 'إجمالي الإيرادات',
          invoiceId: 'رقم الفاتورة',
          issued: 'تاريخ الإصدار',
          due: 'تاريخ الاستحقاق',
          guest: 'الضيف',
          room: 'الغرفة',
          stay: 'الإقامة',
          nights: 'عدد الليالي',
          rate: 'سعر الليلة',
          amount: 'المبلغ',
          subtotal: 'الإجمالي الفرعي',
          tax: 'الضريبة',
          total: 'الإجمالي',
          balance: 'المبلغ المستحق',
          paidLabel: 'تم السداد',
          contact: 'بيانات التواصل',
          phone: 'الهاتف',
          email: 'البريد الإلكتروني',
          issuedBy: 'أصدر بواسطة',
          notes: 'ملاحظات',
          noNotes: 'لا توجد ملاحظات',
          noContact: 'غير متوفر',
          noInvoices: 'لا توجد فواتير',
          noInvoicesSubtitle:
            'أضف حجوزات لبدء إنشاء فواتير قابلة للطباعة.',
          selectInvoice: 'اختر فاتورة للمعاينة',
          print: 'طباعة',
          preview: 'معاينة',
          createReservation: 'حجز جديد',
          invoice: 'فاتورة',
          lineItem: 'تفاصيل الإقامة',
          issueDate: 'تاريخ الإصدار',
          dueDate: 'تاريخ الاستحقاق',
          showing: (filtered: number, total: number) =>
            `عرض ${filtered} من ${total} فاتورة`,
          unknownGuest: 'ضيف غير معروف',
        }
      : {
          title: 'Invoices',
          heading: 'Invoice center',
          subtitle: 'Create professional invoices and print them on demand.',
          summary: 'Invoice summary',
          invoiceList: 'Invoice list',
          previewTitle: 'Invoice preview',
          searchPlaceholder: 'Search by guest, room, or invoice ID...',
          filters: 'Filters',
          status: 'Status',
          all: 'All',
          paid: 'Paid',
          open: 'Open',
          cancelled: 'Cancelled',
          totalInvoices: 'Total invoices',
          paidInvoices: 'Paid invoices',
          openInvoices: 'Open invoices',
          revenue: 'Total revenue',
          invoiceId: 'Invoice ID',
          issued: 'Issued',
          due: 'Due',
          guest: 'Guest',
          room: 'Room',
          stay: 'Stay',
          nights: 'Nights',
          rate: 'Nightly rate',
          amount: 'Amount',
          subtotal: 'Subtotal',
          tax: 'Tax',
          total: 'Total',
          balance: 'Balance due',
          paidLabel: 'Paid in full',
          contact: 'Contact',
          phone: 'Phone',
          email: 'Email',
          issuedBy: 'Issued by',
          notes: 'Notes',
          noNotes: 'No notes provided.',
          noContact: 'No contact info',
          noInvoices: 'No invoices found',
          noInvoicesSubtitle:
            'Create reservations to start generating printable invoices.',
          selectInvoice: 'Select an invoice to preview',
          print: 'Print',
          preview: 'Preview',
          createReservation: 'New reservation',
          invoice: 'Invoice',
          lineItem: 'Stay details',
          issueDate: 'Issue date',
          dueDate: 'Due date',
          showing: (filtered: number, total: number) =>
            `Showing ${filtered} of ${total} invoices`,
          unknownGuest: 'Unknown guest',
        };

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/reservations', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setReservations(data.reservations || []);
      }
    } catch (error) {
      console.error('Error fetching reservations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInvoiceStatus = (reservation: Reservation): InvoiceStatus => {
    if (reservation.status === 'checked_out') return 'paid';
    if (reservation.status === 'cancelled') return 'cancelled';
    return 'open';
  };

  const statusLabel = (status: InvoiceStatus) => {
    if (status === 'paid') return copy.paid;
    if (status === 'cancelled') return copy.cancelled;
    return copy.open;
  };

  const statusTone = (status: InvoiceStatus) => {
    if (status === 'paid') {
      return 'border-emerald-100 bg-emerald-50 text-emerald-700';
    }
    if (status === 'cancelled') {
      return 'border-rose-100 bg-rose-50 text-rose-600';
    }
    return 'border-amber-100 bg-amber-50 text-amber-700';
  };

  const formatDate = (date?: string) => {
    if (!date) return '-';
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

  const getInvoiceValues = (reservation?: Reservation) => {
    if (!reservation) return null;
    const nights = calculateNights(
      reservation.checkInDate,
      reservation.checkOutDate
    );
    const rate =
      reservation.roomId?.pricePerNight ||
      (reservation.totalPrice ? reservation.totalPrice / nights : undefined);
    const subtotal =
      reservation.totalPrice ||
      (rate !== undefined ? rate * nights : undefined);
    const tax = subtotal !== undefined ? subtotal * 0 : undefined;
    const total =
      subtotal !== undefined ? subtotal + (tax || 0) : undefined;
    return { nights, rate, subtotal, tax, total };
  };
  const filteredReservations = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return reservations.filter((reservation) => {
      const invoiceId = invoiceIdFor(reservation).toLowerCase();
      const guest = reservation.guestId?.name?.toLowerCase() || '';
      const room = reservation.roomId?.number?.toString().toLowerCase() || '';
      const status = getInvoiceStatus(reservation);
      const matchesStatus =
        statusFilter === 'all' || status === statusFilter;

      if (!matchesStatus) return false;
      if (!term) return true;

      return (
        invoiceId.includes(term) ||
        guest.includes(term) ||
        room.includes(term)
      );
    });
  }, [reservations, searchTerm, statusFilter]);

  const selectedReservation = useMemo(() => {
    if (!filteredReservations.length) return null;
    return (
      filteredReservations.find(
        (reservation) => reservation._id === selectedId
      ) || filteredReservations[0]
    );
  }, [filteredReservations, selectedId]);

  useEffect(() => {
    if (
      selectedReservation &&
      selectedReservation._id !== selectedId
    ) {
      setSelectedId(selectedReservation._id);
    }
  }, [selectedReservation, selectedId]);

  const summary = reservations.reduce(
    (acc, reservation) => {
      const status = getInvoiceStatus(reservation);
      if (status === 'paid') acc.paid += 1;
      if (status === 'open') acc.open += 1;
      const values = getInvoiceValues(reservation);
      if (values?.total !== undefined) {
        acc.revenue += values.total;
      }
      return acc;
    },
    { total: reservations.length, paid: 0, open: 0, revenue: 0 }
  );

  const handlePrint = (reservation?: Reservation | null) => {
    if (!reservation) return;
    setSelectedId(reservation._id);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => window.print());
    });
  };

  if (loading) {
    return (
      <Layout user={user}>
        <div className="flex h-64 items-center justify-center">
          <div className="text-lg text-slate-600">
            {language === 'ar' ? 'جارٍ تحميل الفواتير...' : 'Loading invoices...'}
          </div>
        </div>
      </Layout>
    );
  }

  const invoiceValues = getInvoiceValues(selectedReservation || undefined);
  const invoiceStatus = selectedReservation
    ? getInvoiceStatus(selectedReservation)
    : 'open';
  const issueDate =
    selectedReservation?.createdAt || selectedReservation?.checkInDate;
  const dueDate = selectedReservation?.checkOutDate;

  return (
    <Layout user={user}>
      <div className="space-y-8">
        <div className="no-print flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              {copy.title}
            </p>
            <h1 className="font-display text-3xl text-slate-900">
              {copy.heading}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{copy.subtitle}</p>
          </div>
          <Link
            href="/reservations/new"
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            <IconReceipt className="h-4 w-4" />
            {copy.createReservation}
          </Link>
        </div>

        <div className="no-print surface-panel rounded-2xl p-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
            <div className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-500">
              <IconSearch className="h-4 w-4" />
              <input
                type="search"
                placeholder={copy.searchPlaceholder}
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-500">
                <IconFilter className="h-4 w-4" />
                {copy.filters}
              </span>
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-600"
              >
                <option value="all">{copy.all}</option>
                <option value="open">{copy.open}</option>
                <option value="paid">{copy.paid}</option>
                <option value="cancelled">{copy.cancelled}</option>
              </select>
              <span className="rounded-full border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-500">
                {copy.showing(filteredReservations.length, reservations.length)}
              </span>
            </div>
          </div>
        </div>

        <div className="no-print grid gap-4 md:grid-cols-4">
          {[
            {
              label: copy.totalInvoices,
              value: summary.total,
              tone: 'text-slate-900',
            },
            {
              label: copy.paidInvoices,
              value: summary.paid,
              tone: 'text-emerald-500',
            },
            {
              label: copy.openInvoices,
              value: summary.open,
              tone: 'text-amber-500',
            },
            {
              label: copy.revenue,
              value: formatCurrency(summary.revenue),
              tone: 'text-indigo-500',
            },
          ].map((item) => (
            <div key={item.label} className="surface-panel rounded-2xl p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {item.label}
              </p>
              <p className={`mt-3 text-2xl font-semibold ${item.tone}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="invoice-grid grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="no-print surface-panel rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200/60 px-6 py-4">
              <h2 className="text-sm font-semibold text-slate-900">
                {copy.invoiceList}
              </h2>
              <span className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs text-slate-500">
                {filteredReservations.length}
              </span>
            </div>
            {filteredReservations.length === 0 ? (
              <div className="p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-500">
                  <IconReceipt className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {copy.noInvoices}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {copy.noInvoicesSubtitle}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200/60 text-sm">
                  <thead className="bg-slate-50/60 text-xs uppercase tracking-[0.2em] text-slate-400">
                    <tr>
                      <th
                        className={`px-6 py-4 font-semibold ${
                          isRtl ? 'text-right' : 'text-left'
                        }`}
                      >
                        {copy.invoiceId}
                      </th>
                      <th
                        className={`px-6 py-4 font-semibold ${
                          isRtl ? 'text-right' : 'text-left'
                        }`}
                      >
                        {copy.guest}
                      </th>
                      <th
                        className={`px-6 py-4 font-semibold ${
                          isRtl ? 'text-right' : 'text-left'
                        }`}
                      >
                        {copy.stay}
                      </th>
                      <th
                        className={`px-6 py-4 font-semibold ${
                          isRtl ? 'text-right' : 'text-left'
                        }`}
                      >
                        {copy.total}
                      </th>
                      <th
                        className={`px-6 py-4 font-semibold ${
                          isRtl ? 'text-right' : 'text-left'
                        }`}
                      >
                        {copy.status}
                      </th>
                      <th
                        className={`px-6 py-4 font-semibold ${
                          isRtl ? 'text-left' : 'text-right'
                        }`}
                      >
                        {copy.preview}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60">
                    {filteredReservations.map((reservation) => {
                      const invoiceStatus = getInvoiceStatus(reservation);
                      const values = getInvoiceValues(reservation);
                      const selected = reservation._id === selectedId;
                      const guestName =
                        reservation.guestId?.name || copy.unknownGuest;
                      const stayLabel = reservation.roomId?.number
                        ? `${copy.room} ${reservation.roomId.number}`
                        : copy.room;
                      return (
                        <tr
                          key={reservation._id}
                          className={`transition ${
                            selected
                              ? 'bg-indigo-500/10'
                              : 'hover:bg-white/5'
                          }`}
                          onClick={() => setSelectedId(reservation._id)}
                        >
                          <td
                            className={`px-6 py-4 ${
                              isRtl ? 'text-right' : 'text-left'
                            }`}
                          >
                            <div className="text-sm font-semibold text-slate-900">
                              {invoiceIdFor(reservation)}
                            </div>
                            <div className="text-xs text-slate-500">
                              {formatDate(
                                reservation.createdAt ||
                                  reservation.checkInDate
                              )}
                            </div>
                          </td>
                          <td
                            className={`px-6 py-4 ${
                              isRtl ? 'text-right' : 'text-left'
                            }`}
                          >
                            <div className="text-sm font-semibold text-slate-900">
                              {guestName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {reservation.guestId?.contactInfo?.phone ||
                                reservation.guestId?.contactInfo?.email ||
                                copy.noContact}
                            </div>
                          </td>
                          <td
                            className={`px-6 py-4 ${
                              isRtl ? 'text-right' : 'text-left'
                            }`}
                          >
                            <div className="text-sm font-semibold text-slate-900">
                              {stayLabel}
                            </div>
                            <div className="text-xs text-slate-500">
                              {formatDate(reservation.checkInDate)} -{' '}
                              {formatDate(reservation.checkOutDate)}
                            </div>
                          </td>
                          <td
                            className={`px-6 py-4 ${
                              isRtl ? 'text-right' : 'text-left'
                            }`}
                          >
                            <div className="text-sm font-semibold text-slate-900">
                              {formatCurrency(values?.total)}
                            </div>
                          </td>
                          <td
                            className={`px-6 py-4 ${
                              isRtl ? 'text-right' : 'text-left'
                            }`}
                          >
                            <span
                              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${statusTone(
                                invoiceStatus
                              )}`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {statusLabel(invoiceStatus)}
                            </span>
                          </td>
                          <td
                            className={`px-6 py-4 ${
                              isRtl ? 'text-left' : 'text-right'
                            }`}
                          >
                            <div
                              className={`flex flex-wrap items-center gap-2 ${
                                isRtl ? 'justify-start' : 'justify-end'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setSelectedId(reservation._id);
                                }}
                                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-white"
                              >
                                {copy.preview}
                              </button>
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  handlePrint(reservation);
                                }}
                                className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-100"
                              >
                                <IconPrinter className="h-3.5 w-3.5" />
                                {copy.print}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="invoice-wrap surface-panel rounded-3xl p-6">
            <div className="no-print flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  {copy.previewTitle}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedReservation
                    ? invoiceIdFor(selectedReservation)
                    : copy.selectInvoice}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handlePrint(selectedReservation)}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-600"
                disabled={!selectedReservation}
              >
                <IconPrinter className="h-4 w-4" />
                {copy.print}
              </button>
            </div>

            {selectedReservation ? (
              <div
                className="print-area invoice-paper mt-6 w-full rounded-3xl border border-[#e2e8f0] p-8 shadow-[0_18px_40px_-30px_rgba(15,23,42,0.35)]"
                dir={isRtl ? 'rtl' : 'ltr'}
              >
                <div className="flex flex-wrap items-start justify-between gap-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0f172a]">
                      <img
                        src="/LOGO.png"
                        alt="NIURA"
                        className="h-7 w-auto"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.3em] text-[#6366f1]">
                        NIURA SUITE
                      </p>
                      <h3 className="text-2xl font-semibold text-[#0f172a]">
                        {copy.invoice}
                      </h3>
                      <p className="text-xs invoice-muted">
                        NIURA Hospitality Suite
                      </p>
                    </div>
                  </div>
                  <div className={isRtl ? 'text-left' : 'text-right'}>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
                      {copy.invoiceId}
                    </p>
                    <p className="text-lg font-semibold text-[#0f172a]">
                      {invoiceIdFor(selectedReservation)}
                    </p>
                    <span
                      className={`mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${statusTone(
                        invoiceStatus
                      )}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {statusLabel(invoiceStatus)}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
                      {copy.guest}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#0f172a]">
                      {selectedReservation.guestId?.name || copy.unknownGuest}
                    </p>
                    <p className="text-xs invoice-muted">
                      {selectedReservation.guestId?.contactInfo?.phone ||
                        selectedReservation.guestId?.contactInfo?.email ||
                        copy.noContact}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
                      {copy.stay}
                    </p>
                    <p className="mt-2 text-sm text-[#0f172a]">
                      {formatDate(selectedReservation.checkInDate)} -{' '}
                      {formatDate(selectedReservation.checkOutDate)}
                    </p>
                    <p className="text-xs invoice-muted">
                      {copy.room}{' '}
                      {selectedReservation.roomId?.number ||
                        selectedReservation.roomId?._id ||
                        ''}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
                      {copy.issueDate}
                    </p>
                    <p className="mt-2 text-sm text-[#0f172a]">
                      {formatDate(issueDate)}
                    </p>
                    <p className="text-xs invoice-muted">
                      {copy.dueDate}: {formatDate(dueDate)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#e2e8f0]" />

                <div className="mt-6">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
                    {copy.lineItem}
                  </p>
                  <table className="mt-3 w-full text-sm">
                    <thead>
                      <tr className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
                        <th
                          className={`pb-3 ${
                            isRtl ? 'text-right' : 'text-left'
                          }`}
                        >
                          {copy.room}
                        </th>
                        <th className="pb-3 text-center">{copy.nights}</th>
                        <th className="pb-3 text-center">{copy.rate}</th>
                        <th
                          className={`pb-3 ${
                            isRtl ? 'text-left' : 'text-right'
                          }`}
                        >
                          {copy.amount}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-[#e2e8f0]">
                        <td className="py-4">
                          <div className="text-sm font-semibold text-[#0f172a]">
                            {copy.room}{' '}
                            {selectedReservation.roomId?.number ||
                              selectedReservation.roomId?._id ||
                              ''}
                          </div>
                          <div className="text-xs invoice-muted capitalize">
                            {selectedReservation.roomId?.type || '-'}
                          </div>
                        </td>
                        <td className="py-4 text-center text-[#0f172a]">
                          {invoiceValues?.nights || '-'}
                        </td>
                        <td className="py-4 text-center text-[#0f172a]">
                          {formatCurrency(invoiceValues?.rate)}
                        </td>
                        <td
                          className={`py-4 text-[#0f172a] ${
                            isRtl ? 'text-left' : 'text-right'
                          }`}
                        >
                          {formatCurrency(invoiceValues?.subtotal)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex flex-col items-end gap-2 text-sm">
                  <div className="flex w-full max-w-xs items-center justify-between text-[#64748b]">
                    <span>{copy.subtotal}</span>
                    <span>{formatCurrency(invoiceValues?.subtotal)}</span>
                  </div>
                  <div className="flex w-full max-w-xs items-center justify-between text-[#64748b]">
                    <span>{copy.tax} (0%)</span>
                    <span>{formatCurrency(invoiceValues?.tax)}</span>
                  </div>
                  <div className="flex w-full max-w-xs items-center justify-between text-lg font-semibold text-[#0f172a]">
                    <span>{copy.total}</span>
                    <span>{formatCurrency(invoiceValues?.total)}</span>
                  </div>
                  <div className="mt-2 flex w-full max-w-xs items-center justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-[#0f172a]">
                    <span>
                      {invoiceStatus === 'paid'
                        ? copy.paidLabel
                        : copy.balance}
                    </span>
                    <span>
                      {invoiceStatus === 'paid'
                        ? formatCurrency(0)
                        : formatCurrency(invoiceValues?.total)}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
                      {copy.notes}
                    </p>
                    <p className="mt-2 text-sm invoice-muted">
                      {selectedReservation.notes || copy.noNotes}
                    </p>
                  </div>
                  <div className={isRtl ? 'text-right' : 'text-right'}>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
                      {copy.issuedBy}
                    </p>
                    <p className="mt-2 text-sm text-[#0f172a]">
                      {selectedReservation.createdBy?.name || 'NIURA'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#e2e8f0] pt-4 text-xs invoice-muted">
                  {copy.contact}: {copy.phone}{' '}
                  {selectedReservation.guestId?.contactInfo?.phone ||
                    copy.noContact}{' '}
                  | {copy.email}{' '}
                  {selectedReservation.guestId?.contactInfo?.email ||
                    copy.noContact}
                </div>
              </div>
            ) : (
              <div className="no-print mt-6 rounded-2xl border border-dashed border-slate-200/60 p-6 text-center text-sm text-slate-500">
                {copy.selectInvoice}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

