import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Room from '@/models/Room';
import { hasPermission, UserRole } from '@/lib/roles';
import Notification, { NotificationType } from '@/models/Notification';
import { Types } from 'mongoose';

// GET - Fetch single room by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;
    const room = await Room.findById(id);

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, room }, { status: 200 });
  } catch (error) {
    console.error('Get room error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update room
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
    if (!hasPermission(userRole, 'updateRoom')) {
      return NextResponse.json(
        { error: 'You do not have permission to update rooms' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { number, type, capacity, floor, pricePerNight, features, amenities, notes, status } =
      body;

    // Support both 'features' and 'amenities' field names
    const roomFeatures = features || amenities;

    // Find room
    const { id } = await params;
    const room = await Room.findById(id);

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    // Check if new number already exists (if changing number)
    if (number && number !== room.number) {
      const existingRoom = await Room.findOne({ number });
      if (existingRoom) {
        return NextResponse.json(
          { error: 'Room number already exists' },
          { status: 400 }
        );
      }
      room.number = number;
    }

    // Update fields
    if (type) room.type = type;
    if (capacity) room.capacity = capacity;
    if (floor !== undefined) room.floor = floor;
    if (pricePerNight !== undefined) room.pricePerNight = pricePerNight;
    if (roomFeatures) room.features = roomFeatures;
    if (notes !== undefined) room.notes = notes;

    // Handle status change
    if (status && status !== room.status) {
      const oldStatus = room.status;
      room.status = status;

      // Create notification if status changed to maintenance
      if (status === 'maintenance') {
        await Notification.create({
          type: NotificationType.MAINTENANCE,
          message: `Room ${room.number} has been set to maintenance status`,
          relatedRoom: room._id,
          targetRole: 'housekeeping',
          createdBy: userId ? new Types.ObjectId(userId) : undefined,
        });
      }
      // Create notification when maintenance is completed
      else if (oldStatus === 'maintenance' && status === 'vacant') {
        await Notification.create({
          type: NotificationType.GENERAL,
          message: `Room ${room.number} maintenance completed - now available`,
          relatedRoom: room._id,
          targetRole: 'receptionist',
          createdBy: userId ? new Types.ObjectId(userId) : undefined,
        });
      }
    }

    await room.save();

    return NextResponse.json(
      { success: true, room, message: 'Room updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update room error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete room
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get user role from headers
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission
    if (!hasPermission(userRole, 'deleteRoom')) {
      return NextResponse.json(
        { error: 'You do not have permission to delete rooms' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const room = await Room.findByIdAndDelete(id);

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    return NextResponse.json(
      { success: true, message: 'Room deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete room error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
