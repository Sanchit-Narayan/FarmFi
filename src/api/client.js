import axios from 'axios';

/*
 * Shared API client. All requests go to /api (proxied to the backend by
 * Vite in development) and carry the session cookie.
 */
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

/** Pull a readable message out of an axios error. */
export const errorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message || fallback;

export default api;
