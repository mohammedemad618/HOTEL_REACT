import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Notification from '@/models/Notification';
import { UserRole } from '@/lib/roles';

// GET - Fetch notifications
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const userRole = request.headers.get('x-user-role') as UserRole;
    const isRead = searchParams.get('isRead');
    const type = searchParams.get('type');

    // Build filter
    const filter: any = {};
    
    // Filter by role or get general notifications
    filter.$or = [
      { targetRole: userRole },
      { targetRole: null },
      { targetRole: { $exists: false } },
    ];

    if (isRead !== null && isRead !== undefined) {
      filter.isRead = isRead === 'true';
    }

    if (type) {
      filter.type = type;
    }

    const notifications = await Notification.find(filter)
      .populate('relatedRoom', 'number type')
      .populate('relatedReservation', 'checkInDate checkOutDate')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(50);

    // Count unread notifications
    const unreadCount = await Notification.countDocuments({
      ...filter,
      isRead: false,
    });

    return NextResponse.json(
      { success: true, notifications, unreadCount },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get notifications error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
