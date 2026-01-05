# Hotel Management System

A comprehensive hotel management system built with **Next.js**, **React**, **TypeScript**, **MongoDB**, and **Tailwind CSS**.

## Features

### Core Functionality
- ✅ **Authentication System** - Secure JWT-based authentication with role-based access control
- ✅ **Room Management** - Complete CRUD operations for hotel rooms
- ✅ **Reservation Management** - Create, update, and manage bookings
- ✅ **Guest Management** - Maintain guest profiles and history
- ✅ **Check-in/Check-out** - Streamlined guest check-in and check-out processes
- ✅ **Staff Management** - Manage hotel staff and their roles
- ✅ **Notifications System** - Internal notifications for housekeeping and maintenance
- ✅ **Role-Based Permissions** - Three user roles with different access levels

### User Roles
1. **Manager** - Full system access
2. **Supervisor** - Moderate access, can manage rooms and reservations
3. **Receptionist** - Limited access for front desk operations

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (Access + Refresh Tokens)
- **Security**: bcrypt for password hashing, HTTP-only cookies

## Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone and navigate to the project**
```bash
cd hotel-management-system
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

The `.env.local` file is already created with default settings. Update the following:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/hotel-management

# JWT Secrets (CHANGE THESE IN PRODUCTION!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
```

4. **Start MongoDB**

Make sure MongoDB is running on your machine:
```bash
# For local MongoDB
mongod
```

Or use MongoDB Atlas cloud database (update `MONGODB_URI` accordingly).

5. **Seed default users**

Create initial users for testing:
```bash
node scripts/seed-users.js
```

This will create three users:
- **Manager**: username: `manager`, password: `manager123`
- **Supervisor**: username: `supervisor`, password: `supervisor123`
- **Receptionist**: username: `receptionist`, password: `receptionist123`

6. **Run the development server**
```bash
npm run dev
```

7. **Open the application**
```
http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh access token

### Rooms
- `GET /api/rooms` - Get all rooms (with filters)
- `POST /api/rooms` - Create new room (Manager only)
- `GET /api/rooms/[id]` - Get room by ID
- `PUT /api/rooms/[id]` - Update room
- `DELETE /api/rooms/[id]` - Delete room (Manager only)

### Reservations
- `GET /api/reservations` - Get all reservations (with filters)
- `POST /api/reservations` - Create new reservation
- `GET /api/reservations/[id]` - Get reservation by ID
- `PUT /api/reservations/[id]` - Update reservation
- `DELETE /api/reservations/[id]` - Cancel reservation
- `POST /api/reservations/[id]/checkin` - Check-in guest
- `POST /api/reservations/[id]/checkout` - Check-out guest

### Guests
- `GET /api/guests` - Get all guests (with search)
- `POST /api/guests` - Create new guest
- `GET /api/guests/[id]` - Get guest by ID with reservation history
- `PUT /api/guests/[id]` - Update guest
- `DELETE /api/guests/[id]` - Delete guest (Manager only)

### Staff
- `GET /api/staff` - Get all staff members (Manager only)
- `POST /api/staff` - Create new staff member (Manager only)
- `GET /api/staff/[id]` - Get staff member by ID
- `PUT /api/staff/[id]` - Update staff member (Manager only)
- `DELETE /api/staff/[id]` - Delete staff member (Manager only)

### Notifications
- `GET /api/notifications` - Get notifications for current user
- `PUT /api/notifications/[id]` - Mark notification as read
- `DELETE /api/notifications/[id]` - Delete notification

## Project Structure

```
hotel-management-system/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── auth/         # Authentication endpoints
│   │   │   ├── rooms/        # Room management endpoints
│   │   │   ├── reservations/ # Reservation endpoints
│   │   │   ├── guests/       # Guest management endpoints
│   │   │   ├── staff/        # Staff management endpoints
│   │   │   └── notifications/# Notification endpoints
│   │   └── ...               # Pages (to be built)
│   ├── components/            # Reusable React components
│   ├── lib/                   # Utility libraries
│   │   ├── dbConnect.ts      # MongoDB connection
│   │   ├── auth.ts           # JWT utilities
│   │   └── roles.ts          # Role-based permissions
│   ├── models/                # Mongoose models
│   │   ├── User.ts           # Staff/User model
│   │   ├── Guest.ts          # Guest model
│   │   ├── Room.ts           # Room model
│   │   ├── Reservation.ts    # Reservation model
│   │   └── Notification.ts   # Notification model
│   ├── middleware.ts          # Next.js middleware (authentication)
│   └── utils/                 # Helper functions
├── scripts/
│   └── seed-users.js         # Seed script for default users
├── .env.local                 # Environment variables
└── package.json
```

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **HTTP-only Cookies**: Prevents XSS attacks
- **Password Hashing**: bcrypt with salt rounds of 12
- **Role-Based Access Control (RBAC)**: Different permissions per role
- **Middleware Protection**: All routes protected except login
- **Input Validation**: Server-side validation for all inputs

## Database Models

### User (Staff)
- Name, username, email, password (hashed)
- Role (manager, supervisor, receptionist)
- Active status and last login tracking

### Guest
- Personal information and contact details
- Nationality and ID document
- VIP status
- Notes for special requests

### Room
- Room number, type, and capacity
- Status (vacant, occupied, maintenance)
- Floor, price, and features
- Notes for maintenance

### Reservation
- Guest and room references
- Check-in and check-out dates
- Number of guests and total price
- Status tracking (confirmed, checked_in, checked_out, cancelled)
- Created by staff member tracking

### Notification
- Type (checkout, maintenance, service_request, general)
- Message and target role
- Related room/reservation references
- Read status

## Next Steps

The backend API is complete. To finish the system:

1. ✅ Build UI components (Layout, Navbar, Sidebar, Forms)
2. ✅ Create login page and dashboard
3. ✅ Build room management pages
4. ✅ Build reservation and check-in/check-out pages
5. ✅ Build guest and staff management pages
6. ✅ Add reports and analytics
7. ✅ Testing and bug fixes

## License

This project is for educational purposes.
