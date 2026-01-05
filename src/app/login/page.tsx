'use client';

import { useState } from 'react';
import { IconSpark } from '@/components/Icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const heroGradient = isDark
    ? 'from-violet-900 via-slate-900 to-slate-950'
    : 'from-violet-200 via-indigo-100 to-slate-50';
  const heroBadge = isDark
    ? 'border-white/20 bg-white/5 text-white/70'
    : 'border-slate-200 bg-white/70 text-slate-600';
  const heroTitle = isDark ? 'text-white' : 'text-slate-900';
  const heroBody = isDark ? 'text-white/70' : 'text-slate-600';
  const heroTag = isDark ? 'text-white/60' : 'text-slate-500';
  const heroSubtle = isDark ? 'text-white/40' : 'text-slate-400';
  const logoChip = isDark ? 'bg-white/10 text-white' : 'bg-white text-slate-900';
  const orbA = isDark ? 'bg-violet-500/30' : 'bg-violet-300/40';
  const orbB = isDark ? 'bg-violet-400/25' : 'bg-indigo-200/60';

  const copy =
    language === 'ar'
      ? {
          consoleLabel: 'لوحة العمليات',
          heroTitle: 'ننسّق كل إقامة بهدوء ووضوح.',
          heroBody:
            'تابع الإشغال، نسّق الفريق، وامنح الضيوف تجربة سلسة. مصمم لفرق تتحرك بسرعة دون فقدان التفاصيل.',
          secureAccess:
            'وصول آمن للمديرين والمشرفين وطاقم الاستقبال.',
          welcome: 'مرحبًا بعودتك',
          subtitle: 'سجل الدخول لإدارة الغرف والحجوزات وخدمة الضيوف.',
          username: 'اسم المستخدم',
          password: 'كلمة المرور',
          usernamePlaceholder: 'أدخل اسم المستخدم',
          passwordPlaceholder: 'أدخل كلمة المرور',
          signIn: 'تسجيل الدخول',
          signingIn: 'جاري تسجيل الدخول...',
          rights: 'جميع الحقوق محفوظة.',
        }
      : {
          consoleLabel: 'Operations Console',
          heroTitle: 'Orchestrate every stay with calm clarity.',
          heroBody:
            'Monitor occupancy, coordinate staff, and keep every guest experience seamless. Built for teams that move fast without losing the details.',
          secureAccess:
            'Secure access for managers, supervisors, and front desk teams.',
          welcome: 'Welcome back',
          subtitle: 'Sign in to manage rooms, reservations, and guest service.',
          username: 'Username',
          password: 'Password',
          usernamePlaceholder: 'Enter your username',
          passwordPlaceholder: 'Enter your password',
          signIn: 'Sign in',
          signingIn: 'Signing in...',
          rights: 'All rights reserved.',
        };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (data.success) {
        window.location.href = '/dashboard';
      } else {
        throw new Error('Login failed');
      }
    } catch (err: any) {
      setError(
        err.message ||
          (language === 'ar'
            ? 'حدث خطأ أثناء تسجيل الدخول'
            : 'An error occurred during login')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]">
        <section
          className={`relative hidden overflow-hidden bg-gradient-to-br ${heroGradient} lg:flex`}
        >
          <div
            className={`absolute -left-24 top-12 h-72 w-72 rounded-full ${orbA} blur-3xl`}
          ></div>
          <div
            className={`absolute bottom-0 right-0 h-80 w-80 rounded-full ${orbB} blur-3xl`}
          ></div>
          <div
            className={`relative z-10 flex h-full flex-col justify-between p-12 ${
              isDark ? 'text-white' : 'text-slate-800'
            }`}
          >
            <div className="flex items-center gap-4">
              <span
                className={`logo-glow logo-float flex h-14 w-14 items-center justify-center rounded-2xl ${logoChip}`}
              >
                <img
                  src="/LOGO.png"
                  alt="NIURA"
                  className="h-10 w-auto drop-shadow-md"
                  loading="eager"
                  decoding="async"
                />
              </span>
              <div>
                <p className={`text-xs uppercase tracking-[0.25em] ${heroTag}`}>
                  {t('appSuite')}
                </p>
                <h1 className="font-display text-2xl font-semibold">NIURA</h1>
              </div>
            </div>

            <div className="max-w-xl space-y-6">
              <p
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1 text-xs uppercase tracking-[0.2em] ${heroBadge}`}
              >
                <IconSpark className="h-4 w-4" />
                {copy.consoleLabel}
              </p>
              <h2 className={`font-display text-4xl leading-tight ${heroTitle}`}>
                {copy.heroTitle}
              </h2>
              <p className={`text-base ${heroBody}`}>{copy.heroBody}</p>

            </div>

            <p className={`text-xs ${heroSubtle}`}>{copy.secureAccess}</p>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-12">
          <div className="surface-card w-full max-w-md rounded-3xl px-8 py-10">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3 lg:hidden">
                <span className="logo-pulse flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-white shadow-lg shadow-violet-600/20">
                  <img
                    src="/LOGO.png"
                    alt="NIURA"
                    className="h-8 w-auto drop-shadow-sm"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                    {t('appSuite')}
                  </p>
                  <h1 className="font-display text-lg font-semibold text-slate-900">
                    NIURA
                  </h1>
                </div>
              </div>
              <div className="flex items-center rounded-2xl border border-slate-200 bg-white/80 p-1 text-xs font-semibold text-slate-500">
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
            </div>

            <div className="mb-8 space-y-2">
              <h2 className="font-display text-3xl text-slate-900">
                {copy.welcome}
              </h2>
              <p className="text-sm text-slate-500">{copy.subtitle}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label
                  htmlFor="username"
                  className="text-sm font-medium text-slate-700"
                >
                  {copy.username}
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  placeholder={copy.usernamePlaceholder}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-700"
                >
                  {copy.password}
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  placeholder={copy.passwordPlaceholder}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? copy.signingIn : copy.signIn}
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-slate-400">
              2025 NIURA. {copy.rights}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
