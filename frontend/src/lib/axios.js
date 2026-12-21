import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = error.response?.data;
    error.apiMessage = apiError?.message ?? 'Không thể kết nối máy chủ.';
    error.apiCode = apiError?.code ?? 'NETWORK_ERROR';
    error.validationErrors = apiError?.errors ?? {};
    return Promise.reject(error);
  },
);

export async function initializeCsrfCookie() {
  const backendUrl = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:8000';
  await axios.get(`${backendUrl}/sanctum/csrf-cookie`, {
    withCredentials: true,
    withXSRFToken: true,
    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
  });
}

export default api;
