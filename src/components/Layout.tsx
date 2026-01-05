'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  IconBell,
  IconCalendar,
  IconChevronLeft,
  IconDashboard,
  IconGuests,
  IconLogout,
  IconMenu,
  IconMoon,
  IconReceipt,
  IconReports,
  IconRoom,
  IconSearch,
  IconSettings,
  IconSun,
  IconStaff,
} from '@/components/Icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';

type UserRole = 'manager' | 'supervisor' | 'receptionist';

interface LayoutProps {
  children: React.ReactNode;
  user?: {
    name: string;
    role: UserRole;
  };
}

export default function Layout({ children, user }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const isRtl = language === 'ar';
  const isDark = theme === 'dark';

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const navigation = [
    {
      labelKey: 'navDashboard',
      href: '/dashboard',
      icon: IconDashboard,
      roles: ['manager', 'supervisor', 'receptionist'],
    },
    {
      labelKey: 'navRooms',
      href: '/rooms',
      icon: IconRoom,
      roles: ['manager', 'supervisor', 'receptionist'],
    },
    {
      labelKey: 'navReservations',
      href: '/reservations',
      icon: IconCalendar,
      roles: ['manager', 'supervisor', 'receptionist'],
    },
    {
      labelKey: 'navInvoices',
      href: '/invoices',
      icon: IconReceipt,
      roles: ['manager', 'supervisor', 'receptionist'],
    },
    {
      labelKey: 'navGuests',
      href: '/guests',
      icon: IconGuests,
      roles: ['manager', 'supervisor', 'receptionist'],
    },
    {
      labelKey: 'navStaff',
      href: '/staff',
      icon: IconStaff,
      roles: ['manager'],
    },
    {
      labelKey: 'navReports',
      href: '/reports',
      icon: IconReports,
      roles: ['manager', 'supervisor'],
    },
    {
      labelKey: 'navNotifications',
      href: '/notifications',
      icon: IconBell,
      roles: ['manager', 'supervisor', 'receptionist'],
    },
    {
      labelKey: 'navSettings',
      href: '/settings',
      icon: IconSettings,
      roles: ['manager', 'supervisor', 'receptionist'],
    },
  ] as const;

  const filteredNavigation = user
    ? navigation.filter((item) => (item.roles as readonly string[]).includes(user.role))
    : navigation;

  const roleLabel =
    user?.role && language === 'ar'
      ? {
          manager: 'مدير',
          supervisor: 'مشرف',
          receptionist: 'موظف استقبال',
        }[user.role] || user.role
      : user?.role;

  return (
    <div className="min-h-screen">
      {sidebarOpen && (
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className={`fixed inset-0 z-30 ${
            isDark ? 'bg-slate-950/40' : 'bg-slate-900/20'
          } backdrop-blur-sm lg:hidden`}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed top-0 ${
          isRtl ? 'right-0' : 'left-0'
        } z-40 h-screen w-72 transform transition-transform lg:translate-x-0 ${
          sidebarOpen
            ? 'translate-x-0'
            : isRtl
            ? 'translate-x-full'
            : '-translate-x-full'
        }`}
      >
        <div
          className={`h-full overflow-y-auto border-slate-200/40 px-4 pb-6 pt-6 backdrop-blur-xl ${
            isRtl ? 'border-l' : 'border-r'
          } ${isDark ? 'bg-slate-950/90' : 'bg-white/80'}`}
        >
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <span className="logo-glow logo-float flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-white shadow-lg shadow-violet-600/20">
                <img
                  src="/LOGO.png"
                  alt="NIURA"
                  className="h-8 w-auto drop-shadow-sm"
                  loading="eager"
                  decoding="async"
                />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {t('appSuite')}
                </p>
                <h1 className="font-display text-lg font-semibold text-slate-900">
                  NIURA
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-xl border border-slate-200/60 bg-slate-100/70 p-2 text-slate-500 transition hover:text-slate-900 lg:hidden"
              aria-label="Hide sidebar"
            >
              <IconChevronLeft className="h-4 w-4" />
            </button>
          </div>

          {user && (
            <div className="mt-6 rounded-2xl border border-slate-200/40 bg-slate-100/80 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500 text-sm font-semibold uppercase text-white">
                  {user.name?.slice(0, 1) || 'U'}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {user.name}
                  </p>
                  <p className="text-xs capitalize text-slate-500">
                    {roleLabel}
                  </p>
                </div>
              </div>
            </div>
          )}

          <nav className="mt-6 space-y-1.5">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              const ItemIcon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-violet-50 text-violet-700 shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      isActive
                        ? 'bg-violet-500/15 text-violet-500'
                        : 'bg-slate-100 text-slate-500 group-hover:text-slate-900'
                    }`}
                  >
                    <ItemIcon className="h-5 w-5" />
                  </span>
                  <span>{t(item.labelKey)}</span>
                </Link>
              );
            })}
          </nav>

          <div className="absolute bottom-6 left-4 right-4">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200/60 bg-slate-100/70 px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:text-rose-400"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
                <IconLogout className="h-5 w-5" />
              </span>
              <span>{t('signOut')}</span>
            </button>
          </div>
        </div>
      </aside>

      <div className={isRtl ? 'lg:mr-72' : 'lg:ml-72'}>
        <header className="sticky top-0 z-20 border-b border-slate-200/40 bg-slate-50/80 px-4 py-4 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-xl border border-slate-200/60 bg-slate-100/70 p-2 text-slate-600 transition hover:text-slate-900 lg:hidden"
              aria-label="Toggle menu"
            >
              <IconMenu className="h-5 w-5" />
            </button>

            <div className="flex flex-1 items-center gap-3">
              <div className="hidden w-full max-w-md items-center gap-3 rounded-2xl border border-slate-200/60 bg-slate-100/70 px-4 py-2 text-sm text-slate-500 shadow-sm md:flex">
                <IconSearch className="h-4 w-4" />
                <input
                  type="search"
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden rounded-2xl border border-slate-200/60 bg-slate-100/70 px-3 py-2 text-xs font-medium text-slate-500 sm:block">
                {new Date().toLocaleDateString(locale, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
              <div className="flex items-center rounded-2xl border border-slate-200/60 bg-slate-100/70 p-1 text-xs font-semibold text-slate-500">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`rounded-xl px-2.5 py-1 transition ${
                    theme === 'light'
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500'
                  }`}
                  title={t('themeLight')}
                  aria-label={t('themeLight')}
                >
                  <IconSun className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`rounded-xl px-2.5 py-1 transition ${
                    theme === 'dark'
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500'
                  }`}
                  title={t('themeDark')}
                  aria-label={t('themeDark')}
                >
                  <IconMoon className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center rounded-2xl border border-slate-200/60 bg-slate-100/70 p-1 text-xs font-semibold text-slate-500">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`rounded-xl px-2.5 py-1 transition ${
                    language === 'en'
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('ar')}
                  className={`rounded-xl px-2.5 py-1 transition ${
                    language === 'ar'
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500'
                  }`}
                >
                  AR
                </button>
              </div>
              <button
                type="button"
                className="relative rounded-xl border border-slate-200/60 bg-slate-100/70 p-2 text-slate-600 transition hover:text-slate-900"
                aria-label="Notifications"
              >
                <IconBell className="h-5 w-5" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500"></span>
              </button>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
