import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Reservation, { ReservationStatus } from '@/models/Reservation';
import Room, { RoomStatus } from '@/models/Room';
import { hasPermission, UserRole } from '@/lib/roles';
import { Types } from 'mongoose';

// GET - Fetch all reservations with optional filters
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const roomId = searchParams.get('roomId');
    const guestId = searchParams.get('guestId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Build filter
    const filter: any = {};
    if (status) filter.status = status;
    if (roomId) filter.roomId = roomId;
    if (guestId) filter.guestId = guestId;
    
    // Date range filter
    if (startDate || endDate) {
      filter.$or = [];
      if (startDate) {
        filter.$or.push({ checkInDate: { $gte: new Date(startDate) } });
      }
      if (endDate) {
        filter.$or.push({ checkOutDate: { $lte: new Date(endDate) } });
      }
    }

    const reservations = await Reservation.find(filter)
      .populate('guestId', 'name contactInfo vipStatus')
      .populate('roomId', 'number type status pricePerNight')
      .populate('createdBy', 'name username')
      .sort({ checkInDate: -1 });

    return NextResponse.json({ success: true, reservations }, { status: 200 });
  } catch (error) {
    console.error('Get reservations error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new reservation
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Get user info from headers
    const userRole = request.headers.get('x-user-role') as UserRole;
    const userId = request.headers.get('x-user-id');

    // Check permission
    if (!hasPermission(userRole, 'createReservation')) {
      return NextResponse.json(
        { error: 'You do not have permission to create reservations' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      guestId,
      roomId,
      checkInDate,
      checkOutDate,
      numberOfGuests,
      totalPrice,
      notes,
    } = body;

    // Validate required fields
    if (!guestId || !roomId || !checkInDate || !checkOutDate || !numberOfGuests) {
      return NextResponse.json(
        { error: 'Guest, room, dates, and number of guests are required' },
        { status: 400 }
      );
    }

    // Validate dates
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (checkOut <= checkIn) {
      return NextResponse.json(
        { error: 'Check-out date must be after check-in date' },
        { status: 400 }
      );
    }

    // Check room exists and is available
    const room = await Room.findById(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    if (room.status === RoomStatus.MAINTENANCE) {
      return NextResponse.json(
        { error: 'Room is under maintenance and not available' },
        { status: 400 }
      );
    }

    // Check for conflicting reservations
    const conflictingReservation = await Reservation.findOne({
      roomId,
      status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.CHECKED_IN] },
      $or: [
        {
          checkInDate: { $lte: checkOut },
          checkOutDate: { $gte: checkIn },
        },
      ],
    });

    if (conflictingReservation) {
      return NextResponse.json(
        { error: 'Room is not available for the selected dates' },
        { status: 400 }
      );
    }

    // Create reservation
    const reservation = await Reservation.create({
      guestId: new Types.ObjectId(guestId),
      roomId: new Types.ObjectId(roomId),
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      totalPrice,
      notes,
      status: ReservationStatus.CONFIRMED,
      createdBy: userId ? new Types.ObjectId(userId) : undefined,
    });

    // Update room status to occupied
    room.status = RoomStatus.OCCUPIED;
    await room.save();

    // Populate and return
    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('guestId', 'name contactInfo')
      .populate('roomId', 'number type')
      .populate('createdBy', 'name username');

    return NextResponse.json(
      {
        success: true,
        reservation: populatedReservation,
        message: 'Reservation created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create reservation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
