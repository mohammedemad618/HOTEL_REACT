import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum RoomStatus {
  VACANT = 'vacant',
  OCCUPIED = 'occupied',
  MAINTENANCE = 'maintenance',
}

export enum RoomType {
  SINGLE = 'single',
  DOUBLE = 'double',
  SUITE = 'suite',
  DELUXE = 'deluxe',
}

export interface IRoom extends Document {
  _id: Types.ObjectId;
  number: string; // Room number/name
  type: RoomType;
  status: RoomStatus;
  floor?: number;
  capacity: number; // Max guests
  pricePerNight?: number;
  features?: string[]; // AC, TV, Sea View, etc.
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema = new Schema<IRoom>(
  {
    number: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(RoomType),
      required: [true, 'Room type is required'],
    },
    status: {
      type: String,
      enum: Object.values(RoomStatus),
      default: RoomStatus.VACANT,
      required: true,
    },
    floor: {
      type: Number,
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: 1,
    },
    pricePerNight: {
      type: Number,
      min: 0,
    },
    features: {
      type: [String],
      default: [],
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
RoomSchema.index({ number: 1 });
RoomSchema.index({ status: 1 });
RoomSchema.index({ type: 1 });
RoomSchema.index({ floor: 1 });

const Room: Model<IRoom> =
  mongoose.models.Room || mongoose.model<IRoom>('Room', RoomSchema);

export default Room;
