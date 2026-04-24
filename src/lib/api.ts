import axios from 'axios';
import { useAuthStore } from '../store/authStore.ts';

export const api = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const fetchApi = async <T,>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const method = options.method || 'GET';
  try {
    const response = await api.request<T>({
      url: endpoint,
      method,
      data: options.body ? JSON.parse(options.body as string) : undefined,
    });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error;
  }
};
