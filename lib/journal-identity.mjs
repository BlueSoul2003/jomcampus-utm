// Netlify's function-level Identity token is an operator credential. Only the
// visitor's access cookie identifies the owner of a journal.
export async function getJournalUser(accessToken, siteUrl) {
  if (!accessToken) return null;
  const endpoint = new URL('/.netlify/identity/user', siteUrl);
  const response = await fetch(endpoint, {
    headers: {Authorization: `Bearer ${accessToken}`},
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(5000)
  });
  if ([400, 401, 403].includes(response.status)) return null;
  if (!response.ok) throw new Error('Identity is temporarily unavailable.');
  const user = await response.json();
  if (!user?.id || !user.email) throw new Error('Identity profile is incomplete.');
  return {id: user.id, email: user.email, confirmedAt: user.confirmed_at};
}
