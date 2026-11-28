import { apiClient, setAccessToken } from './client';
import { User } from '../types';

interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export const authApi = {
  login: async (credentials: { username: string; password: string }): Promise<LoginResponse> => {
    const res = await apiClient.post<LoginResponse>('/api/auth/login/', credentials);
    setAccessToken(res.data.access);
    sessionStorage.setItem('refresh_token', res.data.refresh);
    return res.data;
  },

  logout: async (): Promise<void> => {
    const refreshToken = sessionStorage.getItem('refresh_token');
    try {
      if (refreshToken) {
        await apiClient.post('/api/auth/logout/', { refresh: refreshToken });
      }
    } finally {
      setAccessToken(null);
      sessionStorage.removeItem('refresh_token');
    }
  },

  getMe: async (): Promise<User> => {
    const res = await apiClient.get<User>('/api/auth/me/');
    return res.data;
  },
};
