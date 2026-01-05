import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum NotificationType {
  CHECKOUT = 'checkout',
  MAINTENANCE = 'maintenance',
  SERVICE_REQUEST = 'service_request',
  GENERAL = 'general',
}

export interface INotification extends Document {
  _id: Types.ObjectId;
  type: NotificationType;
  message: string;
  relatedRoom?: Types.ObjectId; // Reference to Room
  relatedReservation?: Types.ObjectId; // Reference to Reservation
  targetRole?: string; // Role to receive this notification
  isRead: boolean;
  createdBy?: Types.ObjectId; // Reference to User
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: [true, 'Notification type is required'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
    },
    relatedRoom: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
    },
    relatedReservation: {
      type: Schema.Types.ObjectId,
      ref: 'Reservation',
    },
    targetRole: {
      type: String,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
NotificationSchema.index({ type: 1 });
NotificationSchema.index({ isRead: 1 });
NotificationSchema.index({ targetRole: 1 });
NotificationSchema.index({ createdAt: -1 }); // For sorting by newest

const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>('Notification', NotificationSchema);

export default Notification;
