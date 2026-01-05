import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Room, { RoomStatus } from '@/models/Room';
import Reservation, { ReservationStatus } from '@/models/Reservation';
import { hasPermission, UserRole } from '@/lib/roles';

type ReportRange = 'today' | 'week' | 'month' | 'year';

const ACTIVE_STATUSES = [
  ReservationStatus.CONFIRMED,
  ReservationStatus.CHECKED_IN,
  ReservationStatus.CHECKED_OUT,
];

function parseDate(value: string | null) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizeRange(start: Date, end: Date) {
  const rangeStart = new Date(start);
  const rangeEnd = new Date(end);
  rangeStart.setHours(0, 0, 0, 0);
  rangeEnd.setHours(23, 59, 59, 999);
  return { rangeStart, rangeEnd };
}

function resolveRange(
  range: ReportRange,
  startDate: Date | null,
  endDate: Date | null
) {
  if (startDate || endDate) {
    const fallbackEnd = new Date();
    const start = startDate || endDate || fallbackEnd;
    const end = endDate || fallbackEnd;
    return normalizeRange(start, end);
  }

  const now = new Date();
  switch (range) {
    case 'today': {
      return normalizeRange(now, now);
    }
    case 'week': {
      const start = new Date(now);
      start.setDate(start.getDate() - 6);
      return normalizeRange(start, now);
    }
    case 'year': {
      const start = new Date(now.getFullYear(), 0, 1);
      return normalizeRange(start, now);
    }
    case 'month':
    default: {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      return normalizeRange(start, now);
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const userRole = request.headers.get('x-user-role') as UserRole;
    if (
      !userRole ||
      !hasPermission(userRole, 'viewReports') ||
      !hasPermission(userRole, 'viewRooms') ||
      !hasPermission(userRole, 'viewReservations')
    ) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const range = (searchParams.get('range') as ReportRange) || 'month';
    const customStart = parseDate(searchParams.get('startDate'));
    const customEnd = parseDate(searchParams.get('endDate'));
    const { rangeStart, rangeEnd } = resolveRange(range, customStart, customEnd);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [
      roomTotals,
      reservationSummary,
      arrivalsToday,
      departuresToday,
      guestsAggregation,
    ] = await Promise.all([
      Room.aggregate([
        {
          $group: {
            _id: null,
            totalRooms: { $sum: 1 },
            occupiedRooms: {
              $sum: {
                $cond: [{ $eq: ['$status', RoomStatus.OCCUPIED] }, 1, 0],
              },
            },
            vacantRooms: {
              $sum: { $cond: [{ $eq: ['$status', RoomStatus.VACANT] }, 1, 0] },
            },
            maintenanceRooms: {
              $sum: {
                $cond: [{ $eq: ['$status', RoomStatus.MAINTENANCE] }, 1, 0],
              },
            },
          },
        },
      ]),
      Reservation.aggregate([
        {
          $match: {
            status: { $in: ACTIVE_STATUSES },
            checkInDate: { $gte: rangeStart, $lte: rangeEnd },
          },
        },
        {
          $group: {
            _id: null,
            totalReservations: { $sum: 1 },
            totalRevenue: { $sum: { $ifNull: ['$totalPrice', 0] } },
            averageStay: {
              $avg: {
                $divide: [
                  { $subtract: ['$checkOutDate', '$checkInDate'] },
                  1000 * 60 * 60 * 24,
                ],
              },
            },
          },
        },
      ]),
      Reservation.countDocuments({
        status: {
          $in: [ReservationStatus.CONFIRMED, ReservationStatus.CHECKED_IN],
        },
        checkInDate: { $gte: todayStart, $lte: todayEnd },
      }),
      Reservation.countDocuments({
        status: {
          $in: [ReservationStatus.CHECKED_IN, ReservationStatus.CHECKED_OUT],
        },
        checkOutDate: { $gte: todayStart, $lte: todayEnd },
      }),
      Reservation.aggregate([
        { $match: { status: ReservationStatus.CHECKED_IN } },
        {
          $group: {
            _id: null,
            totalGuests: { $sum: { $ifNull: ['$numberOfGuests', 0] } },
          },
        },
      ]),
    ]);

    const roomStats = roomTotals[0] || {
      totalRooms: 0,
      occupiedRooms: 0,
      vacantRooms: 0,
      maintenanceRooms: 0,
    };

    const summary = reservationSummary[0] || {
      totalReservations: 0,
      totalRevenue: 0,
      averageStay: 0,
    };

    const totalGuests = guestsAggregation[0]?.totalGuests || 0;

    const stats = {
      totalRooms: roomStats.totalRooms,
      occupiedRooms: roomStats.occupiedRooms,
      vacantRooms: roomStats.vacantRooms,
      maintenanceRooms: roomStats.maintenanceRooms,
      totalReservations: summary.totalReservations,
      totalRevenue: summary.totalRevenue,
      averageStay: summary.averageStay,
      checkedInToday: arrivalsToday,
      checkingOutToday: departuresToday,
      totalGuests,
    };

    const response = NextResponse.json(
      {
        success: true,
        range: {
          preset: range,
          start: rangeStart.toISOString(),
          end: rangeEnd.toISOString(),
          generatedAt: new Date().toISOString(),
        },
        stats,
      },
      { status: 200 }
    );
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    console.error('Reports error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
