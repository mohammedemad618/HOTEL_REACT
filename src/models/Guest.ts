import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IGuest extends Document {
  _id: Types.ObjectId;
  name: string;
  contactInfo: {
    phone?: string;
    email?: string;
  };
  nationality?: string;
  idDocument?: {
    type: string; // Passport, ID Card, etc.
    number: string;
  };
  vipStatus: 'regular' | 'vip';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const GuestSchema = new Schema<IGuest>(
  {
    name: {
      type: String,
      required: [true, 'Guest name is required'],
      trim: true,
    },
    contactInfo: {
      phone: {
        type: String,
        trim: true,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
      },
    },
    nationality: {
      type: String,
      trim: true,
    },
    idDocument: {
      type: {
        type: String,
        trim: true,
      },
      number: {
        type: String,
        trim: true,
      },
    },
    vipStatus: {
      type: String,
      enum: ['regular', 'vip'],
      default: 'regular',
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
GuestSchema.index({ name: 1 });
GuestSchema.index({ 'contactInfo.phone': 1 });
GuestSchema.index({ 'contactInfo.email': 1 });
GuestSchema.index({ vipStatus: 1 });

const Guest: Model<IGuest> =
  mongoose.models.Guest || mongoose.model<IGuest>('Guest', GuestSchema);

export default Guest;
