'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import Link from 'next/link';
import {
  IconCalendar,
  IconChevronLeft,
  IconFlag,
  IconMail,
  IconPhone,
  IconStar,
} from '@/components/Icons';
import { useLanguage } from '@/contexts/LanguageContext';

interface Guest {
  _id: string;
  name: string;
  contactInfo: {
    phone?: string;
    email?: string;
  };
  nationality?: string;
  idDocument?: {
    type: string;
    number: string;
  };
  vipStatus: string;
  notes?: string;
  createdAt: string;
}

interface Reservation {
  _id: string;
  roomId: {
    number: string;
    type: string;
  };
  checkInDate: string;
  checkOutDate: string;
  status: string;
}

export default function GuestDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [guest, setGuest] = useState<Guest | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Receptionist', role: 'receptionist' });
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';

  const copy =
    language === 'ar'
      ? {
          back: 'العودة إلى الضيوف',
          vipLabel: 'ضيف VIP',
          contactInfo: 'معلومات التواصل',
          fullName: 'الاسم الكامل',
          phone: 'رقم الهاتف',
          email: 'البريد الإلكتروني',
          nationality: 'الجنسية',
          identification: 'الهوية',
          docType: 'نوع الوثيقة',
          docNumber: 'رقم الوثيقة',
          notes: 'ملاحظات',
          registered: 'تم التسجيل في',
          reservations: 'سجل الحجوزات',
          total: 'الإجمالي',
          noHistory: 'لا يوجد سجل حجوزات بعد.',
          totalReservations: 'إجمالي الحجوزات',
          completed: 'إقامات مكتملة',
          active: 'حجوزات نشطة',
          loading: 'جاري تحميل بيانات الضيف...',
          notFound: 'الضيف غير موجود',
          statusConfirmed: 'مؤكد',
          statusCheckedIn: 'مسجل دخول',
          statusCheckedOut: 'مسجل خروج',
          statusCancelled: 'ملغى',
        }
      : {
          back: 'Back to guests',
          vipLabel: 'VIP guest',
          contactInfo: 'Contact information',
          fullName: 'Full name',
          phone: 'Phone number',
          email: 'Email address',
          nationality: 'Nationality',
          identification: 'Identification',
          docType: 'Document type',
          docNumber: 'Document number',
          notes: 'Notes',
          registered: 'Registered on',
          reservations: 'Reservation history',
          total: 'total',
          noHistory: 'No reservation history yet.',
          totalReservations: 'Total reservations',
          completed: 'Completed stays',
          active: 'Active reservations',
          loading: 'Loading guest details...',
          notFound: 'Guest not found',
          statusConfirmed: 'confirmed',
          statusCheckedIn: 'checked in',
          statusCheckedOut: 'checked out',
          statusCancelled: 'cancelled',
        };

  useEffect(() => {
    if (params.id) {
      fetchGuestData();
    }
  }, [params.id]);

  const fetchGuestData = async () => {
    try {
      const response = await fetch(`/api/guests/${params.id}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setGuest(data.guest);
        setReservations(data.reservations || []);
      }
    } catch (error) {
      console.error('Error fetching guest:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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

  if (loading) {
    return (
      <Layout user={user}>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-slate-600">{copy.loading}</div>
        </div>
      </Layout>
    );
  }

  if (!guest) {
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

  return (
    <Layout user={user}>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-3">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700"
          >
            <IconChevronLeft className="h-4 w-4" />
            {copy.back}
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl text-slate-900">
              {guest.name}
            </h1>
            {guest.vipStatus === 'vip' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                <IconStar className="h-3 w-3" />
                {copy.vipLabel}
              </span>
            )}
          </div>
        </div>

        <div className="surface-panel rounded-3xl p-6">
          <h2 className="font-display text-xl text-slate-900">
            {copy.contactInfo}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.fullName}
              </label>
              <div className="mt-2 text-lg font-semibold text-slate-900">
                {guest.name}
              </div>
            </div>
            {guest.contactInfo.phone && (
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {copy.phone}
                </label>
                <div className="mt-2 flex items-center gap-2 text-slate-700">
                  <IconPhone className="h-4 w-4 text-slate-400" />
                  {guest.contactInfo.phone}
                </div>
              </div>
            )}
            {guest.contactInfo.email && (
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {copy.email}
                </label>
                <div className="mt-2 flex items-center gap-2 text-slate-700">
                  <IconMail className="h-4 w-4 text-slate-400" />
                  {guest.contactInfo.email}
                </div>
              </div>
            )}
            {guest.nationality && (
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {copy.nationality}
                </label>
                <div className="mt-2 flex items-center gap-2 text-slate-700">
                  <IconFlag className="h-4 w-4 text-slate-400" />
                  {guest.nationality}
                </div>
              </div>
            )}
          </div>

          {guest.idDocument && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              <h3 className="text-sm font-semibold text-slate-900">
                {copy.identification}
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    {copy.docType}
                  </label>
                  <div className="mt-2 text-slate-700">
                    {guest.idDocument.type}
                  </div>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    {copy.docNumber}
                  </label>
                  <div className="mt-2 font-mono text-slate-700">
                    {guest.idDocument.number}
                  </div>
                </div>
              </div>
            </div>
          )}

          {guest.notes && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.notes}
              </label>
              <div className="mt-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                {guest.notes}
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-6">
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
              {copy.registered}
            </label>
            <div className="mt-2 text-slate-700">
              {formatDate(guest.createdAt)}
            </div>
          </div>
        </div>

        <div className="surface-panel rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-slate-900">
              {copy.reservations}
            </h2>
            <span className="text-xs text-slate-500">
              {reservations.length} {copy.total}
            </span>
          </div>

          {reservations.length > 0 ? (
            <div className="mt-6 space-y-3">
              {reservations.map((reservation) => (
                <Link
                  key={reservation._id}
                  href={`/reservations/${reservation._id}`}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm transition hover:border-violet-200 hover:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-slate-900">
                      {language === 'ar' ? 'غرفة' : 'Room'}{' '}
                      {reservation.roomId.number}
                      <span className="ml-2 text-xs text-slate-500 capitalize">
                        ({roomTypeLabel(reservation.roomId.type)})
                      </span>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        reservation.status
                      )}`}
                    >
                      {statusLabel(reservation.status)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <IconCalendar className="h-4 w-4" />
                    {formatDate(reservation.checkInDate)}{' '}
                    {language === 'ar' ? 'إلى' : 'to'}{' '}
                    {formatDate(reservation.checkOutDate)}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
              {copy.noHistory}
            </div>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              label: copy.totalReservations,
              value: reservations.length,
              tone: 'text-slate-900',
            },
            {
              label: copy.completed,
              value: reservations.filter((r) => r.status === 'checked_out')
                .length,
              tone: 'text-emerald-600',
            },
            {
              label: copy.active,
              value: reservations.filter(
                (r) =>
                  r.status === 'confirmed' || r.status === 'checked_in'
              ).length,
              tone: 'text-sky-600',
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
      </div>
    </Layout>
  );
}
