export const ADMIN_ACCESS_TOKEN_KEY = "nw_admin_access_token";
export const ADMIN_REFRESH_TOKEN_KEY = "nw_admin_refresh_token";
export const ADMIN_PROFILE_KEY = "nw_admin_profile";

export type AdminProfile = {
  id: string;
  email: string;
  displayName?: string;
  isAdmin: boolean;
};

export function getApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function getAdminAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY);
}

export function getAdminRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY);
}

export function getAdminProfile(): AdminProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ADMIN_PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdminProfile;
  } catch {
    return null;
  }
}

export function isAdminSession(): boolean {
  const p = getAdminProfile();
  return Boolean(getAdminAccessToken() && p?.isAdmin);
}

export function saveAdminSession(data: {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; displayName?: string; isAdmin?: boolean };
}): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_ACCESS_TOKEN_KEY, data.accessToken);
  localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, data.refreshToken);
  localStorage.setItem(
    ADMIN_PROFILE_KEY,
    JSON.stringify({
      id: data.user.id,
      email: data.user.email,
      displayName: data.user.displayName,
      isAdmin: Boolean(data.user.isAdmin),
    } satisfies AdminProfile),
  );
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ADMIN_ACCESS_TOKEN_KEY);
  localStorage.removeItem(ADMIN_REFRESH_TOKEN_KEY);
  localStorage.removeItem(ADMIN_PROFILE_KEY);
}
