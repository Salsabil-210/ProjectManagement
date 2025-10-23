import axios from 'axios';
import { API_URL, API_ENDPOINTS, API_KEY } from './apiConfig';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000, 
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false 
});

apiClient.interceptors.request.use(
  (config) => {
    if (API_KEY) {
      config.headers['X-API-Key'] = API_KEY;
      config.headers['x-api-key'] = API_KEY; 
    }
    
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (config.data && typeof config.data !== 'string') {
      config.data = JSON.stringify(config.data);
    }
    
    console.log('Making request to:', config.url);
    console.log('Request method:', config.method);
    console.log('Request data:', config.data);
    console.log('Request headers:', config.headers);
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('Response error:', error);
    
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout');
      return Promise.reject({ message: 'Request timeout. Please try again.' });
    } else if (error.response) {
      const { status, data } = error.response;
      console.error(`Server error ${status}:`, data);
      
      if (status === 401) {
        localStorage.removeItem('token');
        if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
          window.location.href = '/';
        }
      }
      
      return Promise.reject(data || { message: `Server error: ${status}` });
    } else if (error.request) {
      console.error('Network error - no response received');
      return Promise.reject({ message: 'Network error. Please check your connection.' });
    } else {
      console.error('Request setup error:', error.message);
      return Promise.reject({ message: error.message || 'An unexpected error occurred.' });
    }
  }
);

const makeRequest = async (requestFn, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await requestFn();
      
      if (response.data && response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      
      return response.data;
    } catch (error) {
      console.error(`Request attempt ${i + 1} failed:`, error);
      
      if (i === maxRetries - 1) {
        if (error.response) {
          const errorData = error.response.data;
          throw errorData || { message: `Server error: ${error.response.status}` };
        } else if (error.request) {
          throw { message: 'Network error - please check your connection' };
        } else if (error.code === 'ECONNABORTED') {
          throw { message: 'Request timeout - please try again' };
        } else {
          throw { message: error.message || 'An unexpected error occurred' };
        }
      }
      
      const delay = Math.pow(2, i) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

const ensureJsonFormat = (data) => {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }
  return data;
};

export const registerUser = async (userData) => {
  const data = ensureJsonFormat(userData);
  return makeRequest(() => apiClient.post(API_ENDPOINTS.REGISTER, data));
};

export const loginUser = async (credentials) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.LOGIN, {
      email: credentials.email,
      password: credentials.password
    });
    
if (response.data && response.data.accesstoken) {
  localStorage.setItem('token', response.data.accesstoken);
  const userPayload = response.data.data || null;
  if (userPayload) {
    try {
      localStorage.setItem('user', JSON.stringify({ ...userPayload, is_admin: response.data.is_admin ?? userPayload.is_admin }));
    } catch (storageError) {
      console.error('Failed to persist user session:', storageError);
      localStorage.removeItem('user');
    }
  }
  return response.data;
}
    throw new Error('Invalid response from server');
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const forgotPassword = async (email) => {
  try {
    const data = typeof email === 'string' ? { email } : ensureJsonFormat(email);
    console.log('Sending forgot password request with data:', data);
    const response = await apiClient.post(API_ENDPOINTS.FORGOT_PASSWORD, data);
    console.log('Forgot password response:', response);
    
    if (!response || !response.data) {
      throw { message: 'Invalid response from server' };
    }
    
    return response.data;
  } catch (error) {
    console.error('Forgot password error:', error);
    if (error.response && error.response.data) {
      throw error.response.data;
    }
    throw { message: 'Failed to send reset code. Please try again.' };
  }
};

export const verifyResetCode = async ({ email, code }) => {
  try {
    const data = { email, code };
    console.log('Verifying reset code with data:', data);
    const response = await apiClient.post(API_ENDPOINTS.VERIFY_RESET_CODE, data);
    console.log('Verify reset code response:', response);
    
    if (!response || !response.data) {
      throw { message: 'Invalid response from server' };
    }
    
    return response.data;
  } catch (error) {
    console.error('Verify reset code error:', error);
    if (error.response && error.response.data) {
      throw error.response.data;
    }
    throw { message: 'Failed to verify code. Please try again.' };
  }
};

export const setNewPassword = async ({ email, code, newPassword }) => {
  try {
    const data = { email, code, newPassword };
    console.log('Setting new password with data:', { email, code, newPassword: '***' });
    const response = await apiClient.post(API_ENDPOINTS.SET_NEW_PASSWORD, data);
    console.log('Set new password response:', response);
    if (!response || !response.data) {
      throw { message: 'Invalid response from server' };
    }
    
    return response.data;
  } catch (error) {
    console.error('Set new password error:', error);
    if (error.response && error.response.data) {
      throw error.response.data;
    }
    throw { message: 'Failed to reset password. Please try again.' };
  }
};

export const addUser = async (userData) => {
  const data = ensureJsonFormat(userData);
  return makeRequest(() => apiClient.post(API_ENDPOINTS.ADD_USER, data));
};

export const getAllUsers = async () => {
  return makeRequest(() => apiClient.get(API_ENDPOINTS.GET_ALL_USERS));
};

export const updateUser = async (userId, userData) => {
  const data = ensureJsonFormat(userData);
  return makeRequest(() => apiClient.put(`${API_ENDPOINTS.UPDATE_USER}/${userId}`, data));
};

export const deleteUser = async (userId) => {
  return makeRequest(() => apiClient.delete(`${API_ENDPOINTS.DELETE_USER}/${userId}`));
};

export const logoutUser = async () => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.LOGOUT);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return response.data;
  } catch (error) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    throw error;
  }
};