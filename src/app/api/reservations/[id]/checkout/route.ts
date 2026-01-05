import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Reservation, { ReservationStatus } from '@/models/Reservation';
import Room, { RoomStatus } from '@/models/Room';
import Notification, { NotificationType } from '@/models/Notification';
import { hasPermission, UserRole } from '@/lib/roles';
import { Types } from 'mongoose';

// POST - Check-out
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get user info from headers
    const userRole = request.headers.get('x-user-role') as UserRole;
    const userId = request.headers.get('x-user-id');

    // Check permission
    if (!hasPermission(userRole, 'checkOut')) {
      return NextResponse.json(
        { error: 'You do not have permission to perform check-out' },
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
    if (reservation.status !== ReservationStatus.CHECKED_IN) {
      return NextResponse.json(
        {
          error: `Cannot check-out. Reservation status is ${reservation.status}`,
        },
        { status: 400 }
      );
    }

    // Update reservation status
    reservation.status = ReservationStatus.CHECKED_OUT;
    await reservation.save();

    // Update room status to vacant
    const room = await Room.findById(reservation.roomId);
    if (room) {
      room.status = RoomStatus.VACANT;
      await room.save();

      // Create notification for housekeeping
      await Notification.create({
        type: NotificationType.CHECKOUT,
        message: `Guest checked out from Room ${room.number} - cleaning required`,
        relatedRoom: room._id,
        relatedReservation: reservation._id,
        targetRole: 'housekeeping',
        createdBy: userId ? new Types.ObjectId(userId) : undefined,
      });
    }

    return NextResponse.json(
      {
        success: true,
        reservation,
        message: 'Check-out completed successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Check-out error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
