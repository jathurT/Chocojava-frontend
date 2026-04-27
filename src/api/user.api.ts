import api from './axios';
import type { ApiResponse } from '@/types/api.types';
import type { UserProfile, UpdateProfileRequest, ChangePasswordRequest } from '@/types/user.types';

export async function getCurrentUser(): Promise<ApiResponse<UserProfile>> {
  const res = await api.get<ApiResponse<UserProfile>>('/users/me');
  return res.data;
}

export async function updateCurrentUser(data: UpdateProfileRequest): Promise<ApiResponse<UserProfile>> {
  const res = await api.put<ApiResponse<UserProfile>>('/users/me', data);
  return res.data;
}

export async function changePassword(data: ChangePasswordRequest): Promise<ApiResponse<void>> {
  const res = await api.post<ApiResponse<void>>('/users/me/password', data);
  return res.data;
}
