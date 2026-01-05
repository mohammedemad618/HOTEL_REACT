import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Room, { RoomStatus } from '@/models/Room';
import { hasPermission, UserRole } from '@/lib/roles';

// GET - Fetch all rooms with optional filters
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const floor = searchParams.get('floor');

    // Build filter
    const filter: any = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (floor) filter.floor = parseInt(floor);

    const rooms = await Room.find(filter).sort({ number: 1 });

    return NextResponse.json({ success: true, rooms }, { status: 200 });
  } catch (error) {
    console.error('Get rooms error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new room
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Get user role from headers (set by middleware)
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission
    if (!hasPermission(userRole, 'createRoom')) {
      return NextResponse.json(
        { error: 'You do not have permission to create rooms' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { number, type, capacity, floor, pricePerNight, features, amenities, notes, status } =
      body;

    // Support both 'features' and 'amenities' field names
    const roomFeatures = features || amenities;

    // Validate required fields
    if (!number || !type || !capacity) {
      return NextResponse.json(
        { error: 'Number, type, and capacity are required' },
        { status: 400 }
      );
    }

    // Check if room number already exists
    const existingRoom = await Room.findOne({ number });
    if (existingRoom) {
      return NextResponse.json(
        { error: 'Room number already exists' },
        { status: 400 }
      );
    }

    // Create room
    const room = await Room.create({
      number,
      type,
      capacity,
      floor,
      pricePerNight,
      features: roomFeatures,
      notes,
      status: status || RoomStatus.VACANT,
    });

    return NextResponse.json(
      { success: true, room, message: 'Room created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create room error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
