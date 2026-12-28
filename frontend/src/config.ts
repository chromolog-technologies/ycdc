// Backend API base. Production builds use /api on the same domain, dev uses the local Laravel server.
// VITE_API_URL overrides both.
export const API_BASE_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000/api' : '/api')).replace(/\/+$/, '');

// Backend origin, for files it serves (uploads, signed lead attachments, legacy admin)
export const BACKEND_URL = API_BASE_URL.replace(/\/api$/, '');
export const ADMIN_BASE_URL = `${BACKEND_URL}/admin`;

/**
 * Absolute URL for a file stored by the backend (e.g. "/uploads/doctors/x.jpg").
 * Full URLs pass through, and other relative paths are the website's own static assets.
 */
export const backendAssetUrl = (path?: string | null): string => {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (/^\/?uploads\//.test(path)) return `${BACKEND_URL}/${path.replace(/^\//, '')}`;
  return path;
};
