import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import { hashPassword } from '@/lib/auth';
import { hasPermission, UserRole } from '@/lib/roles';

// GET - Fetch single staff member by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const user = await User.findById(id).select('-passwordHash');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user }, { status: 200 });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update staff member
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get user role from headers
    const userRole = request.headers.get('x-user-role') as UserRole;

    // Check permission (only manager can update staff)
    if (!hasPermission(userRole, 'updateStaff')) {
      return NextResponse.json(
        { error: 'You do not have permission to update staff' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, email, role, isActive, password } = body;

    // Find user
    const { id } = await params;
    const user = await User.findById(id);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update fields
    if (name) user.name = name;
    if (email !== undefined) user.email = email;
    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;

    // Update password if provided
    if (password) {
      user.passwordHash = await hashPassword(password);
    }

    await user.save();

    // Return user without password
    const userResponse = user.toJSON();

    return NextResponse.json(
      { success: true, user: userResponse, message: 'Staff member updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete staff member
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get user info from headers
    const userRole = request.headers.get('x-user-role') as UserRole;
    const currentUserId = request.headers.get('x-user-id');

    // Check permission (only manager can delete staff)
    if (!hasPermission(userRole, 'deleteStaff')) {
      return NextResponse.json(
        { error: 'You do not have permission to delete staff' },
        { status: 403 }
      );
    }

    const { id } = await params;
    // Prevent self-deletion
    if (currentUserId === id) {
      return NextResponse.json(
        { error: 'Cannot delete your own account' },
        { status: 400 }
      );
    }

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(
      { success: true, message: 'Staff member deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
