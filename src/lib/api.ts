import axios from 'axios';
import { storage } from './storage';
import { API_BASE_URL } from '../constants/config';
import { router } from 'expo-router';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const token = await storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await storage.clear();
      router.replace('/(auth)/login');
    }
    return Promise.reject(error);
  },
);

// ===== Auth API =====
export const authApi = {
  registerBuyer: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    country?: string;
    city?: string;
    bio?: string;
  }) => api.post('/auth/register/buyer', data),

  registerSeller: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => api.post('/auth/register/seller', data),

  submitSellerKyc: (userId: number, formData: FormData) =>
    api.post(`/auth/register/seller/kyc/${userId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  verifyOtp: (data: { userId: number; code: string }) =>
    api.post('/auth/verify-otp', data),

  resendOtp: (userId: number) => api.post(`/auth/resend-otp/${userId}`),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),

  getProfile: () => api.get('/auth/me'),
};

// ===== Users API =====
export const usersApi = {
  getProfile: () => api.get('/users/profile'),

  updateProfile: (data: {
    name?: string;
    phone?: string;
    country?: string;
    city?: string;
    bio?: string;
  }) => api.patch('/users/profile', data),

  uploadAvatar: (formData: FormData) =>
    api.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getPublicProfile: (userId: number) => api.get(`/users/${userId}/public`),

  getOnlineUsers: () => api.get('/users/online/status'),
};

// ===== KYC API =====
export const kycApi = {
  getStatus: () => api.get('/kyc/status'),
};

// ===== Categories API =====
export const categoriesApi = {
  getActive: () => api.get('/categories'),
  getOne: (id: number) => api.get(`/categories/${id}`),
};

// ===== Services API =====
export const servicesApi = {
  getPublic: (categoryId?: number) =>
    api.get('/services', { params: categoryId ? { categoryId } : {} }),
  getOnePublic: (id: number) => api.get(`/services/details/${id}`),
  trackEvent: (
    id: number,
    event: 'impression' | 'detail_view' | 'chat_start' | 'order_start',
  ) => api.post(`/services/${id}/track`, { event }),
  getSellerPublic: (sellerId: number) =>
    api.get(`/services/seller/${sellerId}/public`),
  getMy: () => api.get('/services/seller/my'),
  getMyStats: () => api.get('/services/seller/stats'),
  getOne: (id: number) => api.get(`/services/seller/${id}`),
  create: (formData: FormData) =>
    api.post('/services/seller', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id: number, formData: FormData) =>
    api.patch(`/services/seller/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: (id: number) => api.delete(`/services/seller/${id}`),
};

// ===== Orders API =====
export const ordersApi = {
  create: (data: any) => api.post('/orders', data),
  getByBuyer: () => api.get('/orders/buyer'),
  getBySeller: () => api.get('/orders/seller'),
  getOne: (id: number) => api.get(`/orders/${id}`),
  updateStatus: (id: number, data: { status: string; cancelReason?: string }) =>
    api.patch(`/orders/${id}/status`, data),
};

// ===== Reviews API =====
export const reviewsApi = {
  getByService: (serviceId: number) => api.get(`/reviews/service/${serviceId}`),
  getSummary: (serviceId: number) =>
    api.get(`/reviews/service/${serviceId}/summary`),
  create: (data: { orderId: number; rating: number; comment?: string }) =>
    api.post('/reviews', data),
};

// ===== Wallet API =====
export const walletApi = {
  getMyWallet: () => api.get('/wallet'),
  getMyTransactions: () => api.get('/wallet/transactions'),
  requestWithdrawal: (data: { amount: number; phoneNumber: string }) =>
    api.post('/wallet/withdraw', data),
  getPaymentMethods: () => api.get('/wallet/payment-methods'),
  createTopupRequest: (data: {
    paymentMethodId: number;
    amount: number;
    screenshot?: {
      uri: string;
      name: string;
      type: string;
    } | null;
  }) => {
    const formData = new FormData();
    formData.append('paymentMethodId', String(data.paymentMethodId));
    formData.append('amount', String(data.amount));
    if (data.screenshot) {
      formData.append('screenshot', data.screenshot as any);
    }
    return api.post('/wallet/topup-requests', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getMyTopupRequests: () => api.get('/wallet/topup-requests/my'),
};

// ===== Settings API =====
export const settingsApi = {
  getPublic: () => api.get('/settings/public'),
};

// ===== Chat API =====
export const chatApi = {
  startConversation: (data: {
    sellerId: number;
    serviceId?: number;
    message: string;
  }) => api.post('/chat/start', data),
  getConversations: () => api.get('/chat/conversations'),
  getMessages: (conversationId: number) =>
    api.get(`/chat/conversations/${conversationId}/messages`),
  markAsRead: (conversationId: number) =>
    api.post(`/chat/conversations/${conversationId}/read`),
  getUnreadCount: () => api.get('/chat/unread-count'),
};

// ===== Notifications API =====
export const notificationsApi = {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id: number) => api.post(`/notifications/${id}/read`),
  markAllAsRead: () => api.post('/notifications/read-all'),
};

// ===== Favorites API =====
export const favoritesApi = {
  toggle: (serviceId: number) => api.post(`/favorites/${serviceId}`),
  getAll: () => api.get('/favorites'),
  check: (serviceId: number) => api.get(`/favorites/check/${serviceId}`),
  checkMany: (serviceIds: number[]) =>
    api.post('/favorites/check-many', { serviceIds }),
};

// ===== Support Tickets API =====
export const supportTicketsApi = {
  create: (data: {
    title: string;
    isIssue: boolean;
    issueType: string;
    description?: string;
  }) => api.post('/support-tickets', data),
  getMy: () => api.get('/support-tickets/my'),
  getOne: (ticketId: number) => api.get(`/support-tickets/${ticketId}`),
  addReply: (
    ticketId: number,
    data: {
      message: string;
      image?: { uri: string; name: string; type: string } | null;
    },
  ) => {
    const formData = new FormData();
    formData.append('message', data.message);
    if (data.image) {
      formData.append('image', data.image as any);
    }
    return api.post(`/support-tickets/${ticketId}/replies`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ===== AI Support API =====
export const aiSupportApi = {
  chat: (data: {
    message: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  }) => api.post('/ai-support/chat', data),
};

// ===== Missing Service Requests API =====
export const missingServiceRequestsApi = {
  create: (data: { title: string; description: string; averageBudget: number }) =>
    api.post('/missing-service-requests', data),
  getAll: (params?: { foundStatus?: 'pending' | 'found' | 'not_found' }) =>
    api.get('/missing-service-requests', { params }),
  getOne: (requestId: number) =>
    api.get(`/missing-service-requests/${requestId}`),
  getMy: () => api.get('/missing-service-requests/my'),
  addSellerComment: (requestId: number, data: { comment: string }) =>
    api.post(`/missing-service-requests/${requestId}/comments`, data),
  updateFoundStatus: (
    requestId: number,
    data: { foundStatus: 'pending' | 'found' | 'not_found' },
  ) =>
    api.patch(`/missing-service-requests/${requestId}/found-status`, data),
};

export default api;
