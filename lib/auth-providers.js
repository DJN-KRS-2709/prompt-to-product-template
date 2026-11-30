import { onVercel } from './env.js';

// Sign-in providers. Pick one with AUTH_PROVIDER (github or google). Both are free.
// GitHub: github.com, Settings, Developer settings, OAuth Apps, New OAuth App.
// Google: console.cloud.google.com, APIs and services, Credentials, Create OAuth client ID (Web application).
// For both, the callback URL is <your link>/api/auth/callback.

export const providers = {
  github: {
    label: 'GitHub',
    idEnv: 'AUTH_GITHUB_ID',
    secretEnv: 'AUTH_GITHUB_SECRET',
    authorize: 'https://github.com/login/oauth/authorize',
    token: 'https://github.com/login/oauth/access_token',
    scope: 'read:user user:email',
    async profile(accessToken) {
      const headers = { Authorization: `Bearer ${accessToken}`, Accept: 'application/vnd.github+json', 'User-Agent': 'prompt-to-production-app' };
      const user = await (await fetch('https://api.github.com/user', { headers })).json();
      let email = user.email;
      if (!email) {
        const emails = await (await fetch('https://api.github.com/user/emails', { headers })).json();
        email = Array.isArray(emails) ? (emails.find((e) => e.primary && e.verified) || {}).email : null;
      }
      return { id: `github:${user.id}`, name: user.name || user.login, email: email || null };
    },
  },
  google: {
    label: 'Google',
    idEnv: 'AUTH_GOOGLE_ID',
    secretEnv: 'AUTH_GOOGLE_SECRET',
    authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    async profile(accessToken) {
      const user = await (await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${accessToken}` } })).json();
      return { id: `google:${user.sub}`, name: user.name || user.email, email: user.email_verified ? user.email : null };
    },
  },
};

export function activeProvider() {
  const name = (process.env.AUTH_PROVIDER || 'github').toLowerCase();
  const p = providers[name];
  if (!p) return { name, ready: false, mock: false, reason: `AUTH_PROVIDER is "${name}". Use github or google.` };
  const ready = Boolean(process.env[p.idEnv] && process.env[p.secretEnv] && process.env.AUTH_SECRET);
  // On a laptop without keys, a test sign-in stands in so you can try everything first.
  const mock = !ready && !onVercel();
  const missing = [p.idEnv, p.secretEnv, 'AUTH_SECRET'].filter((k) => !process.env[k]);
  return { name, ...p, ready, mock, missing };
}
