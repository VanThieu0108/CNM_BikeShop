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
    const status = error.response?.status;
    const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
    const statusCodes = { 401: 'UNAUTHENTICATED', 403: 'FORBIDDEN', 404: 'NOT_FOUND', 419: 'CSRF_TOKEN_MISMATCH', 422: 'VALIDATION_ERROR', 429: 'RATE_LIMITED', 501: 'NOT_IMPLEMENTED' };
    error.apiCode = apiError?.code ?? (status
      ? statusCodes[status] ?? (status >= 500 ? 'SERVER_ERROR' : 'HTTP_ERROR')
      : timedOut ? 'REQUEST_TIMEOUT' : error.request ? 'NETWORK_ERROR' : 'REQUEST_ERROR');
    error.apiMessage = apiError?.message ?? (status
      ? `Yêu cầu thất bại (HTTP ${status}).`
      : timedOut ? 'Máy chủ phản hồi quá chậm. Vui lòng thử lại.'
        : error.request ? 'Không thể kết nối máy chủ.' : 'Không thể gửi yêu cầu.');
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
