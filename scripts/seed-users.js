/**
 * Seed Script - Create Default Users
 * Run this script once to create initial users for testing
 * 
 * Usage: node scripts/seed-users.js
 * Or add to package.json: "seed": "node scripts/seed-users.js"
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel-management';

// User Schema (simplified for script)
const UserSchema = new mongoose.Schema({
  name: String,
  username: String,
  email: String,
  passwordHash: String,
  role: String,
  isActive: Boolean,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);

const defaultUsers = [
  {
    name: 'System Manager',
    username: 'manager',
    email: 'manager@hotel.com',
    password: 'manager123',
    role: 'manager',
    isActive: true,
  },
  {
    name: 'Hotel Supervisor',
    username: 'supervisor',
    email: 'supervisor@hotel.com',
    password: 'supervisor123',
    role: 'supervisor',
    isActive: true,
  },
  {
    name: 'Front Desk Receptionist',
    username: 'receptionist',
    email: 'receptionist@hotel.com',
    password: 'receptionist123',
    role: 'receptionist',
    isActive: true,
  },
];

async function seedUsers() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
    console.log('✓ Connected to MongoDB');

    // Create users
    console.log('\nCreating default users...');
    
    for (const userData of defaultUsers) {
      const existingUser = await User.findOne({ username: userData.username });
      
      if (existingUser) {
        console.log(`⚠ User "${userData.username}" already exists - skipping`);
        continue;
      }

      const passwordHash = await bcrypt.hash(userData.password, 12);
      
      await User.create({
        name: userData.name,
        username: userData.username,
        email: userData.email,
        passwordHash,
        role: userData.role,
        isActive: userData.isActive,
      });

      console.log(`✓ Created user: ${userData.username} (${userData.role})`);
      console.log(`  Username: ${userData.username}`);
      console.log(`  Password: ${userData.password}`);
    }

    console.log('\n✅ Seed completed successfully!');
    console.log('\nDefault credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    defaultUsers.forEach(u => {
      console.log(`${u.role.toUpperCase()}`);
      console.log(`  Username: ${u.username}`);
      console.log(`  Password: ${u.password}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ Seed error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n✓ Database connection closed');
    process.exit(0);
  }
}

seedUsers();
