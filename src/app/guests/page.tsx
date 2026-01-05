'use client';

import { useEffect, useMemo, useState } from 'react';
import Layout from '@/components/Layout';
import Link from 'next/link';
import {
  IconArrowUpDown,
  IconFilter,
  IconFlag,
  IconGrid,
  IconGuests,
  IconList,
  IconMail,
  IconPhone,
  IconPlus,
  IconRefresh,
  IconSearch,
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
  vipStatus: string;
  createdAt: string;
}

type ViewMode = 'table' | 'cards';
type SortKey = 'newest' | 'oldest' | 'name_asc' | 'name_desc';

export default function GuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'vip' | 'regular'>(
    'all'
  );
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Receptionist', role: 'receptionist' });
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const isRtl = language === 'ar';

  const copy =
    language === 'ar'
      ? {
          title: 'الضيوف',
          profiles: 'ملفات الضيوف',
          subtitle:
            'تابع تفضيلات كل ضيف وسجل الإقامة وحالة VIP بوضوح.',
          control: 'إدارة الضيوف',
          addGuest: 'ضيف جديد',
          searchPlaceholder: 'ابحث بالاسم أو الهاتف أو البريد أو الجنسية...',
          filters: 'الفلاتر',
          status: 'الحالة',
          all: 'الكل',
          vip: 'VIP',
          regular: 'عادي',
          sort: 'الترتيب',
          newest: 'الأحدث',
          oldest: 'الأقدم',
          nameAsc: 'الاسم: أ-ي',
          nameDesc: 'الاسم: ي-أ',
          reset: 'إعادة ضبط',
          refresh: 'تحديث',
          refreshing: 'جاري التحديث...',
          export: 'تصدير CSV',
          totalGuests: 'إجمالي الضيوف',
          vipGuests: 'ضيوف VIP',
          regularGuests: 'ضيوف عاديون',
          showing: (filtered: number, total: number) =>
            `عرض ${filtered} من ${total} ضيف`,
          guest: 'الضيف',
          contact: 'التواصل',
          phone: 'الهاتف',
          email: 'البريد الإلكتروني',
          nationality: 'الجنسية',
          statusLabel: 'الحالة',
          registered: 'تاريخ التسجيل',
          action: 'إجراء',
          viewProfile: 'عرض الملف',
          noContact: 'لا توجد بيانات تواصل',
          vipLabel: 'ضيف VIP',
          regularLabel: 'ضيف عادي',
          noGuests: 'لا يوجد ضيوف',
          noGuestsSearch: 'لا توجد نتائج مطابقة.',
          noVipGuests: 'لا يوجد ضيوف VIP حتى الآن.',
          noRegularGuests: 'لا يوجد ضيوف عاديون حتى الآن.',
          noGuestsYet: 'لم يتم تسجيل أي ضيوف بعد.',
          addFirstGuest: 'إضافة أول ضيف',
          loading: 'جاري تحميل الضيوف...',
          loadFailed: 'تعذر تحميل الضيوف',
          notAvailable: 'غير متوفر',
          viewTable: 'عرض جدولي',
          viewCards: 'عرض بطاقات',
        }
      : {
          title: 'Guests',
          profiles: 'Guest profiles',
          subtitle:
            'Keep a clear view of every stay, preference, and VIP history.',
          control: 'Guest control',
          addGuest: 'New guest',
          searchPlaceholder: 'Search by name, phone, email, or nationality...',
          filters: 'Filters',
          status: 'Status',
          all: 'All',
          vip: 'VIP',
          regular: 'Regular',
          sort: 'Sort',
          newest: 'Newest',
          oldest: 'Oldest',
          nameAsc: 'Name A-Z',
          nameDesc: 'Name Z-A',
          reset: 'Reset',
          refresh: 'Refresh',
          refreshing: 'Refreshing...',
          export: 'Export CSV',
          totalGuests: 'Total guests',
          vipGuests: 'VIP guests',
          regularGuests: 'Regular guests',
          showing: (filtered: number, total: number) =>
            `Showing ${filtered} of ${total} guests`,
          guest: 'Guest',
          contact: 'Contact',
          phone: 'Phone',
          email: 'Email',
          nationality: 'Nationality',
          statusLabel: 'Status',
          registered: 'Registered',
          action: 'Action',
          viewProfile: 'View profile',
          noContact: 'No contact info',
          vipLabel: 'VIP guest',
          regularLabel: 'Regular guest',
          noGuests: 'No guests found',
          noGuestsSearch: 'No guests match your search.',
          noVipGuests: 'No VIP guests registered yet.',
          noRegularGuests: 'No regular guests registered yet.',
          noGuestsYet: 'No guests have been registered yet.',
          addFirstGuest: 'Add your first guest',
          loading: 'Loading guests...',
          loadFailed: 'Failed to load guests',
          notAvailable: 'N/A',
          viewTable: 'Table view',
          viewCards: 'Card view',
        };

  useEffect(() => {
    fetchGuests();
  }, []);

  const fetchGuests = async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const response = await fetch('/api/guests', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setGuests(data.guests || []);
      } else {
        setError(copy.loadFailed);
      }
    } catch (error) {
      console.error('Error fetching guests:', error);
      setError(copy.loadFailed);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setSortBy('newest');
    setViewMode('cards');
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const escapeCsv = (value: string) => {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  const exportCsv = () => {
    const rows = sortedGuests.map((guest) => [
      guest.name,
      guest.contactInfo?.phone || '',
      guest.contactInfo?.email || '',
      guest.nationality || '',
      guest.vipStatus === 'vip' ? copy.vip : copy.regular,
      formatDate(guest.createdAt),
    ]);

    const header = [
      copy.guest,
      copy.phone,
      copy.email,
      copy.nationality,
      copy.statusLabel,
      copy.registered,
    ];

    const csv = [header, ...rows]
      .map((row) => row.map((cell) => escapeCsv(String(cell))).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'guests.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const filteredGuests = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return guests.filter((guest) => {
      const status = guest.vipStatus || 'regular';
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!term) return true;
      const name = guest.name?.toLowerCase() || '';
      const phone = guest.contactInfo?.phone?.toLowerCase() || '';
      const email = guest.contactInfo?.email?.toLowerCase() || '';
      const nationality = guest.nationality?.toLowerCase() || '';
      const id = guest._id?.toLowerCase() || '';
      return [name, phone, email, nationality, id].some((value) =>
        value.includes(term)
      );
    });
  }, [guests, searchTerm, statusFilter]);

  const sortedGuests = useMemo(() => {
    const list = [...filteredGuests];
    const getTime = (value?: string) =>
      value ? new Date(value).getTime() : 0;

    switch (sortBy) {
      case 'oldest':
        return list.sort(
          (a, b) => getTime(a.createdAt) - getTime(b.createdAt)
        );
      case 'name_asc':
        return list.sort((a, b) =>
          a.name.localeCompare(b.name, locale, { sensitivity: 'base' })
        );
      case 'name_desc':
        return list.sort((a, b) =>
          b.name.localeCompare(a.name, locale, { sensitivity: 'base' })
        );
      case 'newest':
      default:
        return list.sort(
          (a, b) => getTime(b.createdAt) - getTime(a.createdAt)
        );
    }
  }, [filteredGuests, sortBy, locale]);

  const totalCount = guests.length;
  const vipCount = guests.filter((guest) => guest.vipStatus === 'vip').length;
  const regularCount = guests.filter(
    (guest) => guest.vipStatus !== 'vip'
  ).length;
  const filteredCount = sortedGuests.length;

  const statusFilters = [
    { id: 'all', label: copy.all },
    { id: 'vip', label: copy.vip },
    { id: 'regular', label: copy.regular },
  ] as const;

  if (loading) {
    return (
      <Layout user={user}>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-slate-600">{copy.loading}</div>
        </div>
      </Layout>
    );
  }

  const emptySubtitle = searchTerm
    ? copy.noGuestsSearch
    : statusFilter === 'vip'
    ? copy.noVipGuests
    : statusFilter === 'regular'
    ? copy.noRegularGuests
    : copy.noGuestsYet;

  return (
    <Layout user={user}>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className={isRtl ? 'text-right' : ''}>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              {copy.title}
            </p>
            <h1 className="font-display text-3xl text-slate-900">
              {copy.profiles}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{copy.subtitle}</p>
          </div>
          <Link
            href="/guests/new"
            className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700"
          >
            <IconPlus className="h-4 w-4" />
            {copy.addGuest}
          </Link>
        </div>

        <div className="surface-panel rounded-3xl p-4 md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-600 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
              <IconSearch className="h-4 w-4 text-slate-400" />
              <input
                type="search"
                placeholder={copy.searchPlaceholder}
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fetchGuests(true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              >
                <IconRefresh className="h-4 w-4" />
                {refreshing ? copy.refreshing : copy.refresh}
              </button>
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              >
                <IconArrowUpDown className="h-4 w-4" />
                {copy.export}
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              >
                {copy.reset}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
              {error}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">
                <IconFilter className="h-4 w-4 text-slate-400" />
                {copy.filters}
              </span>
              {statusFilters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatusFilter(item.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    statusFilter === item.id
                      ? 'bg-indigo-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-600">
                <IconArrowUpDown className="h-4 w-4 text-slate-400" />
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as SortKey)}
                  className="bg-transparent text-sm text-slate-700 outline-none"
                >
                  <option value="newest">{copy.newest}</option>
                  <option value="oldest">{copy.oldest}</option>
                  <option value="name_asc">{copy.nameAsc}</option>
                  <option value="name_desc">{copy.nameDesc}</option>
                </select>
              </div>
              <div className="flex items-center rounded-2xl border border-slate-200 bg-white/80 p-1 text-xs font-semibold text-slate-500">
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-label={copy.viewTable}
                  className={`rounded-xl px-2.5 py-1 transition ${
                    viewMode === 'table'
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500'
                  }`}
                >
                  <IconList className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  aria-label={copy.viewCards}
                  className={`rounded-xl px-2.5 py-1 transition ${
                    viewMode === 'cards'
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500'
                  }`}
                >
                  <IconGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              label: copy.totalGuests,
              value: totalCount,
              tone: 'text-slate-900',
            },
            {
              label: copy.vipGuests,
              value: vipCount,
              tone: 'text-amber-600',
            },
            {
              label: copy.regularGuests,
              value: regularCount,
              tone: 'text-violet-600',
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

        {totalCount > 0 && (
          <p className={`text-sm text-slate-500 ${isRtl ? 'text-right' : ''}`}>
            {copy.showing(filteredCount, totalCount)}
          </p>
        )}

        {sortedGuests.length === 0 ? (
          <div className="surface-panel rounded-3xl p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-50 text-violet-600">
              <IconGuests className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-semibold text-slate-900">
              {copy.noGuests}
            </h3>
            <p className="mt-2 text-sm text-slate-500">{emptySubtitle}</p>
            {guests.length === 0 && !searchTerm && statusFilter === 'all' && (
              <Link
                href="/guests/new"
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700"
              >
                <IconPlus className="h-4 w-4" />
                {copy.addFirstGuest}
              </Link>
            )}
          </div>
        ) : viewMode === 'table' ? (
          <div className="surface-panel overflow-x-auto rounded-3xl p-4">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="text-xs uppercase tracking-[0.2em] text-slate-400">
                <tr>
                  <th className="px-4 py-3">{copy.guest}</th>
                  <th className="px-4 py-3">{copy.contact}</th>
                  <th className="px-4 py-3">{copy.nationality}</th>
                  <th className="px-4 py-3">{copy.statusLabel}</th>
                  <th className="px-4 py-3">{copy.registered}</th>
                  <th className="px-4 py-3 text-right">{copy.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedGuests.map((guest) => {
                  const isVip = guest.vipStatus === 'vip';
                  const contactPhone = guest.contactInfo?.phone;
                  const contactEmail = guest.contactInfo?.email;
                  return (
                    <tr key={guest._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                            <IconGuests className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="font-semibold text-slate-900">
                              {guest.name}
                            </div>
                            <div className="text-xs text-slate-400">
                              {guest._id.slice(-6).toUpperCase()}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {contactPhone || contactEmail ? (
                          <div className="space-y-1">
                            {contactPhone && (
                              <div className="flex items-center gap-2">
                                <IconPhone className="h-4 w-4 text-slate-400" />
                                <span>{contactPhone}</span>
                              </div>
                            )}
                            {contactEmail && (
                              <div className="flex items-center gap-2">
                                <IconMail className="h-4 w-4 text-slate-400" />
                                <span>{contactEmail}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            {copy.noContact}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {guest.nationality ? (
                          <div className="flex items-center gap-2">
                            <IconFlag className="h-4 w-4 text-slate-400" />
                            <span>{guest.nationality}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            {copy.notAvailable}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {isVip ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                            <IconStar className="h-3 w-3" />
                            {copy.vipLabel}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                            {copy.regularLabel}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-500">
                        {formatDate(guest.createdAt)}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Link
                          href={`/guests/${guest._id}`}
                          className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                        >
                          {copy.viewProfile}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sortedGuests.map((guest) => {
              const isVip = guest.vipStatus === 'vip';
              const hasContact =
                guest.contactInfo?.phone || guest.contactInfo?.email;
              return (
                <Link
                  key={guest._id}
                  href={`/guests/${guest._id}`}
                  className="surface-panel group rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        {guest.name}
                      </h3>
                      {isVip ? (
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                          <IconStar className="h-3 w-3" />
                          {copy.vipLabel}
                        </span>
                      ) : (
                        <span className="mt-2 inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          {copy.regularLabel}
                        </span>
                      )}
                    </div>
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 group-hover:bg-violet-50 group-hover:text-violet-600">
                      <IconGuests className="h-5 w-5" />
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-600">
                    {guest.contactInfo.phone && (
                      <div className="flex items-center gap-2">
                        <IconPhone className="h-4 w-4 text-slate-400" />
                        <span>{guest.contactInfo.phone}</span>
                      </div>
                    )}
                    {guest.contactInfo.email && (
                      <div className="flex items-center gap-2">
                        <IconMail className="h-4 w-4 text-slate-400" />
                        <span>{guest.contactInfo.email}</span>
                      </div>
                    )}
                    {guest.nationality && (
                      <div className="flex items-center gap-2">
                        <IconFlag className="h-4 w-4 text-slate-400" />
                        <span>{guest.nationality}</span>
                      </div>
                    )}
                    {!hasContact && !guest.nationality && (
                      <p className="text-xs text-slate-400">{copy.noContact}</p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-400">
                    <span>{copy.registered}</span>
                    <span className="font-semibold text-slate-600">
                      {formatDate(guest.createdAt)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
