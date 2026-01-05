import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import { hashPassword } from '@/lib/auth';
import { hasPermission, UserRole } from '@/lib/roles';

// GET - Fetch all staff/users
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Get user role from headers
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission
    if (!hasPermission(userRole, 'viewStaff')) {
      return NextResponse.json(
        { error: 'You do not have permission to view staff' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const isActive = searchParams.get('isActive');

    // Build filter
    const filter: any = {};
    if (role) filter.role = role;
    if (isActive !== null && isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    const users = await User.find(filter)
      .select('-passwordHash')
      .sort({ name: 1 });

    return NextResponse.json({ success: true, users }, { status: 200 });
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new staff member
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Get user role from headers
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission (only manager can create staff)
    if (!hasPermission(userRole, 'createStaff')) {
      return NextResponse.json(
        { error: 'You do not have permission to create staff' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, username, email, password, role, isActive } = body;

    // Validate required fields
    if (!name || !username || !password || !role) {
      return NextResponse.json(
        { error: 'Name, username, password, and role are required' },
        { status: 400 }
      );
    }

    // Check if username already exists
    const existingUser = await User.findOne({
      username: username.toLowerCase(),
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await User.create({
      name,
      username: username.toLowerCase(),
      email,
      passwordHash,
      role,
      isActive: isActive !== undefined ? isActive : true,
    });

    // Return user without password
    const userResponse = user.toJSON();

    return NextResponse.json(
      {
        success: true,
        user: userResponse,
        message: 'Staff member created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
