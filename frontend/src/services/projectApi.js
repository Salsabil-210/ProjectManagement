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

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': token ? `Bearer ${token}` : '',
    'Content-Type': 'application/json'
  };
};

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
export const getProjects = async () => {
  const response = await apiClient.get(API_ENDPOINTS.GET_PROJECTS);
  return response.data;
};

export const getprojectTasks = async (projectId) => {
  try {
    if (!projectId) {
      throw new Error('Project ID is required');
    }

    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication required');
    }

    const response = await apiClient.get(`${API_ENDPOINTS.GET_PROJECT_TASKS}/${projectId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.data) {
      throw new Error('No data received from server');
    }

    console.log('Project tasks response:', response.data);

    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching project tasks:', error);
    if (error.response?.status === 500) {
      return {
        success: false,
        message: 'Server error - please try again later'
      };
    }
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
      return {
        success: false,
        message: 'Please login again'
      };
    }
    return {
      success: false,
      message: error.message || 'Failed to fetch project tasks'
    };
  }
};

export const getProjectDetails = async (projectId) => {
  try {
    if (!projectId) {
      throw new Error('Project ID is required');
    }

    const response = await apiClient.get(`${API_ENDPOINTS.GET_PROJECTS_DETAILS}/${projectId}`);
    
    return response.data;
  } catch (error) {
    console.error('Error fetching project details:', error);
    throw {
      message: error.response?.data?.message || 'Failed to fetch project details',
      status: error.response?.status,
      error: error.response?.data
    };
  }
};

export const addProject = async (projectData) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.ADD_PROJECT, projectData);
    return response.data;
  } catch (error) {
    if (error.errors) {
      throw {
        message: error.message || 'Validation error',
        errors: error.errors
      };
    }
    throw error;
  }
};

export const updateProject = async (projectId, projectData) => {
  try {
    const response = await apiClient.put(`${API_ENDPOINTS.UPDATE_PROJECT}/${projectId}`, projectData);
    return response.data;
  } catch (error) {
    throw {
      message: error.message || 'Error updating project',
      errors: error.errors || {}
    };
  }
};

export const deleteProject = async (projectId) => {
  return makeRequest(() => apiClient.delete(`${API_ENDPOINTS.DELETE_PROJECT}/${projectId}`));
};

export const addTask = async (taskData) => {
  const response = await apiClient.post(API_ENDPOINTS.ADD_TASK, taskData);
  return response.data;
};

export const getTasks = async () => {
  const response = await apiClient.get(API_ENDPOINTS.GET_TASKS);
  return response.data;
};

export const updateTask = async (taskId, taskData) => {
  const response = await apiClient.put(`${API_ENDPOINTS.UPDATE_TASK}/${taskId}`, taskData);
  return response.data;
};

export const deleteTask = async (taskId) => {
  const response = await apiClient.delete(`${API_ENDPOINTS.DELETE_TASK}/${taskId}`);
  return response.data;
};

export const getUsers = async () => {
  const response = await apiClient.get('/users');
  return response.data;
};