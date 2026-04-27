let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string): void {
  accessToken = token;
}

export function clearAccessToken(): void {
  accessToken = null;
}

export function getRefreshToken(): string | null {
  return localStorage.getItem('refreshToken');
}

export function setRefreshToken(token: string): void {
  localStorage.setItem('refreshToken', token);
}

export function clearRefreshToken(): void {
  localStorage.removeItem('refreshToken');
}

export function getTokenExpiry(): number {
  const expiry = localStorage.getItem('tokenExpiry');
  return expiry ? parseInt(expiry, 10) : 0;
}

export function setTokenExpiry(expiresIn: number): void {
  const expiryTimestamp = Date.now() + expiresIn * 1000;
  localStorage.setItem('tokenExpiry', expiryTimestamp.toString());
}

export function clearTokenExpiry(): void {
  localStorage.removeItem('tokenExpiry');
}

export function isTokenExpiringSoon(): boolean {
  const expiry = getTokenExpiry();
  if (!expiry) return true;
  return Date.now() > expiry - 60000; // 60 seconds before expiry
}

export function clearAllTokens(): void {
  clearAccessToken();
  clearRefreshToken();
  clearTokenExpiry();
}
