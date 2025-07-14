import axios from 'axios';
import { API_URL, API_ENDPOINTS, API_KEY } from './apiConfig';

// إنشاء instance مخصصة لـ axios مع إعدادات أساسية
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000, // 10 ثواني كحد أقصى للانتظار
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY
  }
});

// Interceptor لإضافة token للطلبات المصدّقة
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Interceptor للتعامل مع الأخطاء العامة
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // توجيه المستخدم لصفحة Login في حالة انتهاء صلاحية الـ token
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const handleResponse = (response) => {
  if (response.data && response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

const handleError = (error) => {
  console.error('API Error:', error);
  throw error.response?.data || { message: 'An unexpected error occurred' };
};

export const registerUser = async (userData) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.REGISTER, userData);
    return handleResponse(response);
  } catch (error) {
    handleError(error);
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.LOGIN, credentials);
    return handleResponse(response);
  } catch (error) {
    handleError(error);
  }
};

export const forgotPassword = async (email) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.FORGOT_PASSWORD, { email });
    return handleResponse(response);
  } catch (error) {
    handleError(error);
  }
};

export const verifyResetCode = async ({ email, code }) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.VERIFY_RESET_CODE, { email, code });
    return handleResponse(response);
  } catch (error) {
    handleError(error);
  }
};

export const setNewPassword = async ({ email, code, newPassword }) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.RESET_PASSWORD, { email, code, newPassword });
    return handleResponse(response);
  } catch (error) {
    handleError(error);
  }
};

export const addUser = async (userData) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.ADD_USER, userData);
    return handleResponse(response);
  } catch (error) {
    handleError(error);
  }
};

export const getAllUsers = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_ALL_USERS);
    return handleResponse(response);
  } catch (error) {
    handleError(error);
  }
};

export const updateUser = async (userId, userData) => {
  try {
    const response = await apiClient.put(`${API_ENDPOINTS.UPDATE_USER}/${userId}`, userData);
    return handleResponse(response);
  } catch (error) {
    handleError(error);
  }
};

export const deleteUser = async (userId) => {
  try {
    const response = await apiClient.delete(`${API_ENDPOINTS.DELETE_USER}/${userId}`);
    return handleResponse(response);
  } catch (error) {
    handleError(error);
  }
};

export const logoutUser = async () => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.LOGOUT);
    localStorage.removeItem('token');
    return handleResponse(response);
  } catch (error) {
    localStorage.removeItem('token');
    handleError(error);
  }
};