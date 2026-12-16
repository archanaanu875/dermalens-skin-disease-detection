import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('dermalens_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('dermalens_token');
      localStorage.removeItem('dermalens_user');
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
