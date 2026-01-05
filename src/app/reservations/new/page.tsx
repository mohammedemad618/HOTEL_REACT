'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import {
  IconCalendar,
  IconChevronLeft,
  IconGuests,
  IconRoom,
} from '@/components/Icons';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface Guest {
  _id: string;
  name: string;
  contactInfo?: {
    phone?: string;
    email?: string;
  };
  nationality?: string;
  vipStatus?: string;
}

interface Room {
  _id: string;
  number: string;
  type: string;
  status: string;
  capacity?: number;
  pricePerNight?: number;
}

export default function NewReservationPage() {
  const router = useRouter();
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Receptionist', role: 'receptionist' });
  const { currency } = useCurrency();
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const isRtl = language === 'ar';

  const copy =
    language === 'ar'
      ? {
          back: 'العودة إلى الحجوزات',
          title: 'حجز جديد',
          subtitle: 'أنشئ حجزًا جديدًا وحدد الضيف والغرفة والتواريخ.',
          guest: 'الضيف *',
          selectGuest: 'اختر الضيف',
          room: 'الغرفة *',
          selectRoom: 'اختر الغرفة',
          checkInDate: 'تاريخ الدخول *',
          checkOutDate: 'تاريخ الخروج *',
          guestsCount: 'عدد الضيوف *',
          totalPrice: 'السعر الإجمالي (اختياري)',
          notes: 'ملاحظات (اختياري)',
          create: 'إنشاء الحجز',
          creating: 'جاري الإنشاء...',
          cancel: 'إلغاء',
          loadingData: 'جاري تحميل الضيوف والغرف...',
          loadFailed: 'تعذر تحميل الضيوف أو الغرف',
          errorCreate: 'تعذر إنشاء الحجز',
          errorGeneric: 'حدث خطأ أثناء إنشاء الحجز',
          invalidDates: 'تاريخ الخروج يجب أن يكون بعد تاريخ الدخول',
          overCapacity: 'عدد الضيوف أكبر من سعة الغرفة',
          summaryTitle: 'ملخص الحجز',
          summaryGuest: 'الضيف',
          summaryRoom: 'الغرفة',
          summaryDates: 'التواريخ',
          summaryNights: 'عدد الليالي',
          summaryRate: 'سعر الليلة',
          summaryTotal: 'الإجمالي المتوقع',
          roomLabel: 'غرفة',
          guestsLabel: 'ضيوف',
          statusVacant: 'متاحة',
          statusOccupied: 'مشغولة',
          statusMaintenance: 'صيانة',
          typeSingle: 'مفردة',
          typeDouble: 'مزدوجة',
          typeSuite: 'جناح',
          typeDeluxe: 'ديلوكس',
          vip: 'VIP',
          notAvailable: 'غير متوفر',
          night: 'ليلة',
          nights: 'ليلة',
        }
      : {
          back: 'Back to reservations',
          title: 'New reservation',
          subtitle: 'Create a new booking and assign a room.',
          guest: 'Guest *',
          selectGuest: 'Select a guest',
          room: 'Room *',
          selectRoom: 'Select a room',
          checkInDate: 'Check-in date *',
          checkOutDate: 'Check-out date *',
          guestsCount: 'Number of guests *',
          totalPrice: 'Total price (optional)',
          notes: 'Notes (optional)',
          create: 'Create reservation',
          creating: 'Creating...',
          cancel: 'Cancel',
          loadingData: 'Loading guests and rooms...',
          loadFailed: 'Failed to load guests or rooms',
          errorCreate: 'Failed to create reservation',
          errorGeneric: 'An error occurred while creating the reservation',
          invalidDates: 'Check-out date must be after check-in date',
          overCapacity: 'Guest count exceeds room capacity',
          summaryTitle: 'Reservation summary',
          summaryGuest: 'Guest',
          summaryRoom: 'Room',
          summaryDates: 'Dates',
          summaryNights: 'Nights',
          summaryRate: 'Nightly rate',
          summaryTotal: 'Estimated total',
          roomLabel: 'Room',
          guestsLabel: 'guests',
          statusVacant: 'Vacant',
          statusOccupied: 'Occupied',
          statusMaintenance: 'Maintenance',
          typeSingle: 'Single',
          typeDouble: 'Double',
          typeSuite: 'Suite',
          typeDeluxe: 'Deluxe',
          vip: 'VIP',
          notAvailable: 'N/A',
          night: 'night',
          nights: 'nights',
        };

  const [guests, setGuests] = useState<Guest[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    guestId: '',
    roomId: '',
    checkInDate: '',
    checkOutDate: '',
    numberOfGuests: '1',
    totalPrice: '',
    notes: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoadingData(true);
      setError('');

      try {
        const [guestResponse, roomResponse] = await Promise.all([
          fetch('/api/guests', { credentials: 'include' }),
          fetch('/api/rooms', { credentials: 'include' }),
        ]);

        let hadError = false;

        if (guestResponse.ok) {
          const data = await guestResponse.json();
          setGuests(data.guests || []);
        } else {
          hadError = true;
        }

        if (roomResponse.ok) {
          const data = await roomResponse.json();
          setRooms(data.rooms || []);
        } else {
          hadError = true;
        }

        if (hadError) {
          setError(copy.loadFailed);
        }
      } catch (err) {
        setError(copy.loadFailed);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [copy.loadFailed]);

  const selectedRoom = useMemo(
    () => rooms.find((room) => room._id === formData.roomId),
    [rooms, formData.roomId]
  );

  const selectedGuest = useMemo(
    () => guests.find((guest) => guest._id === formData.guestId),
    [guests, formData.guestId]
  );

  const nights = useMemo(() => {
    if (!formData.checkInDate || !formData.checkOutDate) return 0;
    const start = new Date(formData.checkInDate);
    const end = new Date(formData.checkOutDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
    const diff = end.getTime() - start.getTime();
    if (diff <= 0) return 0;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }, [formData.checkInDate, formData.checkOutDate]);

  const estimatedTotal = useMemo(() => {
    if (!selectedRoom?.pricePerNight || !nights) return null;
    return selectedRoom.pricePerNight * nights;
  }, [selectedRoom?.pricePerNight, nights]);

  const roomTypeLabel = (type: string) => {
    const map = {
      single: copy.typeSingle,
      double: copy.typeDouble,
      suite: copy.typeSuite,
      deluxe: copy.typeDeluxe,
    };
    return map[type as keyof typeof map] || type;
  };

  const roomStatusLabel = (status: string) => {
    const map = {
      vacant: copy.statusVacant,
      occupied: copy.statusOccupied,
      maintenance: copy.statusMaintenance,
    };
    return map[status as keyof typeof map] || status;
  };

  const formatCurrency = (value?: number | null) => {
    if (value === undefined || value === null || Number.isNaN(value)) {
      return copy.notAvailable;
    }
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).format(value);
  };

  const formatDate = (value: string) => {
    return new Date(value).toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const guestOptionLabel = (guest: Guest) => {
    const contact = guest.contactInfo?.phone || guest.contactInfo?.email;
    const suffix = contact ? ` - ${contact}` : '';
    const vip = guest.vipStatus === 'vip' ? ` (${copy.vip})` : '';
    return `${guest.name}${suffix}${vip}`;
  };

  const roomOptionLabel = (room: Room) => {
    const capacity = room.capacity ? ` - ${room.capacity} ${copy.guestsLabel}` : '';
    const rate = room.pricePerNight
      ? ` - ${formatCurrency(room.pricePerNight)}`
      : '';
    return `${copy.roomLabel} ${room.number} - ${roomTypeLabel(
      room.type
    )} - ${roomStatusLabel(room.status)}${capacity}${rate}`;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    const checkIn = new Date(formData.checkInDate);
    const checkOut = new Date(formData.checkOutDate);
    if (checkOut <= checkIn) {
      setError(copy.invalidDates);
      return;
    }

    const guestCount = parseInt(formData.numberOfGuests, 10);
    if (selectedRoom?.capacity && guestCount > selectedRoom.capacity) {
      setError(copy.overCapacity);
      return;
    }

    const totalPriceValue = formData.totalPrice.trim()
      ? Number(formData.totalPrice)
      : estimatedTotal ?? undefined;

    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        guestId: formData.guestId,
        roomId: formData.roomId,
        checkInDate: formData.checkInDate,
        checkOutDate: formData.checkOutDate,
        numberOfGuests: guestCount,
      };

      if (totalPriceValue !== undefined && !Number.isNaN(totalPriceValue)) {
        payload.totalPrice = totalPriceValue;
      }

      if (formData.notes.trim()) {
        payload.notes = formData.notes.trim();
      }

      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        const reservationId = data?.reservation?._id;
        router.push(reservationId ? `/reservations/${reservationId}` : '/reservations');
      } else {
        const data = await response.json();
        setError(data.error || copy.errorCreate);
      }
    } catch (err) {
      setError(copy.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout user={user}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="space-y-2">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700"
          >
            <IconChevronLeft className="h-4 w-4" />
            {copy.back}
          </button>
          <h1 className="font-display text-3xl text-slate-900">{copy.title}</h1>
          <p className="text-sm text-slate-500">{copy.subtitle}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="surface-panel rounded-3xl p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {loadingData && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  {copy.loadingData}
                </div>
              )}

              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                  {error}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.guest}
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2.5 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                    <IconGuests className="h-4 w-4 text-slate-400" />
                    <select
                      required
                      value={formData.guestId}
                      onChange={(event) =>
                        setFormData({ ...formData, guestId: event.target.value })
                      }
                      className="w-full bg-transparent text-sm text-slate-700 outline-none"
                      disabled={loadingData || guests.length === 0}
                    >
                      <option value="" disabled>
                        {copy.selectGuest}
                      </option>
                      {guests.map((guest) => (
                        <option key={guest._id} value={guest._id}>
                          {guestOptionLabel(guest)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.room}
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2.5 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                    <IconRoom className="h-4 w-4 text-slate-400" />
                    <select
                      required
                      value={formData.roomId}
                      onChange={(event) =>
                        setFormData({ ...formData, roomId: event.target.value })
                      }
                      className="w-full bg-transparent text-sm text-slate-700 outline-none"
                      disabled={loadingData || rooms.length === 0}
                    >
                      <option value="" disabled>
                        {copy.selectRoom}
                      </option>
                      {rooms.map((room) => (
                        <option key={room._id} value={room._id}>
                          {roomOptionLabel(room)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.checkInDate}
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2.5 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                    <IconCalendar className="h-4 w-4 text-slate-400" />
                    <input
                      type="date"
                      required
                      value={formData.checkInDate}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          checkInDate: event.target.value,
                        })
                      }
                      className="w-full bg-transparent text-sm text-slate-700 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.checkOutDate}
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2.5 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                    <IconCalendar className="h-4 w-4 text-slate-400" />
                    <input
                      type="date"
                      required
                      value={formData.checkOutDate}
                      min={formData.checkInDate || undefined}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          checkOutDate: event.target.value,
                        })
                      }
                      className="w-full bg-transparent text-sm text-slate-700 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.guestsCount}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max={selectedRoom?.capacity || 99}
                    value={formData.numberOfGuests}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        numberOfGuests: event.target.value,
                      })
                    }
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  />
                </div>

                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.totalPrice}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.totalPrice}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        totalPrice: event.target.value,
                      })
                    }
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                    placeholder={estimatedTotal ? formatCurrency(estimatedTotal) : ''}
                  />
                </div>
              </div>

              <div>
                <label
                  className={`text-sm font-medium text-slate-700 ${
                    isRtl ? 'text-right' : ''
                  }`}
                >
                  {copy.notes}
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(event) =>
                    setFormData({ ...formData, notes: event.target.value })
                  }
                  rows={3}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="submit"
                  disabled={loading || loadingData}
                  className="flex-1 rounded-2xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? copy.creating : copy.create}
                </button>
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  {copy.cancel}
                </button>
              </div>
            </form>
          </div>

          <aside className="surface-panel rounded-3xl p-6">
            <h2 className="font-display text-lg text-slate-900">
              {copy.summaryTitle}
            </h2>
            <div className="mt-4 space-y-4 text-sm text-slate-600">
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryGuest}</span>
                <span className="font-semibold text-slate-900">
                  {selectedGuest?.name || copy.notAvailable}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryRoom}</span>
                <span className="font-semibold text-slate-900">
                  {selectedRoom
                    ? `${copy.roomLabel} ${selectedRoom.number}`
                    : copy.notAvailable}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryDates}</span>
                <span className="font-semibold text-slate-900">
                  {formData.checkInDate && formData.checkOutDate
                    ? `${formatDate(formData.checkInDate)} - ${formatDate(
                        formData.checkOutDate
                      )}`
                    : copy.notAvailable}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryNights}</span>
                <span className="font-semibold text-slate-900">
                  {nights
                    ? `${nights} ${
                        language === 'en' && nights === 1
                          ? copy.night
                          : copy.nights
                      }`
                    : copy.notAvailable}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryRate}</span>
                <span className="font-semibold text-slate-900">
                  {selectedRoom?.pricePerNight
                    ? formatCurrency(selectedRoom.pricePerNight)
                    : copy.notAvailable}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <span>{copy.summaryTotal}</span>
                <span className="text-base font-semibold text-violet-700">
                  {estimatedTotal ? formatCurrency(estimatedTotal) : copy.notAvailable}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
