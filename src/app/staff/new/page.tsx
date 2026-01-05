'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import {
  IconChevronLeft,
  IconInfo,
  IconMail,
  IconStaff,
} from '@/components/Icons';
import { useLanguage } from '@/contexts/LanguageContext';

export default function NewStaffPage() {
  const router = useRouter();
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Manager', role: 'manager' });
  const { language } = useLanguage();
  const isRtl = language === 'ar';

  const copy =
    language === 'ar'
      ? {
          back: 'العودة إلى الفريق',
          title: 'إضافة موظف',
          subtitle: 'قم بإنشاء حساب جديد لموظف داخل النظام.',
          name: 'الاسم الكامل *',
          username: 'اسم المستخدم *',
          email: 'البريد الإلكتروني',
          password: 'كلمة المرور *',
          role: 'الدور *',
          status: 'الحالة',
          active: 'نشط',
          inactive: 'غير نشط',
          manager: 'مدير',
          supervisor: 'مشرف',
          receptionist: 'استقبال',
          create: 'إنشاء الموظف',
          creating: 'جاري الإنشاء...',
          cancel: 'إلغاء',
          placeholderName: 'مثال: محمد أحمد',
          placeholderUsername: 'مثال: mohammed',
          placeholderEmail: 'مثال: staff@email.com',
          placeholderPassword: '********',
          summaryTitle: 'ملخص الحساب',
          summaryName: 'الاسم',
          summaryUsername: 'اسم المستخدم',
          summaryRole: 'الدور',
          summaryStatus: 'الحالة',
          notAvailable: 'غير متوفر',
          errorCreate: 'تعذر إنشاء الموظف',
          errorGeneric: 'حدث خطأ أثناء إنشاء الموظف',
        }
      : {
          back: 'Back to staff',
          title: 'Add staff member',
          subtitle: 'Create a new staff account for the system.',
          name: 'Full name *',
          username: 'Username *',
          email: 'Email address',
          password: 'Password *',
          role: 'Role *',
          status: 'Status',
          active: 'Active',
          inactive: 'Inactive',
          manager: 'Manager',
          supervisor: 'Supervisor',
          receptionist: 'Receptionist',
          create: 'Create staff member',
          creating: 'Creating...',
          cancel: 'Cancel',
          placeholderName: 'e.g., Mohammed Ahmed',
          placeholderUsername: 'e.g., mohammed',
          placeholderEmail: 'e.g., staff@email.com',
          placeholderPassword: '********',
          summaryTitle: 'Account summary',
          summaryName: 'Name',
          summaryUsername: 'Username',
          summaryRole: 'Role',
          summaryStatus: 'Status',
          notAvailable: 'N/A',
          errorCreate: 'Failed to create staff member',
          errorGeneric: 'An error occurred while creating the staff member',
        };

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'receptionist',
    isActive: true,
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
        username: formData.username.trim(),
        email: formData.email.trim() || undefined,
        password: formData.password,
        role: formData.role,
        isActive: formData.isActive,
      };

      const response = await fetch('/api/staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        router.push('/staff');
      } else {
        const data = await response.json();
        setError(data.error || copy.errorCreate);
      }
    } catch (error) {
      console.error('Create staff error:', error);
      setError(copy.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  const roleLabel =
    formData.role === 'manager'
      ? copy.manager
      : formData.role === 'supervisor'
      ? copy.supervisor
      : copy.receptionist;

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
                  <IconStaff className="h-4 w-4 text-slate-400" />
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
                    {copy.username}
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
                    <IconInfo className="h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formData.username}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          username: event.target.value,
                        })
                      }
                      className="w-full bg-transparent text-sm text-slate-700 outline-none"
                      placeholder={copy.placeholderUsername}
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
                    {copy.password}
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(event) =>
                      setFormData({ ...formData, password: event.target.value })
                    }
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                    placeholder={copy.placeholderPassword}
                  />
                </div>

                <div>
                  <label
                    className={`text-sm font-medium text-slate-700 ${
                      isRtl ? 'text-right' : ''
                    }`}
                  >
                    {copy.role}
                  </label>
                  <select
                    required
                    value={formData.role}
                    onChange={(event) =>
                      setFormData({ ...formData, role: event.target.value })
                    }
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  >
                    <option value="manager">{copy.manager}</option>
                    <option value="supervisor">{copy.supervisor}</option>
                    <option value="receptionist">{copy.receptionist}</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  className={`text-sm font-medium text-slate-700 ${
                    isRtl ? 'text-right' : ''
                  }`}
                >
                  {copy.status}
                </label>
                <select
                  value={formData.isActive ? 'active' : 'inactive'}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      isActive: event.target.value === 'active',
                    })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                >
                  <option value="active">{copy.active}</option>
                  <option value="inactive">{copy.inactive}</option>
                </select>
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
                <span>{copy.summaryUsername}</span>
                <span className="font-semibold text-slate-900">
                  {formData.username.trim() || copy.notAvailable}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>{copy.summaryRole}</span>
                <span className="font-semibold text-slate-900">{roleLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <span>{copy.summaryStatus}</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    formData.isActive
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {formData.isActive ? copy.active : copy.inactive}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
