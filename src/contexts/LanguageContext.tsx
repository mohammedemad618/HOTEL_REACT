'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Language = 'en' | 'ar';

const translations = {
  navDashboard: { en: 'Dashboard', ar: 'لوحة التحكم' },
  navRooms: { en: 'Rooms', ar: 'الغرف' },
  navReservations: { en: 'Reservations', ar: 'الحجوزات' },
  navInvoices: { en: 'Invoices', ar: 'الفواتير' },
  navGuests: { en: 'Guests', ar: 'النزلاء' },
  navStaff: { en: 'Staff', ar: 'الموظفون' },
  navReports: { en: 'Reports', ar: 'التقارير' },
  navNotifications: { en: 'Notifications', ar: 'الإشعارات' },
  navSettings: { en: 'Settings', ar: 'الإعدادات' },
  themeLight: { en: 'Day mode', ar: 'الوضع النهاري' },
  themeDark: { en: 'Night mode', ar: 'الوضع الليلي' },
  searchPlaceholder: {
    en: 'Search rooms, guests, reservations...',
    ar: 'ابحث عن الغرف أو النزلاء أو الحجوزات...',
  },
  signOut: { en: 'Sign out', ar: 'تسجيل الخروج' },
  language: { en: 'Language', ar: 'اللغة' },
  english: { en: 'English', ar: 'الإنجليزية' },
  arabic: { en: 'Arabic', ar: 'العربية' },
  appSuite: { en: 'NIURA Suite', ar: 'NIURA Suite' },
  settingsTitle: { en: 'Settings', ar: 'الإعدادات' },
  settingsSubtitle: {
    en: 'Manage appearance, language, and preferences.',
    ar: 'إدارة المظهر واللغة والتفضيلات.',
  },
} as const;

type TranslationKey = keyof typeof translations;

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const stored = window.localStorage.getItem('hms-language');
    if (stored === 'en' || stored === 'ar') {
      setLanguage(stored);
      return;
    }
    const browser = navigator.language?.toLowerCase().startsWith('ar')
      ? 'ar'
      : 'en';
    setLanguage(browser);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('data-lang', language);
    window.localStorage.setItem('hms-language', language);
  }, [language]);

  const t = useMemo(() => {
    return (key: TranslationKey) =>
      translations[key]?.[language] || translations[key]?.en || key;
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
    }),
    [language, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
