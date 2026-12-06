
import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000
});

http.interceptors.request.use((request) => {
  const token = localStorage.getItem('peoplehub_token');

  if (token) {
    request.headers.Authorization = `Bearer ${token}`;
  }

  return request;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const endpoint = error.config?.url || '';

    const publicRequest =
      endpoint.includes('/user/login') ||
      endpoint.includes('/user/signup');

    if (error.response?.status === 401 && !publicRequest) {
      localStorage.removeItem('peoplehub_token');
      localStorage.removeItem('peoplehub_user');

      window.location.replace('/login');
    }

    return Promise.reject(error);
  }
);

export default http;
