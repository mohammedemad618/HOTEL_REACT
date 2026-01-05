// User Roles
export enum UserRole {
  MANAGER = 'manager',
  SUPERVISOR = 'supervisor',
  RECEPTIONIST = 'receptionist',
}

// Permissions for each role
export const RolePermissions = {
  [UserRole.MANAGER]: {
    // Rooms
    viewRooms: true,
    createRoom: true,
    updateRoom: true,
    deleteRoom: true,
    // Reservations
    viewReservations: true,
    createReservation: true,
    updateReservation: true,
    deleteReservation: true,
    cancelReservation: true,
    // Guests
    viewGuests: true,
    createGuest: true,
    updateGuest: true,
    deleteGuest: true,
    // Staff
    viewStaff: true,
    createStaff: true,
    updateStaff: true,
    deleteStaff: true,
    // Reports
    viewReports: true,
    viewFinancialReports: true,
    // Notifications
    viewNotifications: true,
    manageNotifications: true,
    // Check-in/Check-out
    checkIn: true,
    checkOut: true,
  },
  [UserRole.SUPERVISOR]: {
    // Rooms
    viewRooms: true,
    createRoom: false,
    updateRoom: true, // Can change status
    deleteRoom: false,
    // Reservations
    viewReservations: true,
    createReservation: true,
    updateReservation: true,
    deleteReservation: false,
    cancelReservation: true,
    // Guests
    viewGuests: true,
    createGuest: true,
    updateGuest: true,
    deleteGuest: false,
    // Staff
    viewStaff: false,
    createStaff: false,
    updateStaff: false,
    deleteStaff: false,
    // Reports
    viewReports: true,
    viewFinancialReports: false,
    // Notifications
    viewNotifications: true,
    manageNotifications: true,
    // Check-in/Check-out
    checkIn: true,
    checkOut: true,
  },
  [UserRole.RECEPTIONIST]: {
    // Rooms
    viewRooms: true,
    createRoom: false,
    updateRoom: false,
    deleteRoom: false,
    // Reservations
    viewReservations: true,
    createReservation: true,
    updateReservation: true,
    deleteReservation: false,
    cancelReservation: false,
    // Guests
    viewGuests: true,
    createGuest: true,
    updateGuest: true,
    deleteGuest: false,
    // Staff
    viewStaff: false,
    createStaff: false,
    updateStaff: false,
    deleteStaff: false,
    // Reports
    viewReports: true, // Limited reports
    viewFinancialReports: false,
    // Notifications
    viewNotifications: true,
    manageNotifications: false,
    // Check-in/Check-out
    checkIn: true,
    checkOut: true,
  },
};

/**
 * Check if user has permission
 */
export function hasPermission(
  role: UserRole,
  permission: keyof (typeof RolePermissions)[UserRole]
): boolean {
  return RolePermissions[role]?.[permission] || false;
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: UserRole) {
  return RolePermissions[role] || {};
}
