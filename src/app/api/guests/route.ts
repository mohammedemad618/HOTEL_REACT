import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Guest from '@/models/Guest';
import { hasPermission, UserRole } from '@/lib/roles';

// GET - Fetch all guests with optional search
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const vipStatus = searchParams.get('vipStatus');

    // Build filter
    const filter: any = {};
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { 'contactInfo.phone': { $regex: search, $options: 'i' } },
        { 'contactInfo.email': { $regex: search, $options: 'i' } },
      ];
    }
    
    if (vipStatus) {
      filter.vipStatus = vipStatus;
    }

    const guests = await Guest.find(filter).sort({ name: 1 });

    return NextResponse.json({ success: true, guests }, { status: 200 });
  } catch (error) {
    console.error('Get guests error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new guest
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Get user role from headers
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission
    if (!hasPermission(userRole, 'createGuest')) {
      return NextResponse.json(
        { error: 'You do not have permission to create guests' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, contactInfo, nationality, idDocument, vipStatus, notes } =
      body;

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { error: 'Guest name is required' },
        { status: 400 }
      );
    }

    // Create guest
    const guest = await Guest.create({
      name,
      contactInfo,
      nationality,
      idDocument,
      vipStatus: vipStatus || 'regular',
      notes,
    });

    return NextResponse.json(
      { success: true, guest, message: 'Guest created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create guest error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
