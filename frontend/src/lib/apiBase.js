/** Backend API origin (no trailing slash). Chat + auth use this when set. */
export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export function apiUrl(path) {
  if (!API_BASE) return ''
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`
}
