import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Reservation, { ReservationStatus } from '@/models/Reservation';
import Room, { RoomStatus } from '@/models/Room';
import Notification, { NotificationType } from '@/models/Notification';
import { hasPermission, UserRole } from '@/lib/roles';
import { Types } from 'mongoose';

// GET - Fetch single reservation by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;
    const reservation = await Reservation.findById(id)
      .populate('guestId', 'name contactInfo nationality vipStatus')
      .populate('roomId', 'number type status features')
      .populate('createdBy', 'name username');

    if (!reservation) {
      return NextResponse.json(
        { error: 'Reservation not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, reservation }, { status: 200 });
  } catch (error) {
    console.error('Get reservation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update reservation
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get user info from headers
    const userRole = request.headers.get('x-user-role') as UserRole;
    const userId = request.headers.get('x-user-id');

    // Check permission
    if (!hasPermission(userRole, 'updateReservation')) {
      return NextResponse.json(
        { error: 'You do not have permission to update reservations' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      checkInDate,
      checkOutDate,
      numberOfGuests,
      totalPrice,
      notes,
      status,
    } = body;

    // Find reservation
    const { id } = await params;
    const reservation = await Reservation.findById(id).populate('roomId');

    if (!reservation) {
      return NextResponse.json(
        { error: 'Reservation not found' },
        { status: 404 }
      );
    }

    // Update fields
    if (checkInDate) reservation.checkInDate = new Date(checkInDate);
    if (checkOutDate) reservation.checkOutDate = new Date(checkOutDate);
    if (numberOfGuests) reservation.numberOfGuests = numberOfGuests;
    if (totalPrice !== undefined) reservation.totalPrice = totalPrice;
    if (notes !== undefined) reservation.notes = notes;
    if (status) reservation.status = status;

    await reservation.save();

    // Populate and return
    const updatedReservation = await Reservation.findById(reservation._id)
      .populate('guestId', 'name contactInfo')
      .populate('roomId', 'number type')
      .populate('createdBy', 'name username');

    return NextResponse.json(
      {
        success: true,
        reservation: updatedReservation,
        message: 'Reservation updated successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update reservation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Cancel/Delete reservation
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get user role from headers
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission
    if (!hasPermission(userRole, 'cancelReservation')) {
      return NextResponse.json(
        { error: 'You do not have permission to cancel reservations' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const reservation = await Reservation.findById(id);

    if (!reservation) {
      return NextResponse.json(
        { error: 'Reservation not found' },
        { status: 404 }
      );
    }

    // Update reservation status to cancelled instead of deleting
    reservation.status = ReservationStatus.CANCELLED;
    await reservation.save();

    // Free up the room if it was occupied
    const room = await Room.findById(reservation.roomId);
    if (room && room.status === RoomStatus.OCCUPIED) {
      room.status = RoomStatus.VACANT;
      await room.save();
    }

    return NextResponse.json(
      { success: true, message: 'Reservation cancelled successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete reservation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
