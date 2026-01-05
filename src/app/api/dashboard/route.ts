import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Room, { RoomStatus } from '@/models/Room';
import Reservation, { ReservationStatus } from '@/models/Reservation';
import { hasPermission, UserRole } from '@/lib/roles';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const userRole = request.headers.get('x-user-role') as UserRole;
    if (
      !userRole ||
      !hasPermission(userRole, 'viewRooms') ||
      !hasPermission(userRole, 'viewReservations')
    ) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [
      totalRooms,
      occupiedRooms,
      vacantRooms,
      maintenanceRooms,
      totalReservations,
      checkedInToday,
      checkingOutToday,
    ] = await Promise.all([
      Room.countDocuments({}),
      Room.countDocuments({ status: RoomStatus.OCCUPIED }),
      Room.countDocuments({ status: RoomStatus.VACANT }),
      Room.countDocuments({ status: RoomStatus.MAINTENANCE }),
      Reservation.countDocuments({
        status: {
          $in: [ReservationStatus.CONFIRMED, ReservationStatus.CHECKED_IN],
        },
      }),
      Reservation.countDocuments({
        status: {
          $in: [ReservationStatus.CONFIRMED, ReservationStatus.CHECKED_IN],
        },
        checkInDate: { $gte: todayStart, $lte: todayEnd },
      }),
      Reservation.countDocuments({
        status: {
          $in: [ReservationStatus.CONFIRMED, ReservationStatus.CHECKED_IN],
        },
        checkOutDate: { $gte: todayStart, $lte: todayEnd },
      }),
    ]);

    const guestsAggregation = await Reservation.aggregate([
      { $match: { status: ReservationStatus.CHECKED_IN } },
      {
        $group: {
          _id: null,
          totalGuests: { $sum: { $ifNull: ['$numberOfGuests', 0] } },
        },
      },
    ]);

    const totalGuests = guestsAggregation[0]?.totalGuests || 0;

    const stats = {
      totalRooms,
      occupiedRooms,
      vacantRooms,
      maintenanceRooms,
      totalReservations,
      checkedInToday,
      checkingOutToday,
      totalGuests,
    };

    const response = NextResponse.json({ success: true, stats }, { status: 200 });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
