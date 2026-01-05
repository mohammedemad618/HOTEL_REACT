import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum ReservationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CHECKED_IN = 'checked_in',
  CHECKED_OUT = 'checked_out',
  CANCELLED = 'cancelled',
}

export interface IReservation extends Document {
  _id: Types.ObjectId;
  guestId: Types.ObjectId; // Reference to Guest
  roomId: Types.ObjectId; // Reference to Room
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  status: ReservationStatus;
  totalPrice?: number;
  notes?: string;
  createdBy: Types.ObjectId; // Reference to User (staff who created)
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema = new Schema<IReservation>(
  {
    guestId: {
      type: Schema.Types.ObjectId,
      ref: 'Guest',
      required: [true, 'Guest is required'],
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room is required'],
    },
    checkInDate: {
      type: Date,
      required: [true, 'Check-in date is required'],
    },
    checkOutDate: {
      type: Date,
      required: [true, 'Check-out date is required'],
      validate: {
        validator: function (value: Date) {
          // @ts-ignore
          return value > this.checkInDate;
        },
        message: 'Check-out date must be after check-in date',
      },
    },
    numberOfGuests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: 1,
    },
    status: {
      type: String,
      enum: Object.values(ReservationStatus),
      default: ReservationStatus.CONFIRMED,
      required: true,
    },
    totalPrice: {
      type: Number,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
ReservationSchema.index({ guestId: 1 });
ReservationSchema.index({ roomId: 1 });
ReservationSchema.index({ checkInDate: 1, checkOutDate: 1 });
ReservationSchema.index({ status: 1 });
ReservationSchema.index({ createdBy: 1 });

// Compound index for checking room availability
ReservationSchema.index({ roomId: 1, checkInDate: 1, checkOutDate: 1 });

const Reservation: Model<IReservation> =
  mongoose.models.Reservation ||
  mongoose.model<IReservation>('Reservation', ReservationSchema);

export default Reservation;
