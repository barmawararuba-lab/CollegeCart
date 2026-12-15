
import { request } from '../api/client';
import { API_BASE_URL } from '../api/config';

export const apiRequest = (endpoint, options = {}) =>
  request(endpoint, { timeout: 10000, textAsMessage: true, ...options });

export { API_BASE_URL };
