export function normalizeIp(ip: string | string[] | undefined): string {
  if (!ip) return '0.0.0.0';
  if (Array.isArray(ip)) return ip[0] ?? '0.0.0.0';
  // If behind a proxy, x-forwarded-for might include a list; take the first hop.
  const first = ip.split(',')[0]?.trim();
  return first || '0.0.0.0';
}

