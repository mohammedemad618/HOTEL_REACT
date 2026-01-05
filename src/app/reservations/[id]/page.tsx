'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import {
  IconCalendar,
  IconCheckIn,
  IconCheckOut,
  IconChevronLeft,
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
    nationality?: string;
    vipStatus: string;
  };
  roomId: {
    _id: string;
    number: string;
    type: string;
    status: string;
  };
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  status: string;
  totalPrice?: number;
  notes?: string;
  createdBy: {
    name: string;
    username: string;
  };
  createdAt: string;
}

export default function ReservationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Receptionist', role: 'receptionist' });
  const { currency } = useCurrency();
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';

  const copy =
    language === 'ar'
      ? {
          back: 'العودة إلى الحجوزات',
          title: 'تفاصيل الحجز',
          bookingId: 'رقم الحجز',
          quickActions: 'إجراءات سريعة',
          checkIn: 'تسجيل دخول الضيف',
          checkOut: 'تسجيل خروج الضيف',
          cancel: 'إلغاء الحجز',
          processing: 'جاري التنفيذ...',
          guestInfo: 'بيانات الضيف',
          guestName: 'اسم الضيف',
          phone: 'الهاتف',
          email: 'البريد الإلكتروني',
          nationality: 'الجنسية',
          reservationDetails: 'تفاصيل الحجز',
          room: 'الغرفة',
          guestsCount: 'عدد الضيوف',
          checkInDate: 'تاريخ الدخول',
          checkOutDate: 'تاريخ الخروج',
          duration: 'المدة',
          totalPrice: 'السعر الإجمالي',
          notes: 'ملاحظات',
          bookingInfo: 'معلومات الحجز',
          createdBy: 'تم الإنشاء بواسطة',
          createdOn: 'تاريخ الإنشاء',
          loading: 'جاري تحميل الحجز...',
          notFound: 'الحجز غير موجود',
          statusConfirmed: 'مؤكد',
          statusCheckedIn: 'مسجل دخول',
          statusCheckedOut: 'مسجل خروج',
          statusCancelled: 'ملغى',
          statusPending: 'قيد الانتظار',
          roomVacant: 'متاحة',
          roomOccupied: 'مشغولة',
          roomMaintenance: 'صيانة',
          night: 'ليلة',
          checkInFailed: 'تعذر تسجيل الدخول',
          checkOutFailed: 'تعذر تسجيل الخروج',
          cancelFailed: 'تعذر إلغاء الحجز',
          checkInError: 'حدث خطأ أثناء تسجيل الدخول',
          checkOutError: 'حدث خطأ أثناء تسجيل الخروج',
          cancelError: 'حدث خطأ أثناء إلغاء الحجز',
        }
      : {
          back: 'Back to reservations',
          title: 'Reservation details',
          bookingId: 'Booking ID',
          quickActions: 'Quick actions',
          checkIn: 'Check in guest',
          checkOut: 'Check out guest',
          cancel: 'Cancel reservation',
          processing: 'Processing...',
          guestInfo: 'Guest information',
          guestName: 'Guest name',
          phone: 'Phone',
          email: 'Email',
          nationality: 'Nationality',
          reservationDetails: 'Reservation details',
          room: 'Room',
          guestsCount: 'Number of guests',
          checkInDate: 'Check-in date',
          checkOutDate: 'Check-out date',
          duration: 'Duration',
          totalPrice: 'Total price',
          notes: 'Notes',
          bookingInfo: 'Booking information',
          createdBy: 'Created by',
          createdOn: 'Created on',
          loading: 'Loading reservation...',
          notFound: 'Reservation not found',
          statusConfirmed: 'confirmed',
          statusCheckedIn: 'checked in',
          statusCheckedOut: 'checked out',
          statusCancelled: 'cancelled',
          statusPending: 'pending',
          roomVacant: 'vacant',
          roomOccupied: 'occupied',
          roomMaintenance: 'maintenance',
          night: 'night',
          checkInFailed: 'Failed to check in',
          checkOutFailed: 'Failed to check out',
          cancelFailed: 'Failed to cancel reservation',
          checkInError: 'An error occurred during check-in',
          checkOutError: 'An error occurred during check-out',
          cancelError: 'An error occurred while cancelling',
        };

  useEffect(() => {
    if (params.id) {
      fetchReservation();
    }
  }, [params.id]);

  const fetchReservation = async () => {
    try {
      const response = await fetch(`/api/reservations/${params.id}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setReservation(data.reservation);
      }
    } catch (error) {
      console.error('Error fetching reservation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (
      !confirm(
        language === 'ar'
          ? 'هل تريد تسجيل دخول هذا الضيف؟'
          : 'Are you sure you want to check in this guest?'
      )
    )
      return;

    setProcessing(true);
    try {
      const response = await fetch(`/api/reservations/${params.id}/checkin`, {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        await fetchReservation();
      } else {
        const error = await response.json();
        alert(error.error || copy.checkInFailed);
      }
    } catch (error) {
      console.error('Error checking in:', error);
      alert(copy.checkInError);
    } finally {
      setProcessing(false);
    }
  };

  const handleCheckOut = async () => {
    if (
      !confirm(
        language === 'ar'
          ? 'هل تريد تسجيل خروج هذا الضيف؟'
          : 'Are you sure you want to check out this guest?'
      )
    )
      return;

    setProcessing(true);
    try {
      const response = await fetch(`/api/reservations/${params.id}/checkout`, {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        await fetchReservation();
      } else {
        const error = await response.json();
        alert(error.error || copy.checkOutFailed);
      }
    } catch (error) {
      console.error('Error checking out:', error);
      alert(copy.checkOutError);
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async () => {
    if (
      !confirm(
        language === 'ar'
          ? 'هل أنت متأكد من إلغاء هذا الحجز؟'
          : 'Are you sure you want to cancel this reservation?'
      )
    )
      return;

    setProcessing(true);
    try {
      const response = await fetch(`/api/reservations/${params.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        router.push('/reservations');
      } else {
        const error = await response.json();
        alert(error.error || copy.cancelFailed);
      }
    } catch (error) {
      console.error('Error cancelling reservation:', error);
      alert(copy.cancelError);
    } finally {
      setProcessing(false);
    }
  };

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
    if (status === 'confirmed') return copy.statusConfirmed;
    if (status === 'checked_in') return copy.statusCheckedIn;
    if (status === 'checked_out') return copy.statusCheckedOut;
    if (status === 'cancelled') return copy.statusCancelled;
    if (status === 'pending') return copy.statusPending;
    return status.replace('_', ' ');
  };

  const roomStatusLabel = (status: string) => {
    if (status === 'vacant') return copy.roomVacant;
    if (status === 'occupied') return copy.roomOccupied;
    if (status === 'maintenance') return copy.roomMaintenance;
    return status;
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
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (value?: number | null) => {
    if (value === undefined || value === null || Number.isNaN(value)) {
      return language === 'ar' ? '§ëSñ ë.¦ë^ë?ñ' : 'N/A';
    }
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const calculateNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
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

  if (!reservation) {
    return (
      <Layout user={user}>
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-slate-900">
            {copy.notFound}
          </h2>
        </div>
      </Layout>
    );
  }

  const nights = calculateNights(
    reservation.checkInDate,
    reservation.checkOutDate
  );

  return (
    <Layout user={user}>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700"
            >
              <IconChevronLeft className="h-4 w-4" />
              {copy.back}
            </button>
            <h1 className="font-display text-3xl text-slate-900">
              {copy.title}
            </h1>
            <p className="text-sm text-slate-500">
              {copy.bookingId}: {reservation._id.slice(-8).toUpperCase()}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${getStatusStyle(
              reservation.status
            )}`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {language === 'ar'
              ? statusLabel(reservation.status)
              : statusLabel(reservation.status).toUpperCase()}
          </span>
        </div>

        <div className="surface-panel rounded-3xl p-6">
          <h2 className="font-display text-lg text-slate-900">
            {copy.quickActions}
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {reservation.status === 'confirmed' && (
              <button
                onClick={handleCheckIn}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-700 disabled:opacity-60"
              >
                <IconCheckIn className="h-4 w-4" />
                {processing ? copy.processing : copy.checkIn}
              </button>
            )}
            {reservation.status === 'checked_in' && (
              <button
                onClick={handleCheckOut}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-600/30 transition hover:bg-sky-700 disabled:opacity-60"
              >
                <IconCheckOut className="h-4 w-4" />
                {processing ? copy.processing : copy.checkOut}
              </button>
            )}
            {(reservation.status === 'confirmed' ||
              reservation.status === 'pending') && (
              <button
                onClick={handleCancel}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
              >
                <IconTrash className="h-4 w-4" />
                {processing ? copy.processing : copy.cancel}
              </button>
            )}
          </div>
        </div>

        <div className="surface-panel rounded-3xl p-6">
          <h2 className="font-display text-xl text-slate-900">
            {copy.guestInfo}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.guestName}
              </label>
              <div className="mt-2 text-lg font-semibold text-slate-900">
                {reservation.guestId.name}
                {reservation.guestId.vipStatus === 'vip' && (
                  <span className="ml-2 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
                    VIP
                  </span>
                )}
              </div>
            </div>
            {reservation.guestId.contactInfo.phone && (
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {copy.phone}
                </label>
                <div className="mt-2 text-slate-700">
                  {reservation.guestId.contactInfo.phone}
                </div>
              </div>
            )}
            {reservation.guestId.contactInfo.email && (
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {copy.email}
                </label>
                <div className="mt-2 text-slate-700">
                  {reservation.guestId.contactInfo.email}
                </div>
              </div>
            )}
            {reservation.guestId.nationality && (
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {copy.nationality}
                </label>
                <div className="mt-2 text-slate-700">
                  {reservation.guestId.nationality}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="surface-panel rounded-3xl p-6">
          <h2 className="font-display text-xl text-slate-900">
            {copy.reservationDetails}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.room}
              </label>
              <div className="mt-2 text-lg font-semibold text-slate-900">
                {language === 'ar' ? 'غرفة' : 'Room'}{' '}
                {reservation.roomId.number}
              </div>
              <div className="text-xs capitalize text-slate-500">
                {roomTypeLabel(reservation.roomId.type)} .{' '}
                {roomStatusLabel(reservation.roomId.status)}
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.guestsCount}
              </label>
              <div className="mt-2 text-lg font-semibold text-slate-900">
                {reservation.numberOfGuests}{' '}
                {reservation.numberOfGuests > 1
                  ? language === 'ar'
                    ? 'ضيوف'
                    : 'guests'
                  : language === 'ar'
                  ? 'ضيف'
                  : 'guest'}
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.checkInDate}
              </label>
              <div className="mt-2 text-slate-700">
                {formatDate(reservation.checkInDate)}
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.checkOutDate}
              </label>
              <div className="mt-2 text-slate-700">
                {formatDate(reservation.checkOutDate)}
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.duration}
              </label>
              <div className="mt-2 text-slate-700">
                {nights} {copy.night}
                {language === 'en' && nights > 1 ? 's' : ''}
              </div>
            </div>
            {reservation.totalPrice && (
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {copy.totalPrice}
                </label>
                <div className="mt-2 text-2xl font-semibold text-violet-700">
                  {formatCurrency(reservation.totalPrice)}
                </div>
              </div>
            )}
          </div>

          {reservation.notes && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.notes}
              </label>
              <div className="mt-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                {reservation.notes}
              </div>
            </div>
          )}
        </div>

        <div className="surface-panel rounded-3xl p-6">
          <h2 className="font-display text-xl text-slate-900">
            {copy.bookingInfo}
          </h2>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>{copy.createdBy}</span>
              <span className="font-semibold text-slate-900">
                {reservation.createdBy.name} (@{reservation.createdBy.username})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>{copy.createdOn}</span>
              <span className="font-semibold text-slate-900">
                {formatDate(reservation.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
