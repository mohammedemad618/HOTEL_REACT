import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Guest from '@/models/Guest';
import Reservation from '@/models/Reservation';
import { hasPermission, UserRole } from '@/lib/roles';

// GET - Fetch single guest by ID with reservation history
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;
    const guest = await Guest.findById(id);

    if (!guest) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    // Get reservation history
    const reservations = await Reservation.find({ guestId: id })
      .populate('roomId', 'number type')
      .sort({ checkInDate: -1 })
      .limit(20);

    return NextResponse.json(
      { success: true, guest, reservations },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get guest error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update guest
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get user role from headers
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission
    if (!hasPermission(userRole, 'updateGuest')) {
      return NextResponse.json(
        { error: 'You do not have permission to update guests' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, contactInfo, nationality, idDocument, vipStatus, notes } =
      body;

    // Find guest
    const { id } = await params;
    const guest = await Guest.findById(id);

    if (!guest) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    // Update fields
    if (name) guest.name = name;
    if (contactInfo) guest.contactInfo = contactInfo;
    if (nationality !== undefined) guest.nationality = nationality;
    if (idDocument) guest.idDocument = idDocument;
    if (vipStatus) guest.vipStatus = vipStatus;
    if (notes !== undefined) guest.notes = notes;

    await guest.save();

    return NextResponse.json(
      { success: true, guest, message: 'Guest updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update guest error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete guest
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get user role from headers
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission (only manager can delete)
    if (!hasPermission(userRole, 'deleteGuest')) {
      return NextResponse.json(
        { error: 'You do not have permission to delete guests' },
        { status: 403 }
      );
    }

    const { id } = await params;
    // Check if guest has active reservations
    const activeReservations = await Reservation.findOne({
      guestId: id,
      status: { $in: ['confirmed', 'checked_in'] },
    });

    if (activeReservations) {
      return NextResponse.json(
        { error: 'Cannot delete guest with active reservations' },
        { status: 400 }
      );
    }

    const guest = await Guest.findByIdAndDelete(id);

    if (!guest) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    return NextResponse.json(
      { success: true, message: 'Guest deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete guest error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
