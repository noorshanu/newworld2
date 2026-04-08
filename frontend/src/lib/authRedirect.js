/**
 * Builds post-login path from React Router location state (preserves query + hash).
 */
export function postAuthRedirectPath(state) {
  const from = state?.from
  if (!from?.pathname) return '/'
  return `${from.pathname}${from.search || ''}${from.hash || ''}`
}
