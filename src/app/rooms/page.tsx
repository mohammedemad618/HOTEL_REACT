'use client';

import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import Link from 'next/link';
import { IconPlus, IconRoom, IconWrench } from '@/components/Icons';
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
}

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [user] = useState<{ name: string; role: 'manager' | 'supervisor' | 'receptionist' }>({ name: 'Manager', role: 'manager' });
  const { currency } = useCurrency();
  const { language } = useLanguage();
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';

  const copy =
    language === 'ar'
      ? {
          title: 'الغرف',
          subtitle: 'إدارة المخزون والأسعار وحالة الغرف في الفندق.',
          inventory: 'مخزون الغرف',
          addRoom: 'إضافة غرفة',
          allRooms: 'كل الغرف',
          totalRooms: 'إجمالي الغرف',
          vacant: 'متاحة',
          occupied: 'مشغولة',
          maintenance: 'صيانة',
          room: 'غرفة',
          floor: 'الطابق',
          guests: 'ضيوف',
          night: 'ليلة',
          noRooms: 'لا توجد غرف',
          noRoomsSubtitle: 'لم يتم إضافة غرف بعد.',
          noRoomsStatus: 'لا توجد غرف بالحالة المطلوبة.',
          addFirstRoom: 'أضف أول غرفة',
          loading: 'جاري تحميل الغرف...',
        }
      : {
          title: 'Rooms',
          subtitle:
            'Monitor availability, pricing, and room status across the property.',
          inventory: 'Room inventory',
          addRoom: 'Add room',
          allRooms: 'All rooms',
          totalRooms: 'Total rooms',
          vacant: 'Vacant',
          occupied: 'Occupied',
          maintenance: 'Maintenance',
          room: 'Room',
          floor: 'Floor',
          guests: 'guests',
          night: 'night',
          noRooms: 'No rooms found',
          noRoomsSubtitle: 'No rooms have been added yet.',
          noRoomsStatus: 'No rooms with this status.',
          addFirstRoom: 'Add your first room',
          loading: 'Loading rooms...',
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
      return language === 'ar' ? '§ëSñ ë.¦ë^ë?ñ' : 'N/A';
    }
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  };

  useEffect(() => {
    fetchRooms();
  }, [filter]);

  const fetchRooms = async () => {
    try {
      const url =
        filter === 'all' ? '/api/rooms' : `/api/rooms?status=${filter}`;

      const response = await fetch(url, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setRooms(data.rooms);
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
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

  return (
    <Layout user={user}>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              {copy.title}
            </p>
            <h1 className="font-display text-3xl text-slate-900">
              {copy.inventory}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{copy.subtitle}</p>
          </div>
          {user.role === 'manager' && (
            <Link
              href="/rooms/new"
              className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700"
            >
              <IconPlus className="h-4 w-4" />
              {copy.addRoom}
            </Link>
          )}
        </div>

        <div className="surface-panel rounded-2xl p-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: copy.allRooms },
              { id: 'vacant', label: copy.vacant },
              { id: 'occupied', label: copy.occupied },
              { id: 'maintenance', label: copy.maintenance },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === item.id
                    ? 'bg-indigo-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
          {[
            {
              label: copy.totalRooms,
              value: rooms.length,
              tone: 'text-slate-900',
            },
            {
              label: copy.vacant,
              value: rooms.filter((r) => r.status === 'vacant').length,
              tone: 'text-emerald-600',
            },
            {
              label: copy.occupied,
              value: rooms.filter((r) => r.status === 'occupied').length,
              tone: 'text-sky-600',
            },
            {
              label: copy.maintenance,
              value: rooms.filter((r) => r.status === 'maintenance').length,
              tone: 'text-amber-600',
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

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {rooms.map((room) => (
            <Link
              key={room._id}
              href={`/rooms/${room._id}`}
              className="surface-panel group rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    {copy.room} {room.number}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-slate-900 capitalize">
                    {roomTypeLabel(room.type)}
                  </h3>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 group-hover:bg-violet-50 group-hover:text-violet-600">
                  {room.status === 'maintenance' ? (
                    <IconWrench className="h-5 w-5" />
                  ) : (
                    <IconRoom className="h-5 w-5" />
                  )}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-full border px-3 py-1 font-semibold ${getStatusStyle(
                    room.status
                  )}`}
                >
                  {statusLabel(room.status)}
                </span>
                {room.floor !== undefined && (
                  <span className="rounded-full border border-slate-200 px-3 py-1 text-slate-500">
                    {copy.floor} {room.floor}
                  </span>
                )}
                <span className="rounded-full border border-slate-200 px-3 py-1 text-slate-500">
                  {room.capacity} {copy.guests}
                </span>
              </div>

              {room.pricePerNight && (
                <p className="mt-4 text-sm font-semibold text-violet-700">
                  {formatCurrency(room.pricePerNight)} / {copy.night}
                </p>
              )}

              {room.features && room.features.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {room.features.slice(0, 3).map((feature, idx) => (
                    <span
                      key={idx}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500"
                    >
                      {feature}
                    </span>
                  ))}
                  {room.features.length > 3 && (
                    <span className="text-xs text-slate-400">
                      +{room.features.length - 3}
                    </span>
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>

        {rooms.length === 0 && (
          <div className="surface-panel rounded-3xl p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-50 text-violet-600">
              <IconRoom className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-semibold text-slate-900">
              {copy.noRooms}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {filter === 'all'
                ? copy.noRoomsSubtitle
                : copy.noRoomsStatus}
            </p>
            {user.role === 'manager' && filter === 'all' && (
              <Link
                href="/rooms/new"
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-700"
              >
                <IconPlus className="h-4 w-4" />
                {copy.addFirstRoom}
              </Link>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
