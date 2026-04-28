import axios from 'axios';
import {
  getAccessToken,
  setAccessToken,
  getRefreshToken,
  setRefreshToken,
  setTokenExpiry,
  clearAllTokens,
  isTokenExpiringSoon,
} from '@/lib/token';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    // Skip auth header for auth endpoints (except userinfo)
    const isAuthEndpoint = config.url?.startsWith('/auth/') && !config.url?.includes('/userinfo');
    if (isAuthEndpoint) return config;

    const token = getAccessToken();
    if (token && !isTokenExpiringSoon()) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (token && isTokenExpiringSoon()) {
      // Try to refresh proactively
      const refreshToken = getRefreshToken();
      if (refreshToken && !isRefreshing) {
        try {
          isRefreshing = true;
          const response = await axios.post('/api/v1/auth/refresh', { refreshToken });
          const data = response.data.data;
          setAccessToken(data.accessToken);
          setRefreshToken(data.refreshToken);
          setTokenExpiry(data.expiresIn);
          config.headers.Authorization = `Bearer ${data.accessToken}`;
          processQueue(null, data.accessToken);
        } catch (err) {
          processQueue(err, null);
        } finally {
          isRefreshing = false;
        }
      } else if (token) {
        // Token expiring but either no refresh token or already refreshing, use current token
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        clearAllTokens();
        window.location.href = '/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post('/api/v1/auth/refresh', { refreshToken });
        const data = response.data.data;
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setTokenExpiry(data.expiresIn);
        processQueue(null, data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearAllTokens();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
