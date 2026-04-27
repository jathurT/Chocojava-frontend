export type NotificationType = 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
export type NotificationStatus = 'PENDING' | 'PROCESSING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'CANCELLED';
export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface NotificationResponse {
  id: number;
  userId?: number;
  recipientEmail: string;
  recipientPhone?: string;
  type: NotificationType;
  status: NotificationStatus;
  priority: NotificationPriority;
  subject?: string;
  message: string;
  eventType?: string;
  eventId?: string;
  metadata?: string;
  errorMessage?: string;
  retryCount?: number;
  read: boolean;
  readAt?: string;
  scheduledAt?: string;
  sentAt?: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt?: string;
}
