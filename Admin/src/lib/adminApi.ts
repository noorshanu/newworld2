import {
  ADMIN_ACCESS_TOKEN_KEY,
  ADMIN_REFRESH_TOKEN_KEY,
  clearAdminSession,
  getApiBase,
  saveAdminSession,
} from "@/lib/adminAuth";

async function refreshAdminSession(): Promise<string | null> {
  const rt = localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY);
  if (!rt) return null;
  const res = await fetch(`${getApiBase()}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: rt }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.accessToken || !data?.refreshToken) return null;
  saveAdminSession(data);
  return data.accessToken as string;
}

export async function adminAuthFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const base = getApiBase();
  const token = localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY);
  const headers = new Headers(init.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let res = await fetch(`${base}${path}`, { ...init, headers });
  if (res.status !== 401) return res;

  const nextToken = await refreshAdminSession();
  if (!nextToken) {
    clearAdminSession();
    return res;
  }
  const retryHeaders = new Headers(init.headers || {});
  retryHeaders.set("Authorization", `Bearer ${nextToken}`);
  res = await fetch(`${base}${path}`, { ...init, headers: retryHeaders });
  if (res.status === 401) clearAdminSession();
  return res;
}
