'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import { IconChevronLeft } from '@/components/Icons';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useLanguage } from '@/contexts/LanguageContext';

export default function NewRoomPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Manager', role: 'manager' });
  const { currency } = useCurrency();
  const { language } = useLanguage();

  const copy =
    language === 'ar'
      ? {
          back: 'العودة إلى الغرف',
          title: 'إضافة غرفة جديدة',
          subtitle: 'أنشئ الغرفة واجعلها متاحة للحجوزات القادمة.',
          roomNumber: 'رقم الغرفة *',
          roomType: 'نوع الغرفة *',
          capacity: 'السعة (عدد الضيوف) *',
          floor: 'الطابق *',
          price: 'السعر لليلة ($) *',
          status: 'الحالة *',
          amenities: 'المرافق',
          notes: 'ملاحظات (اختياري)',
          create: 'إنشاء الغرفة',
          creating: 'جاري الإنشاء...',
          cancel: 'إلغاء',
          placeholderNumber: 'مثال: 101، 202، 305',
          placeholderNotes: 'أضف ملاحظات خاصة حول الغرفة...',
          errorCreate: 'تعذر إنشاء الغرفة',
          errorGeneric: 'حدث خطأ أثناء إنشاء الغرفة',
          vacant: 'متاحة',
          occupied: 'مشغولة',
          maintenance: 'صيانة',
        }
      : {
          back: 'Back to rooms',
          title: 'Add a new room',
          subtitle: 'Create a listing and make it available for reservations.',
          roomNumber: 'Room number *',
          roomType: 'Room type *',
          capacity: 'Capacity (guests) *',
          floor: 'Floor *',
          price: 'Price per night ($) *',
          status: 'Status *',
          amenities: 'Amenities',
          notes: 'Notes (optional)',
          create: 'Create room',
          creating: 'Creating...',
          cancel: 'Cancel',
          placeholderNumber: 'e.g., 101, 202, 305',
          placeholderNotes: 'Add any special notes about this room...',
          errorCreate: 'Failed to create room',
          errorGeneric: 'An error occurred while creating the room',
          vacant: 'Vacant',
          occupied: 'Occupied',
          maintenance: 'Maintenance',
        };

  const priceLabel = copy.price.replace('$', currency);

  const [formData, setFormData] = useState({
    number: '',
    type: 'single',
    capacity: '1',
    floor: '1',
    pricePerNight: '',
    amenities: [] as string[],
    status: 'vacant',
    notes: '',
  });

  const roomTypes = [
    { value: 'single', label: language === 'ar' ? 'مفردة' : 'single' },
    { value: 'double', label: language === 'ar' ? 'مزدوجة' : 'double' },
    { value: 'suite', label: language === 'ar' ? 'جناح' : 'suite' },
    { value: 'deluxe', label: language === 'ar' ? 'ديلوكس' : 'deluxe' },
  ];

  const availableAmenities = [
    { value: 'WiFi', label: language === 'ar' ? 'واي فاي' : 'WiFi' },
    { value: 'TV', label: language === 'ar' ? 'تلفاز' : 'TV' },
    {
      value: 'Air Conditioning',
      label: language === 'ar' ? 'تكييف' : 'Air Conditioning',
    },
    { value: 'Mini Bar', label: language === 'ar' ? 'ميني بار' : 'Mini Bar' },
    { value: 'Safe', label: language === 'ar' ? 'خزنة' : 'Safe' },
    { value: 'Balcony', label: language === 'ar' ? 'شرفة' : 'Balcony' },
    { value: 'Sea View', label: language === 'ar' ? 'إطلالة بحر' : 'Sea View' },
    { value: 'City View', label: language === 'ar' ? 'إطلالة مدينة' : 'City View' },
    { value: 'Bathtub', label: language === 'ar' ? 'حوض استحمام' : 'Bathtub' },
    { value: 'Shower', label: language === 'ar' ? 'دش' : 'Shower' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          number: formData.number,
          type: formData.type,
          capacity: parseInt(formData.capacity),
          floor: parseInt(formData.floor),
          pricePerNight: parseFloat(formData.pricePerNight),
          amenities: formData.amenities,
          status: formData.status,
          notes: formData.notes || undefined,
        }),
      });

      if (response.ok) {
        router.push('/rooms');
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

  const toggleAmenity = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  return (
    <Layout user={user}>
      <div className="mx-auto max-w-3xl space-y-6">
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
          <p className="text-sm text-slate-500">{copy.subtitle}</p>
        </div>

        <div className="surface-panel rounded-3xl p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {error}
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-slate-700">
                {copy.roomNumber}
              </label>
              <input
                type="text"
                required
                value={formData.number}
                onChange={(e) =>
                  setFormData({ ...formData, number: e.target.value })
                }
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                placeholder={copy.placeholderNumber}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700">
                  {copy.roomType}
                </label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200 capitalize"
                >
                  {roomTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  {copy.capacity}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="10"
                  value={formData.capacity}
                  onChange={(e) =>
                    setFormData({ ...formData, capacity: e.target.value })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700">
                  {copy.floor}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max="100"
                  value={formData.floor}
                  onChange={(e) =>
                    setFormData({ ...formData, floor: e.target.value })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  {priceLabel}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.pricePerNight}
                  onChange={(e) =>
                    setFormData({ ...formData, pricePerNight: e.target.value })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">
                {copy.status}
              </label>
              <select
                required
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200 capitalize"
              >
                <option value="vacant">{copy.vacant}</option>
                <option value="occupied">{copy.occupied}</option>
                <option value="maintenance">{copy.maintenance}</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">
                {copy.amenities}
              </label>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                {availableAmenities.map((amenity) => (
                  <label
                    key={amenity.value}
                    className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-600"
                  >
                    <input
                      type="checkbox"
                      checked={formData.amenities.includes(amenity.value)}
                      onChange={() => toggleAmenity(amenity.value)}
                      className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                    />
                    <span>{amenity.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">
                {copy.notes}
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                rows={3}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                placeholder={copy.placeholderNotes}
              />
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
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
      </div>
    </Layout>
  );
}
