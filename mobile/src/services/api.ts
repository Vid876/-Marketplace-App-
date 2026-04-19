import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const extra = (Constants.expoConfig?.extra ?? {}) as { apiBaseUrl?: string };
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? extra.apiBaseUrl ?? 'http://localhost:4000';

export const TOKEN_KEY = 'hyperlocal.token';

export const api: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});

export const AuthAPI = {
  register: (body: { name: string; email: string; password: string; phone?: string }) =>
    api.post('/auth/register', body).then((r) => r.data),
  login: (body: { email: string; password: string }) =>
    api.post('/auth/login', body).then((r) => r.data),
  sendOtp: (phone: string) =>
    api.post('/auth/verify-phone', { phone }).then((r) => r.data),
  verifyOtp: (phone: string, otp: string) =>
    api.post('/auth/verify-phone', { phone, otp }).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const UserAPI = {
  get: (id: string) => api.get(`/users/${id}`).then((r) => r.data),
  updateMe: (body: Record<string, unknown>) => api.put('/users/me', body).then((r) => r.data),
  follow: (id: string) => api.post(`/users/${id}/follow`).then((r) => r.data),
  unfollow: (id: string) => api.delete(`/users/${id}/follow`).then((r) => r.data),
  followers: (id: string) => api.get(`/users/${id}/followers`).then((r) => r.data),
  following: (id: string) => api.get(`/users/${id}/following`).then((r) => r.data),
  posts: (id: string) => api.get(`/users/${id}/posts`).then((r) => r.data),
  socialPosts: (id: string) => api.get(`/users/${id}/social-posts`).then((r) => r.data),
};

export const CategoryAPI = {
  list: () => api.get('/categories').then((r) => r.data),
};

export interface RequirementListParams {
  lng?: number;
  lat?: number;
  radius?: number;
  category?: string;
  subcategory?: string;
  q?: string;
  sort?: 'newest' | 'distance' | 'relevance';
  status?: string;
}

export const RequirementAPI = {
  list: (params: RequirementListParams) =>
    api.get('/requirements', { params }).then((r) => r.data),
  get: (id: string) => api.get(`/requirements/${id}`).then((r) => r.data),
  create: (body: Record<string, unknown>) =>
    api.post('/requirements', body).then((r) => r.data),
  update: (id: string, body: Record<string, unknown>) =>
    api.put(`/requirements/${id}`, body).then((r) => r.data),
  accept: (id: string, userId: string) =>
    api.put(`/requirements/${id}/accept/${userId}`).then((r) => r.data),
  fulfill: (id: string) => api.put(`/requirements/${id}/fulfill`).then((r) => r.data),
  remove: (id: string) => api.delete(`/requirements/${id}`).then((r) => r.data),
};

export const ChatAPI = {
  createOrGet: (otherUserId: string, requirementPostId?: string) =>
    api.post('/chats', { otherUserId, requirementPostId }).then((r) => r.data),
  list: () => api.get('/chats').then((r) => r.data),
  get: (id: string) => api.get(`/chats/${id}`).then((r) => r.data),
  send: (id: string, text: string) =>
    api.post(`/chats/${id}/messages`, { text }).then((r) => r.data),
};

export const SocialAPI = {
  create: (body: Record<string, unknown>) => api.post('/social', body).then((r) => r.data),
  feed: (params?: { lng?: number; lat?: number; radius?: number }) =>
    api.get('/social/feed', { params }).then((r) => r.data),
  get: (id: string) => api.get(`/social/${id}`).then((r) => r.data),
  like: (id: string) => api.post(`/social/${id}/like`).then((r) => r.data),
  comment: (id: string, text: string) =>
    api.post(`/social/${id}/comment`, { text }).then((r) => r.data),
  remove: (id: string) => api.delete(`/social/${id}`).then((r) => r.data),
};
