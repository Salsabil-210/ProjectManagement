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
      
      if (status === 400) {
        return Promise.reject({
          message: data.message || 'Validation error',
          errors: data.errors || {}
        });
      }
      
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

const getAuthHeaders = () => {
  const token = localStorage.getItem('token'); 
  return {
    Authorization: `Bearer ${token}`,
    'X-API-Key': API_KEY,
  };
};

export const addTask = async (taskData) => {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.ADD_TASK,
      taskData
    );
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Error adding task:', error);
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to add task' 
    };
  }
};

export const getTasksByProject = async (projectId) => {
  try {
    if (!projectId) {
      throw new Error('Project ID is required');
    }

    const response = await apiClient.get(
      `${API_ENDPOINTS.GET_TASK_BY_PROJECT}/${projectId}`
    );

    return response.data;
  } catch (error) {
    console.error('Error fetching tasks by project:', error);
    throw {
      message: error.response?.data?.message || 'Failed to fetch project tasks',
      status: error.response?.status,
      error: error.response?.data
    };
  }
};

export const getTasks = async (projectId) => {
  try {
    const response = await apiClient.get(`/tasks?projectId=${projectId}`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch tasks'
    };
  }
};



export const deleteTask = async (taskId) => {
  try {
    const response = await apiClient.delete(
      `${API_ENDPOINTS.DELETE_TASK}/${taskId}`
    );
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Error deleting task:', error);
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to delete task' 
    };
  }
};
