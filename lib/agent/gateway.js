// Real AI needs the Vercel AI Gateway. On Vercel it signs in on its own (OIDC), on a laptop it needs AI_GATEWAY_API_KEY.
export function canReachAI(env = process.env) {
  return Boolean(env.AI_GATEWAY_API_KEY || env.VERCEL_OIDC_TOKEN || env.VERCEL);
}
