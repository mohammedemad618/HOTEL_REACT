import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Reservation, { ReservationStatus } from '@/models/Reservation';
import Room, { RoomStatus } from '@/models/Room';
import { hasPermission, UserRole } from '@/lib/roles';

// POST - Check-in
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get user role from headers
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission
    if (!hasPermission(userRole, 'checkIn')) {
      return NextResponse.json(
        { error: 'You do not have permission to perform check-in' },
        { status: 403 }
      );
    }

    // Find reservation
    const { id } = await params;
    const reservation = await Reservation.findById(id)
      .populate('guestId', 'name contactInfo')
      .populate('roomId', 'number type');

    if (!reservation) {
      return NextResponse.json(
        { error: 'Reservation not found' },
        { status: 404 }
      );
    }

    // Validate reservation status
    if (reservation.status !== ReservationStatus.CONFIRMED) {
      return NextResponse.json(
        {
          error: `Cannot check-in. Reservation status is ${reservation.status}`,
        },
        { status: 400 }
      );
    }

    // Check if check-in date is valid (not too early)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkInDate = new Date(reservation.checkInDate);
    checkInDate.setHours(0, 0, 0, 0);

    if (checkInDate > today) {
      return NextResponse.json(
        { error: 'Check-in date has not arrived yet' },
        { status: 400 }
      );
    }

    // Update reservation status
    reservation.status = ReservationStatus.CHECKED_IN;
    await reservation.save();

    // Update room status
    const room = await Room.findById(reservation.roomId);
    if (room) {
      room.status = RoomStatus.OCCUPIED;
      await room.save();
    }

    return NextResponse.json(
      {
        success: true,
        reservation,
        message: 'Check-in completed successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Check-in error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
