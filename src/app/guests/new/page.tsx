'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import {
  IconChevronLeft,
  IconFlag,
  IconInfo,
  IconMail,
  IconPhone,
  IconStar,
  IconGuests,
} from '@/components/Icons';
import { useLanguage } from '@/contexts/LanguageContext';

export default function NewGuestPage() {
  const router = useRouter();
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Receptionist', role: 'receptionist' });
  const { language } = useLanguage();
  const isRtl = language === 'ar';

  const copy =
    language === 'ar'
      ? {
          back: 'العودة إلى الضيوف',
          title: 'ضيف جديد',
          subtitle: 'أضف بيانات الضيف وبيانات التواصل بسرعة.',
          name: 'اسم الضيف *',
          phone: 'رقم الهاتف',
          email: 'البريد الإلكتروني',
          nationality: 'الجنسية',
          idType: 'نوع الهوية',
          idNumber: 'رقم الهوية',
          vipStatus: 'تصنيف الضيف',
          vip: 'VIP',
          regular: 'عادي',
          notes: 'ملاحظات',
          create: 'إضافة الضيف',
          creating: 'جاري الإضافة...',
          cancel: 'إلغاء',
          placeholderName: 'مثال: أحمد محمد',
          placeholderPhone: 'مثال: 05xxxxxxxx',
          placeholderEmail: 'مثال: guest@email.com',
          placeholderNationality: 'مثال: سعودي',
          placeholderIdType: 'مثال: جواز سفر',
          placeholderIdNumber: 'مثال: A1234567',
          placeholderNotes: 'ملاحظات خاصة بالضيف...',
          summaryTitle: 'ملخص الضيف',
          summaryName: 'الاسم',
          summaryContact: 'التواصل',
          summaryNationality: 'الجنسية',
          summaryId: 'الهوية',
          summaryStatus: 'الحالة',
          notAvailable: 'غير متوفر',
          vipLabel: 'ضيف VIP',
          regularLabel: 'ضيف عادي',
          errorCreate: 'تعذر إضافة الضيف',
          errorGeneric: 'حدث خطأ أثناء إضافة الضيف',
        }
      : {
          back: 'Back to guests',
          title: 'New guest',
          subtitle: 'Add guest details and contact information.',
          name: 'Guest name *',
          phone: 'Phone number',
          email: 'Email address',
          nationality: 'Nationality',
          idType: 'ID type',
          idNumber: 'ID number',
          vipStatus: 'Guest status',
          vip: 'VIP',
          regular: 'Regular',
          notes: 'Notes',
          create: 'Add guest',
          creating: 'Adding...',
          cancel: 'Cancel',
          placeholderName: 'e.g., Ahmed Mohamed',
          placeholderPhone: 'e.g., +966 5xxxxxxx',
          placeholderEmail: 'e.g., guest@email.com',
          placeholderNationality: 'e.g., Saudi',
          placeholderIdType: 'e.g., Passport',
          placeholderIdNumber: 'e.g., A1234567',
          placeholderNotes: 'Any special notes about the guest...',
          summaryTitle: 'Guest summary',
          summaryName: 'Name',
          summaryContact: 'Contact',
          summaryNationality: 'Nationality',
          summaryId: 'ID',
          summaryStatus: 'Status',
          notAvailable: 'N/A',
          vipLabel: 'VIP guest',
          regularLabel: 'Regular guest',
          errorCreate: 'Failed to add guest',
          errorGeneric: 'An error occurred while adding the guest',
        };

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    nationality: '',
    idType: '',
    idNumber: '',
    vipStatus: 'regular',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name: formData.name.trim(),
        contactInfo: {
          phone: formData.phone.trim() || undefined,
          email: formData.email.trim() || undefined,
        },
        nationality: formData.nationality.trim() || undefined,
        idDocument:
          formData.idType.trim() || formData.idNumber.trim()
            ? {
                type: formData.idType.trim(),
                number: formData.idNumber.trim(),
              }
            : undefined,
        vipStatus: formData.vipStatus,
        notes: formData.notes.trim() || undefined,
      };

      const response = await fetch('/api/guests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        const guestId = data?.guest?._id;
        router.push(guestId ? `/guests/${guestId}` : '/guests');
      } else {
        const data = await response.json();
        setError(data.error || copy.errorCreate);
      }
    } catch (error) {
      console.error('Create guest error:', error);
      setError(copy.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  const contactSummary =
    formData.phone.trim() ||
    formData.email.trim() ||
    copy.notAvailable;

  const idSummary =
    formData.idType.trim() || formData.idNumber.trim()
      ? `${formData.idType.trim() || copy.notAvailable} ${
          formData.idNumber.trim() || ''
        }`.trim()
      : copy.notAvailable;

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
          <h1 className="font-display text-3xl text-slate-900">
            {copy.title}
          </h1>
          <p className="text-sm text-slate-500">{copy.subtitle}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="surface-panel rounded-3xl p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                  {error}
                </div>
              )}

              <div>
                <label
                  className={`text-sm font-medium text-slate-700 ${
                    isRtl ? 'text-right' : ''
                  }`}
                >
                  {copy.name}
                </label>
                <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                  <IconGuests className="h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(event) =>
                      setFormData({ ...formData, name: event.target.value })
                    }
                    className="w-full bg-transparent text-sm text-slate-700 outline-none"
                    placeholder={copy.placeholderName}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.phone}
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                    <IconPhone className="h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(event) =>
                        setFormData({ ...formData, phone: event.target.value })
                      }
                      className="w-full bg-transparent text-sm text-slate-700 outline-none"
                      placeholder={copy.placeholderPhone}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.email}
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                    <IconMail className="h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(event) =>
                        setFormData({ ...formData, email: event.target.value })
                      }
                      className="w-full bg-transparent text-sm text-slate-700 outline-none"
                      placeholder={copy.placeholderEmail}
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
                    {copy.nationality}
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                    <IconFlag className="h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={formData.nationality}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          nationality: event.target.value,
                        })
                      }
                      className="w-full bg-transparent text-sm text-slate-700 outline-none"
                      placeholder={copy.placeholderNationality}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.vipStatus}
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                    <IconStar className="h-4 w-4 text-slate-400" />
                    <select
                      value={formData.vipStatus}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          vipStatus: event.target.value,
                        })
                      }
                      className="w-full bg-transparent text-sm text-slate-700 outline-none"
                    >
                      <option value="regular">{copy.regular}</option>
                      <option value="vip">{copy.vip}</option>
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
                    {copy.idType}
                  </label>
                  <input
                    type="text"
                    value={formData.idType}
                    onChange={(event) =>
                      setFormData({ ...formData, idType: event.target.value })
                    }
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                    placeholder={copy.placeholderIdType}
                  />
                </div>

                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.idNumber}
                  </label>
                  <input
                    type="text"
                    value={formData.idNumber}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        idNumber: event.target.value,
                      })
                    }
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                    placeholder={copy.placeholderIdNumber}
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
                <div className="mt-2 flex items-start gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                  <IconInfo className="h-4 w-4 text-slate-400" />
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(event) =>
                      setFormData({ ...formData, notes: event.target.value })
                    }
                    className="w-full bg-transparent text-sm text-slate-700 outline-none"
                    placeholder={copy.placeholderNotes}
                  />
                </div>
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

          <aside className="surface-panel rounded-3xl p-6">
            <h2 className="font-display text-lg text-slate-900">
              {copy.summaryTitle}
            </h2>
            <div className="mt-4 space-y-4 text-sm text-slate-600">
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryName}</span>
                <span className="font-semibold text-slate-900">
                  {formData.name.trim() || copy.notAvailable}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryContact}</span>
                <span className="font-semibold text-slate-900">
                  {contactSummary}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryNationality}</span>
                <span className="font-semibold text-slate-900">
                  {formData.nationality.trim() || copy.notAvailable}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryId}</span>
                <span className="font-semibold text-slate-900">{idSummary}</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <span>{copy.summaryStatus}</span>
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                  <IconStar className="h-3 w-3 text-amber-500" />
                  {formData.vipStatus === 'vip'
                    ? copy.vipLabel
                    : copy.regularLabel}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
