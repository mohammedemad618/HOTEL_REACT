'use client';

import { useEffect, useMemo, useState } from 'react';
import Layout from '@/components/Layout';
import Link from 'next/link';
import {
  IconArrowUpDown,
  IconFilter,
  IconGrid,
  IconList,
  IconMail,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconStaff,
} from '@/components/Icons';
import { useLanguage } from '@/contexts/LanguageContext';

interface StaffMember {
  _id: string;
  name: string;
  username: string;
  email?: string;
  role: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

type ViewMode = 'table' | 'cards';
type SortKey = 'newest' | 'oldest' | 'name_asc' | 'name_desc' | 'last_login';

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Manager', role: 'manager' });
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const isRtl = language === 'ar';

  const copy =
    language === 'ar'
      ? {
          title: 'فريق العمل',
          subtitle: 'إدارة الموظفين والأدوار والحالة التشغيلية بسهولة.',
          team: 'أعضاء الفريق',
          addStaff: 'موظف جديد',
          searchPlaceholder: 'ابحث بالاسم أو اسم المستخدم أو البريد...',
          filters: 'الفلاتر',
          role: 'الدور',
          status: 'الحالة',
          all: 'الكل',
          manager: 'مدير',
          supervisor: 'مشرف',
          receptionist: 'استقبال',
          active: 'نشط',
          inactive: 'غير نشط',
          sort: 'الترتيب',
          newest: 'الأحدث',
          oldest: 'الأقدم',
          nameAsc: 'الاسم: أ-ي',
          nameDesc: 'الاسم: ي-أ',
          lastLogin: 'آخر تسجيل دخول',
          reset: 'إعادة ضبط',
          refresh: 'تحديث',
          refreshing: 'جاري التحديث...',
          export: 'تصدير CSV',
          totalStaff: 'إجمالي الفريق',
          activeStaff: 'نشط',
          inactiveStaff: 'غير نشط',
          showing: (filtered: number, total: number) =>
            `عرض ${filtered} من ${total} موظف`,
          name: 'الاسم',
          username: 'اسم المستخدم',
          email: 'البريد الإلكتروني',
          statusLabel: 'الحالة',
          registered: 'تاريخ الإضافة',
          noStaff: 'لا يوجد موظفون',
          noStaffSearch: 'لا توجد نتائج مطابقة.',
          noStaffYet: 'لم يتم إضافة أي موظفين بعد.',
          addFirst: 'إضافة أول موظف',
          loading: 'جاري تحميل الفريق...',
          loadFailed: 'تعذر تحميل بيانات الفريق',
          notAvailable: 'غير متوفر',
          viewTable: 'عرض جدولي',
          viewCards: 'عرض بطاقات',
        }
      : {
          title: 'Staff',
          subtitle: 'Manage staff members, roles, and activity status.',
          team: 'Team members',
          addStaff: 'New staff',
          searchPlaceholder: 'Search by name, username, or email...',
          filters: 'Filters',
          role: 'Role',
          status: 'Status',
          all: 'All',
          manager: 'Manager',
          supervisor: 'Supervisor',
          receptionist: 'Receptionist',
          active: 'Active',
          inactive: 'Inactive',
          sort: 'Sort',
          newest: 'Newest',
          oldest: 'Oldest',
          nameAsc: 'Name A-Z',
          nameDesc: 'Name Z-A',
          lastLogin: 'Last login',
          reset: 'Reset',
          refresh: 'Refresh',
          refreshing: 'Refreshing...',
          export: 'Export CSV',
          totalStaff: 'Total staff',
          activeStaff: 'Active',
          inactiveStaff: 'Inactive',
          showing: (filtered: number, total: number) =>
            `Showing ${filtered} of ${total} staff`,
          name: 'Name',
          username: 'Username',
          email: 'Email',
          statusLabel: 'Status',
          registered: 'Added on',
          noStaff: 'No staff found',
          noStaffSearch: 'No staff match your search.',
          noStaffYet: 'No staff members have been added yet.',
          addFirst: 'Add your first staff member',
          loading: 'Loading staff...',
          loadFailed: 'Failed to load staff',
          notAvailable: 'N/A',
          viewTable: 'Table view',
          viewCards: 'Card view',
        };

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const response = await fetch('/api/staff', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setStaff(data.users || []);
      } else {
        setError(copy.loadFailed);
      }
    } catch (error) {
      console.error('Error fetching staff:', error);
      setError(copy.loadFailed);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setRoleFilter('all');
    setStatusFilter('all');
    setSortBy('newest');
    setViewMode('table');
  };

  const formatDate = (date?: string) => {
    if (!date) return copy.notAvailable;
    return new Date(date).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatRole = (role: string) => {
    if (role === 'manager') return copy.manager;
    if (role === 'supervisor') return copy.supervisor;
    if (role === 'receptionist') return copy.receptionist;
    return role;
  };

  const escapeCsv = (value: string) => {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  const exportCsv = () => {
    const headers = [
      copy.name,
      copy.username,
      copy.email,
      copy.role,
      copy.statusLabel,
      copy.lastLogin,
      copy.registered,
    ];

    const rows = sortedStaff.map((member) => [
      member.name,
      member.username,
      member.email || '',
      formatRole(member.role),
      member.isActive ? copy.active : copy.inactive,
      formatDate(member.lastLogin),
      formatDate(member.createdAt),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsv(String(cell))).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'staff.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const filteredStaff = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return staff.filter((member) => {
      if (roleFilter !== 'all' && member.role !== roleFilter) return false;
      if (statusFilter === 'active' && !member.isActive) return false;
      if (statusFilter === 'inactive' && member.isActive) return false;
      if (!term) return true;
      const name = member.name?.toLowerCase() || '';
      const username = member.username?.toLowerCase() || '';
      const email = member.email?.toLowerCase() || '';
      const role = member.role?.toLowerCase() || '';
      return [name, username, email, role].some((value) =>
        value.includes(term)
      );
    });
  }, [staff, searchTerm, roleFilter, statusFilter]);

  const sortedStaff = useMemo(() => {
    const list = [...filteredStaff];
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
      case 'last_login':
        return list.sort(
          (a, b) => getTime(b.lastLogin) - getTime(a.lastLogin)
        );
      case 'newest':
      default:
        return list.sort(
          (a, b) => getTime(b.createdAt) - getTime(a.createdAt)
        );
    }
  }, [filteredStaff, sortBy, locale]);

  const totalCount = staff.length;
  const activeCount = staff.filter((member) => member.isActive).length;
  const inactiveCount = totalCount - activeCount;
  const filteredCount = sortedStaff.length;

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
    ? copy.noStaffSearch
    : copy.noStaffYet;

  return (
    <Layout user={user}>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className={isRtl ? 'text-right' : ''}>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              {copy.title}
            </p>
            <h1 className="font-display text-3xl text-slate-900">
              {copy.team}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{copy.subtitle}</p>
          </div>
          <Link
            href="/staff/new"
            className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700"
          >
            <IconPlus className="h-4 w-4" />
            {copy.addStaff}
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
                onClick={() => fetchStaff(true)}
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
              <div className="flex items-center gap-2 rounded-full bg-slate-100 px-2 py-1.5 text-xs font-semibold text-slate-500">
                <span>{copy.role}</span>
                <select
                  value={roleFilter}
                  onChange={(event) => setRoleFilter(event.target.value)}
                  className="bg-transparent text-xs text-slate-600 outline-none"
                >
                  <option value="all">{copy.all}</option>
                  <option value="manager">{copy.manager}</option>
                  <option value="supervisor">{copy.supervisor}</option>
                  <option value="receptionist">{copy.receptionist}</option>
                </select>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-slate-100 px-2 py-1.5 text-xs font-semibold text-slate-500">
                <span>{copy.status}</span>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="bg-transparent text-xs text-slate-600 outline-none"
                >
                  <option value="all">{copy.all}</option>
                  <option value="active">{copy.active}</option>
                  <option value="inactive">{copy.inactive}</option>
                </select>
              </div>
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
                  <option value="last_login">{copy.lastLogin}</option>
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
              label: copy.totalStaff,
              value: totalCount,
              tone: 'text-slate-900',
            },
            {
              label: copy.activeStaff,
              value: activeCount,
              tone: 'text-emerald-600',
            },
            {
              label: copy.inactiveStaff,
              value: inactiveCount,
              tone: 'text-rose-600',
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

        {sortedStaff.length === 0 ? (
          <div className="surface-panel rounded-3xl p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-50 text-violet-600">
              <IconStaff className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-semibold text-slate-900">
              {copy.noStaff}
            </h3>
            <p className="mt-2 text-sm text-slate-500">{emptySubtitle}</p>
            {!searchTerm && totalCount === 0 && (
              <Link
                href="/staff/new"
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700"
              >
                <IconPlus className="h-4 w-4" />
                {copy.addFirst}
              </Link>
            )}
          </div>
        ) : viewMode === 'table' ? (
          <div className="surface-panel overflow-x-auto rounded-3xl p-4">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="text-xs uppercase tracking-[0.2em] text-slate-400">
                <tr>
                  <th className="px-4 py-3">{copy.name}</th>
                  <th className="px-4 py-3">{copy.username}</th>
                  <th className="px-4 py-3">{copy.email}</th>
                  <th className="px-4 py-3">{copy.role}</th>
                  <th className="px-4 py-3">{copy.statusLabel}</th>
                  <th className="px-4 py-3">{copy.lastLogin}</th>
                  <th className="px-4 py-3">{copy.registered}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedStaff.map((member) => (
                  <tr key={member._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                          <IconStaff className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="font-semibold text-slate-900">
                            {member.name}
                          </div>
                          <div className="text-xs text-slate-400">
                            {formatRole(member.role)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-500">
                      @{member.username}
                    </td>
                    <td className="px-4 py-4">
                      {member.email ? (
                        <div className="flex items-center gap-2">
                          <IconMail className="h-4 w-4 text-slate-400" />
                          <span>{member.email}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {copy.notAvailable}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">{formatRole(member.role)}</td>
                    <td className="px-4 py-4">
                      {member.isActive ? (
                        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          {copy.active}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                          {copy.inactive}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-500">
                      {formatDate(member.lastLogin)}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-500">
                      {formatDate(member.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sortedStaff.map((member) => (
              <div
                key={member._id}
                className="surface-panel rounded-2xl p-6"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {member.name}
                    </h3>
                    <p className="text-sm text-slate-500">
                      @{member.username}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                    <IconStaff className="h-5 w-5" />
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <div className="flex items-center justify-between">
                    <span>{copy.role}</span>
                    <span className="font-semibold text-slate-900">
                      {formatRole(member.role)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{copy.statusLabel}</span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        member.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {member.isActive ? copy.active : copy.inactive}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{copy.lastLogin}</span>
                    <span className="font-semibold text-slate-900">
                      {formatDate(member.lastLogin)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{copy.registered}</span>
                    <span className="font-semibold text-slate-900">
                      {formatDate(member.createdAt)}
                    </span>
                  </div>
                </div>
                {member.email && (
                  <div className="mt-4 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-600">
                    <IconMail className="h-4 w-4 text-slate-400" />
                    <span>{member.email}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
