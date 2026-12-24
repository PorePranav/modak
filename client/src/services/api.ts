import axios from 'axios';

export type ApiError = Error & { status?: number };

export const apiBaseUrl: string =
  import.meta.env.VITE_APP_BACKEND_URL || '/api/v1';

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response
      ? error.response.data?.message || 'Something went wrong. Please try again'
      : 'We could not reach the shop. Check your internet and try again';

    const err: ApiError = new Error(message);
    err.status = error.response?.status;

    return Promise.reject(err);
  },
);

export default api;
