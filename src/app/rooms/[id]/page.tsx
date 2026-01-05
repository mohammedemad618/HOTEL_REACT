'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import { IconChevronLeft, IconRoom, IconWrench } from '@/components/Icons';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface Room {
  _id: string;
  number: string;
  type: string;
  status: string;
  floor?: number;
  capacity: number;
  pricePerNight?: number;
  features?: string[];
  notes?: string;
}

export default function RoomDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Manager', role: 'manager' });
  const { currency } = useCurrency();
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';

  const copy =
    language === 'ar'
      ? {
          back: 'العودة إلى الغرف',
          roomLabel: 'غرفة',
          roomType: 'نوع الغرفة',
          edit: 'تعديل الغرفة',
          delete: 'حذف',
          save: 'حفظ التغييرات',
          saving: 'جاري الحفظ...',
          cancel: 'إلغاء',
          infoTitle: 'معلومات الغرفة',
          roomNumber: 'رقم الغرفة',
          status: 'الحالة',
          capacity: 'السعة',
          floor: 'الطابق',
          price: 'السعر لليلة',
          features: 'المميزات',
          notes: 'ملاحظات',
          addNotes: 'أضف ملاحظات...',
          noNotes: 'لا توجد ملاحظات.',
          notFound: 'الغرفة غير موجودة',
          loading: 'جاري تحميل تفاصيل الغرفة...',
          vacant: 'متاحة',
          occupied: 'مشغولة',
          maintenance: 'صيانة',
          guests: 'ضيوف',
          na: 'غير متوفر',
          pricePlaceholder: 'السعر',
          floorPlaceholder: 'رقم الطابق',
          updateFailed: 'تعذر تحديث الغرفة',
          updateError: 'حدث خطأ أثناء تحديث الغرفة',
          deleteFailed: 'تعذر حذف الغرفة',
          deleteError: 'حدث خطأ أثناء حذف الغرفة',
        }
      : {
          back: 'Back to rooms',
          roomLabel: 'Room',
          roomType: 'Room type',
          edit: 'Edit room',
          delete: 'Delete',
          save: 'Save changes',
          saving: 'Saving...',
          cancel: 'Cancel',
          infoTitle: 'Room information',
          roomNumber: 'Room number',
          status: 'Status',
          capacity: 'Capacity',
          floor: 'Floor',
          price: 'Price per night',
          features: 'Features',
          notes: 'Notes',
          addNotes: 'Add notes...',
          noNotes: 'No notes available.',
          notFound: 'Room not found',
          loading: 'Loading room details...',
          vacant: 'Vacant',
          occupied: 'Occupied',
          maintenance: 'Maintenance',
          guests: 'guests',
          na: 'N/A',
          pricePlaceholder: 'Price',
          floorPlaceholder: 'Floor number',
          updateFailed: 'Failed to update room',
          updateError: 'An error occurred while updating the room',
          deleteFailed: 'Failed to delete room',
          deleteError: 'An error occurred while deleting the room',
        };

  const statusLabel = (status: string) => {
    if (status === 'vacant') return copy.vacant;
    if (status === 'occupied') return copy.occupied;
    if (status === 'maintenance') return copy.maintenance;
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

  const formatCurrency = (value?: number | null) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return copy.na;
    }
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const [formData, setFormData] = useState({
    status: '',
    floor: '',
    pricePerNight: '',
    notes: '',
  });

  useEffect(() => {
    if (params.id) {
      fetchRoom();
    }
  }, [params.id]);

  const fetchRoom = async () => {
    try {
      const response = await fetch(`/api/rooms/${params.id}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setRoom(data.room);
        setFormData({
          status: data.room.status,
          floor: data.room.floor?.toString() || '',
          pricePerNight: data.room.pricePerNight?.toString() || '',
          notes: data.room.notes || '',
        });
      }
    } catch (error) {
      console.error('Error fetching room:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/rooms/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          status: formData.status,
          floor: formData.floor ? parseInt(formData.floor) : undefined,
          pricePerNight: formData.pricePerNight
            ? parseFloat(formData.pricePerNight)
            : undefined,
          notes: formData.notes,
        }),
      });

      if (response.ok) {
        await fetchRoom();
        setEditing(false);
      } else {
        const error = await response.json();
        alert(error.error || copy.updateFailed);
      }
    } catch (error) {
      console.error('Error updating room:', error);
      alert(copy.updateError);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        language === 'ar'
          ? 'هل أنت متأكد أنك تريد حذف هذه الغرفة؟'
          : 'Are you sure you want to delete this room?'
      )
    )
      return;

    try {
      const response = await fetch(`/api/rooms/${params.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        router.push('/rooms');
      } else {
        const error = await response.json();
        alert(error.error || copy.deleteFailed);
      }
    } catch (error) {
      console.error('Error deleting room:', error);
      alert(copy.deleteError);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'vacant':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'occupied':
        return 'bg-sky-50 text-sky-700 border-sky-100';
      case 'maintenance':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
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

  if (!room) {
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
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700"
            >
              <IconChevronLeft className="h-4 w-4" />
              {copy.back}
            </button>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                {room.status === 'maintenance' ? (
                  <IconWrench className="h-6 w-6" />
                ) : (
                  <IconRoom className="h-6 w-6" />
                )}
              </span>
              <div>
                <h1 className="font-display text-3xl text-slate-900">
                  {copy.roomLabel} {room.number}
                </h1>
                <p className="text-sm capitalize text-slate-500">
                  {roomTypeLabel(room.type)} {copy.roomLabel}
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {!editing && user.role === 'manager' && (
              <>
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-2xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700"
                >
                  {copy.edit}
                </button>
                <button
                  onClick={handleDelete}
                  className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
                >
                  {copy.delete}
                </button>
              </>
            )}
            {editing && (
              <>
                <button
                  onClick={handleUpdate}
                  disabled={saving}
                  className="rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {saving ? copy.saving : copy.save}
                </button>
                <button
                  onClick={() => {
                    setEditing(false);
                    setFormData({
                      status: room.status,
                      floor: room.floor?.toString() || '',
                      pricePerNight: room.pricePerNight?.toString() || '',
                      notes: room.notes || '',
                    });
                  }}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  {copy.cancel}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="surface-panel rounded-3xl p-6">
          <h2 className="font-display text-xl text-slate-900">
            {copy.infoTitle}
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.roomNumber}
              </label>
              <div className="mt-2 text-lg font-semibold text-slate-900">
                {room.number}
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.roomType}
              </label>
              <div className="mt-2 text-lg font-semibold capitalize text-slate-900">
                {roomTypeLabel(room.type)}
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.status}
              </label>
              <div className="mt-2">
                {editing ? (
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  >
                    <option value="vacant">{copy.vacant}</option>
                    <option value="occupied">{copy.occupied}</option>
                    <option value="maintenance">{copy.maintenance}</option>
                  </select>
                ) : (
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      room.status
                    )}`}
                  >
                    <span className="h-2 w-2 rounded-full bg-current" />
                    {statusLabel(room.status)}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.capacity}
              </label>
              <div className="mt-2 text-lg font-semibold text-slate-900">
                {room.capacity} {copy.guests}
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.floor}
              </label>
              <div className="mt-2">
                {editing ? (
                  <input
                    type="number"
                    value={formData.floor}
                    onChange={(e) =>
                      setFormData({ ...formData, floor: e.target.value })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                    placeholder={copy.floorPlaceholder}
                  />
                ) : (
                  <div className="text-lg font-semibold text-slate-900">
                    {room.floor || copy.na}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.price}
              </label>
              <div className="mt-2">
                {editing ? (
                  <input
                    type="number"
                    step="0.01"
                    value={formData.pricePerNight}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        pricePerNight: e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                    placeholder={copy.pricePlaceholder}
                  />
                ) : (
                  <div className="text-lg font-semibold text-violet-700">
                    {room.pricePerNight
                      ? formatCurrency(room.pricePerNight)
                      : copy.na}
                  </div>
                )}
              </div>
            </div>
          </div>

          {room.features && room.features.length > 0 && (
            <div className="mt-6">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
                {copy.features}
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                {room.features.map((feature, idx) => (
                  <span
                    key={idx}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6">
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">
              {copy.notes}
            </label>
            <div className="mt-2">
              {editing ? (
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={4}
                  className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  placeholder={copy.addNotes}
                />
              ) : (
                <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  {room.notes || copy.noNotes}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
