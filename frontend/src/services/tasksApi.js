import axios from 'axios';
import { API_URL, API_ENDPOINTS, API_KEY } from './apiConfig';

const getAuthHeaders = () => {
  const accessToken = localStorage.getItem('accessToken');
  return {
    Authorization: `Bearer ${accessToken}`,
    'X-API-Key': API_KEY,
  };
};

export const addTask = async (taskData) => {
  const response = await axios.post(
    `${API_URL}${API_ENDPOINTS.ADD_TASK}`,
    taskData,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

export const getTasks = async () => {
  const response = await axios.get(
    `${API_URL}${API_ENDPOINTS.GET_TASKS}`,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

export const updateTask = async (taskId, taskData) => {
  const response = await axios.put(
    `${API_URL}${API_ENDPOINTS.UPDATE_TASK}/${taskId}`,
    taskData,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
};

export const deleteTask = async (taskId) => {
  const response = await axios.delete(
    `${API_URL}${API_ENDPOINTS.DELETE_TASK}/${taskId}`,
    {
      headers: getAuthHeaders(),
    }
  );
  return response.data;
}; 