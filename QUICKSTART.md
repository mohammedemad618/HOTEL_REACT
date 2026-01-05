# 🚀 Quick Start Guide

## Prerequisites
- Node.js 18+
- MongoDB (local or cloud)
- npm

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Start MongoDB
```bash
# Make sure MongoDB is running
mongod
```

Or use MongoDB Atlas (update MONGODB_URI in .env.local)

### 3. Create Default Users
```bash
npm run seed
```

This creates three test users:
- **Manager**: `manager` / `manager123`
- **Supervisor**: `supervisor` / `supervisor123`
- **Receptionist**: `receptionist` / `receptionist123`

### 4. Run Development Server
```bash
npm run dev
```

### 5. Open Application
```
http://localhost:3000
```

You'll be redirected to the login page automatically.

## 🎯 Current Status

### ✅ Completed (Backend + Frontend)
- Authentication system (Login/Logout)
- User roles and permissions (RBAC)
- Complete API for Rooms, Reservations, Guests, Staff
- Check-in/Check-out functionality
- Notifications system
- Login page with beautiful UI
- Dashboard with statistics
- Layout with sidebar navigation

### 📋 Next Steps (Optional)
- Build Rooms management pages
- Build Reservations pages
- Build Guests and Staff pages
- Add Reports and Analytics
- Testing

## 🔒 Security Features
- JWT authentication
- HTTP-only cookies
- Password hashing (bcrypt)
- Role-based access control
- Protected API routes
- Middleware authentication

## 📁 Project Structure
```
src/
├── app/
│   ├── api/          # API routes
│   ├── login/        # Login page
│   ├── dashboard/    # Dashboard page
│   └── page.tsx      # Redirects to login
├── components/       # React components
│   └── Layout.tsx    # Main layout with sidebar
├── contexts/         # React contexts
│   └── AuthContext.tsx
├── lib/              # Utilities
├── models/           # Database models
└── middleware.ts     # Route protection
```

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in `.env.local`

### Login Issues
- Run seed script first: `npm run seed`
- Clear browser cookies
- Check browser console for errors

### Port Already in Use
```bash
# Change port in package.json or kill process
npx kill-port 3000
```

## 📞 Support
For issues or questions, check the README.md file.
