'use client';

import { useEffect, useMemo, useState } from 'react';
import Layout from '@/components/Layout';
import {
  IconBell,
  IconCalendar,
  IconInfo,
  IconMail,
  IconPhone,
  IconRefresh,
  IconSettings,
  IconSpark,
} from '@/components/Icons';
import { CurrencyCode, useCurrency } from '@/contexts/CurrencyContext';
import { useLanguage } from '@/contexts/LanguageContext';

type ToggleOption = {
  id: string;
  label: string;
  description: string;
};

type SettingState = {
  profile: {
    displayName: string;
    email: string;
    phone: string;
  };
  notifications: {
    inApp: boolean;
    email: boolean;
    sms: boolean;
  };
  preferences: {
    compactMode: boolean;
    reduceMotion: boolean;
  };
  security: {
    sessionTimeout: string;
    weekStartsOn: string;
    timeZone: string;
  };
};

const defaultSettings: SettingState = {
  profile: {
    displayName: '',
    email: '',
    phone: '',
  },
  notifications: {
    inApp: true,
    email: true,
    sms: false,
  },
  preferences: {
    compactMode: false,
    reduceMotion: false,
  },
  security: {
    sessionTimeout: '30',
    weekStartsOn: 'monday',
    timeZone: 'UTC',
  },
};

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 transition hover:border-slate-200">
      <span>
        <span className="block text-sm font-semibold text-slate-800">
          {label}
        </span>
        <span className="block text-xs text-slate-500">{description}</span>
      </span>
      <span className="relative inline-flex h-6 w-11 items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="h-6 w-11 rounded-full bg-slate-200 transition peer-checked:bg-violet-600" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export default function SettingsPage() {
  const { language, setLanguage, t } = useLanguage();
  const { currency, setCurrency } = useCurrency();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const [settings, setSettings] = useState<SettingState>(defaultSettings);
  const [loaded, setLoaded] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const user = undefined;

  const resolvedTimeZone = useMemo(() => {
    if (typeof Intl === 'undefined') return 'UTC';
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  }, []);

  const copy =
    language === 'ar'
      ? {
          title: 'الإعدادات',
          headline: 'خصص لوحة التحكم لتناسب فريقك.',
          subtitle: 'تغيير اللغة، التنبيهات، والتفضيلات العامة.',
          badge: 'يحفظ محلياً',
          saved: 'آخر حفظ',
          profile: 'الملف الشخصي',
          profileHint:
            'تُحفظ معلومات التواصل محلياً لتسريع تجربة الفريق.',
          displayName: 'اسم العرض',
          email: 'البريد الإلكتروني',
          phone: 'رقم الجوال',
          notifications: 'التنبيهات',
          notificationsHint: 'تحكم في قنوات التنبيه الأساسية.',
          inApp: 'تنبيهات داخل النظام',
          inAppHint: 'إظهار تنبيهات فورية داخل الواجهة.',
          emailAlerts: 'تنبيهات البريد الإلكتروني',
          emailAlertsHint: 'إرسال ملخصات التشغيل عبر البريد.',
          smsAlerts: 'رسائل قصيرة',
          smsAlertsHint: 'تفعيل التنبيهات العاجلة عبر SMS.',
          preferences: 'تفضيلات الواجهة',
          preferencesHint: 'اضبط الواجهة حسب أسلوب العمل.',
          compact: 'وضع مضغوط',
          compactHint: 'تقليل المسافات لعرض بيانات أكثر.',
          reduceMotion: 'تقليل الحركة',
          reduceMotionHint: 'تقليل تأثيرات الحركة لتجربة أكثر هدوءاً.',
          languageCard: 'اللغة',
          languageHint: 'اختر لغة لوحة التحكم الأساسية.',
          currency: '??????',
          currencyHint: '???? ???? ???????? ?????????? ??????.',
          currencyUsd: '????? ?????? (USD)',
          currencySar: '???? ????? (SAR)',
          currencyIqd: '????? ????? (IQD)',
          currencySyp: '???? ????? (SYP)',
          currencyEgp: '???? ???? (EGP)',
          system: 'إعدادات النظام',
          systemHint: 'تعيين التوقيت وبداية الأسبوع.',
          sessionTimeout: 'مهلة الجلسة',
          weekStarts: 'بداية الأسبوع',
          timeZone: 'المنطقة الزمنية',
          refresh: 'تحديث',
          saveNote: 'يتم حفظ التغييرات تلقائياً.',
          weekMonday: 'الإثنين',
          weekSunday: 'الأحد',
          minutes: 'دقيقة',
        }
      : {
          title: 'Settings',
          headline: 'Tailor the console for your team.',
          subtitle: 'Adjust language, alerts, and workspace preferences.',
          badge: 'Saved locally',
          saved: 'Last saved',
          profile: 'Profile',
          profileHint: 'Store contact details locally for quick access.',
          displayName: 'Display name',
          email: 'Email address',
          phone: 'Phone number',
          notifications: 'Notifications',
          notificationsHint: 'Control primary alert channels.',
          inApp: 'In-app alerts',
          inAppHint: 'Show operational alerts inside the console.',
          emailAlerts: 'Email alerts',
          emailAlertsHint: 'Send operational summaries via email.',
          smsAlerts: 'SMS alerts',
          smsAlertsHint: 'Enable urgent messages via SMS.',
          preferences: 'Interface preferences',
          preferencesHint: 'Adjust the workspace to your workflow.',
          compact: 'Compact density',
          compactHint: 'Tighten spacing to surface more data.',
          reduceMotion: 'Reduce motion',
          reduceMotionHint: 'Minimize motion for a calmer experience.',
          languageCard: 'Language',
          languageHint: 'Choose the primary console language.',
          currency: 'Currency',
          currencyHint: 'Choose the default billing currency.',
          currencyUsd: 'US Dollar (USD)',
          currencySar: 'Saudi Riyal (SAR)',
          currencyIqd: 'Iraqi Dinar (IQD)',
          currencySyp: 'Syrian Pound (SYP)',
          currencyEgp: 'Egyptian Pound (EGP)',
          system: 'System',
          systemHint: 'Set time zone and week start.',
          sessionTimeout: 'Session timeout',
          weekStarts: 'Week starts on',
          timeZone: 'Time zone',
          refresh: 'Refresh',
          saveNote: 'Changes save automatically.',
          weekMonday: 'Monday',
          weekSunday: 'Sunday',
          minutes: 'minutes',
        };

  const notificationOptions: ToggleOption[] = [
    {
      id: 'inApp',
      label: copy.inApp,
      description: copy.inAppHint,
    },
    {
      id: 'email',
      label: copy.emailAlerts,
      description: copy.emailAlertsHint,
    },
    {
      id: 'sms',
      label: copy.smsAlerts,
      description: copy.smsAlertsHint,
    },
  ];

  const preferenceOptions: ToggleOption[] = [
    {
      id: 'compactMode',
      label: copy.compact,
      description: copy.compactHint,
    },
    {
      id: 'reduceMotion',
      label: copy.reduceMotion,
      description: copy.reduceMotionHint,
    },
  ];

  const currencyOptions = [
    { value: 'USD', label: copy.currencyUsd },
    { value: 'SAR', label: copy.currencySar },
    { value: 'IQD', label: copy.currencyIqd },
    { value: 'SYP', label: copy.currencySyp },
    { value: 'EGP', label: copy.currencyEgp },
  ];

  const timeZoneOptions = useMemo(() => {
    const list = [
      'UTC',
      'Asia/Riyadh',
      'Asia/Dubai',
      'Europe/London',
      'America/New_York',
    ];
    if (resolvedTimeZone && !list.includes(resolvedTimeZone)) {
      list.unshift(resolvedTimeZone);
    }
    return list;
  }, [resolvedTimeZone]);

  useEffect(() => {
    const stored = window.localStorage.getItem('hms-settings');
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Partial<SettingState>;
        setSettings((prev) => ({
          ...prev,
          ...parsed,
          profile: { ...prev.profile, ...parsed.profile },
          notifications: { ...prev.notifications, ...parsed.notifications },
          preferences: { ...prev.preferences, ...parsed.preferences },
          security: {
            ...prev.security,
            ...parsed.security,
            timeZone: parsed.security?.timeZone || resolvedTimeZone,
          },
        }));
      } catch (error) {
        console.error('Failed to parse settings', error);
      }
    } else {
      setSettings((prev) => ({
        ...prev,
        security: {
          ...prev.security,
          timeZone: resolvedTimeZone,
        },
      }));
    }
    setLoaded(true);
  }, [resolvedTimeZone]);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem('hms-settings', JSON.stringify(settings));
    setSavedAt(new Date());
  }, [settings, loaded]);

  const updateProfile = (key: keyof SettingState['profile'], value: string) => {
    setSettings((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [key]: value,
      },
    }));
  };

  const updateNotifications = (
    key: keyof SettingState['notifications'],
    value: boolean
  ) => {
    setSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value,
      },
    }));
  };

  const updatePreferences = (
    key: keyof SettingState['preferences'],
    value: boolean
  ) => {
    setSettings((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [key]: value,
      },
    }));
  };

  const updateSecurity = (
    key: keyof SettingState['security'],
    value: string
  ) => {
    setSettings((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        [key]: value,
      },
    }));
  };

  const formatDateTime = (value: Date | null) => {
    if (!value) return '—';
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(value);
  };

  return (
    <Layout user={user}>
      <div className="space-y-8">
        <section className="surface-card rounded-3xl p-6 sm:p-8 fade-up">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span className="logo-glow flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-500/30">
                <IconSettings className="h-6 w-6" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {copy.title}
                </p>
                <h1 className="font-display text-3xl text-slate-900">
                  {copy.headline}
                </h1>
                <p className="mt-2 text-sm text-slate-500">{copy.subtitle}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-1 text-violet-700">
                <IconSpark className="h-3.5 w-3.5" />
                {copy.badge}
              </span>
              <span>
                {copy.saved}: {formatDateTime(savedAt)}
              </span>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <section className="surface-panel rounded-2xl p-6 fade-up fade-up-delay-1">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                  <IconInfo className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {copy.profile}
                  </h2>
                  <p className="text-sm text-slate-500">{copy.profileHint}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                <label className="space-y-2 text-sm font-medium text-slate-700">
                  <span className="flex items-center gap-2">
                    <IconInfo className="h-4 w-4 text-slate-400" />
                    {copy.displayName}
                  </span>
                  <input
                    type="text"
                    value={settings.profile.displayName}
                    onChange={(event) =>
                      updateProfile('displayName', event.target.value)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                    placeholder="—"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-slate-700">
                  <span className="flex items-center gap-2">
                    <IconMail className="h-4 w-4 text-slate-400" />
                    {copy.email}
                  </span>
                  <input
                    type="email"
                    value={settings.profile.email}
                    onChange={(event) =>
                      updateProfile('email', event.target.value)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                    placeholder="name@example.com"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-slate-700">
                  <span className="flex items-center gap-2">
                    <IconPhone className="h-4 w-4 text-slate-400" />
                    {copy.phone}
                  </span>
                  <input
                    type="tel"
                    value={settings.profile.phone}
                    onChange={(event) =>
                      updateProfile('phone', event.target.value)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                    placeholder="+966"
                  />
                </label>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{copy.saveNote}</span>
                  <button
                    type="button"
                    onClick={() => setSettings(defaultSettings)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-900"
                  >
                    <IconRefresh className="h-3.5 w-3.5" />
                    {copy.refresh}
                  </button>
                </div>
              </div>
            </section>

            <section className="surface-panel rounded-2xl p-6 fade-up fade-up-delay-2">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                  <IconBell className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {copy.notifications}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {copy.notificationsHint}
                  </p>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {notificationOptions.map((option) => (
                  <Toggle
                    key={option.id}
                    label={option.label}
                    description={option.description}
                    checked={settings.notifications[option.id as keyof SettingState['notifications']]}
                    onChange={(value) =>
                      updateNotifications(
                        option.id as keyof SettingState['notifications'],
                        value
                      )
                    }
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="surface-panel rounded-2xl p-6 fade-up fade-up-delay-1">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <IconSettings className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {copy.languageCard}
                  </h2>
                  <p className="text-sm text-slate-500">{copy.languageHint}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`rounded-2xl border px-5 py-3 text-sm font-semibold transition ${
                    language === 'en'
                      ? 'border-indigo-500 bg-indigo-500 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t('english')}
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('ar')}
                  className={`rounded-2xl border px-5 py-3 text-sm font-semibold transition ${
                    language === 'ar'
                      ? 'border-indigo-500 bg-indigo-500 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t('arabic')}
                </button>
              </div>
            </section>

            <section className="surface-panel rounded-2xl p-6 fade-up fade-up-delay-2">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                  <IconCalendar className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {copy.system}
                  </h2>
                  <p className="text-sm text-slate-500">{copy.systemHint}</p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                  <span>{copy.currency}</span>
                  <select
                    value={currency}
                    onChange={(event) =>
                      setCurrency(event.target.value as CurrencyCode)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  >
                    {currencyOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs font-normal text-slate-500">
                    {copy.currencyHint}
                  </span>
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                  <span>{copy.sessionTimeout}</span>
                  <select
                    value={settings.security.sessionTimeout}
                    onChange={(event) =>
                      updateSecurity('sessionTimeout', event.target.value)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  >
                    {['15', '30', '60', '90'].map((value) => (
                      <option key={value} value={value}>
                        {value} {copy.minutes}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                  <span>{copy.weekStarts}</span>
                  <select
                    value={settings.security.weekStartsOn}
                    onChange={(event) =>
                      updateSecurity('weekStartsOn', event.target.value)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  >
                    <option value="monday">{copy.weekMonday}</option>
                    <option value="sunday">{copy.weekSunday}</option>
                  </select>
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                  <span>{copy.timeZone}</span>
                  <select
                    value={settings.security.timeZone}
                    onChange={(event) =>
                      updateSecurity('timeZone', event.target.value)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  >
                    {timeZoneOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            <section className="surface-panel rounded-2xl p-6 fade-up fade-up-delay-3">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                  <IconSpark className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {copy.preferences}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {copy.preferencesHint}
                  </p>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {preferenceOptions.map((option) => (
                  <Toggle
                    key={option.id}
                    label={option.label}
                    description={option.description}
                    checked={settings.preferences[option.id as keyof SettingState['preferences']]}
                    onChange={(value) =>
                      updatePreferences(
                        option.id as keyof SettingState['preferences'],
                        value
                      )
                    }
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
}
