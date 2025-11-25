import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Base URL - ajustado para o IP do servidor
const API_BASE_URL = typeof __DEV__ !== 'undefined' && __DEV__
  ? 'http://172.22.229.33:8000/api/v1' 
  : 'http://172.22.229.33:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token and corporation code
api.interceptors.request.use(
  async (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
    const token = await AsyncStorage.getItem('access_token');
    const corporationCode = await AsyncStorage.getItem('corporation_code');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (corporationCode) {
      config.headers['X-Corporation-Code'] = corporationCode;
    }
    
    // If data is FormData, remove Content-Type to let browser set it with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    
    console.log('API Request headers:', config.headers);
    return config;
  },
  (error) => {
    console.error('API Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url, response.data);
    return response;
  },
  async (error) => {
    console.error('API Response Error:', error.response?.status, error.config?.url);
    console.error('API Response Error data:', error.response?.data);
    console.error('API Response Error message:', error.message);
    
    if (error.response?.status === 401) {
      // Token expired, try to refresh
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });
          const { access } = response.data;
          await AsyncStorage.setItem('access_token', access);
          error.config.headers.Authorization = `Bearer ${access}`;
          return api.request(error.config);
        } catch (refreshError) {
          // Refresh failed, logout
          await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'corporation_code']);
          // Navigate to login
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
