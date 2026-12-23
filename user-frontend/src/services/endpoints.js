const configured = import.meta.env.VITE_API_URL?.trim();
const fallback = import.meta.env.DEV
  ? 'http://' + window.location.hostname + ':5000/api'
  : '/api';

const url = new URL(configured || fallback, window.location.origin);
url.pathname = url.pathname.replace(/\/+$/, '');
if (url.pathname === '/') url.pathname = '/api';
export const API_URL = url.origin + url.pathname;
export const SOCKET_URL = url.origin;
