import api from './axios';
import type { ApiResponse } from '@/types/api.types';
import type { LoginRequest, RegisterRequest, AuthResponse, UserInfo } from '@/types/auth.types';

export async function login(data: LoginRequest): Promise<ApiResponse<AuthResponse>> {
  const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
  return response.data;
}

export async function register(data: RegisterRequest): Promise<ApiResponse<UserInfo>> {
  const response = await api.post<ApiResponse<UserInfo>>('/auth/register', data);
  return response.data;
}

export async function refreshToken(refreshToken: string): Promise<ApiResponse<AuthResponse>> {
  const response = await api.post<ApiResponse<AuthResponse>>('/auth/refresh', { refreshToken });
  return response.data;
}

export async function logout(refreshToken: string): Promise<ApiResponse<void>> {
  const response = await api.post<ApiResponse<void>>('/auth/logout', { refreshToken });
  return response.data;
}

export async function getUserInfo(): Promise<ApiResponse<UserInfo>> {
  const response = await api.get<ApiResponse<UserInfo>>('/auth/userinfo');
  return response.data;
}
