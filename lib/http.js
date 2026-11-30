// Small helpers for the sign-in routes.

// The app's own address. On Vercel it comes from the request. Set AUTH_URL if you use a custom domain and
// sign-in sends people back to the wrong address.
export function appOrigin(request) {
  return (process.env.AUTH_URL || new URL(request.url).origin).replace(/\/$/, '');
}

export function cookie(name, value, o) {
  const parts = [`${name}=${encodeURIComponent(value)}`, `Path=${o.path || '/'}`, `Max-Age=${o.maxAge}`, `SameSite=${o.sameSite === 'lax' ? 'Lax' : 'Strict'}`];
  if (o.httpOnly) parts.push('HttpOnly');
  if (o.secure) parts.push('Secure');
  return parts.join('; ');
}
