import api from './axios';
import type { ApiResponse, PageResponse } from '@/types/api.types';
import type { NotificationResponse } from '@/types/notification.types';

export async function getMyNotifications(
  page = 0,
  size = 20
): Promise<ApiResponse<PageResponse<NotificationResponse>>> {
  const res = await api.get<ApiResponse<PageResponse<NotificationResponse>>>('/notifications/me', {
    params: { page, size },
  });
  return res.data;
}

export async function getMyUnreadCount(): Promise<ApiResponse<number>> {
  const res = await api.get<ApiResponse<number>>('/notifications/me/unread-count');
  return res.data;
}

export async function markNotificationRead(id: number): Promise<ApiResponse<NotificationResponse>> {
  const res = await api.patch<ApiResponse<NotificationResponse>>(`/notifications/${id}/read`);
  return res.data;
}

export async function deleteNotification(id: number): Promise<ApiResponse<void>> {
  const res = await api.delete<ApiResponse<void>>(`/notifications/${id}`);
  return res.data;
}
