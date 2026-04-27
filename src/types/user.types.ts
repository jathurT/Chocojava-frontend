export interface UserProfile {
  id: number;
  keycloakUserId: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  emailVerified: boolean;
  enabled: boolean;
  age?: number;
  dateOfBirth?: string;
  phoneNumber?: string;
  fullName?: string;
}

export interface UpdateProfileRequest {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  age?: number;
  dateOfBirth?: string;
  phoneNumber?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
