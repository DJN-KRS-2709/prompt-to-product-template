// Turns an AI Gateway error into one plain sentence the screen can show. The real error goes to the server log.
export function aiErrorMessage(err) {
  const text = String(err?.message || err);
  if (/customer_verification_required|payment method|credit card/i.test(text)) {
    return 'The AI Gateway wants a payment method on your Vercel team before it uses the free credit. Add one in Vercel, then try again.';
  }
  if (/free tier/i.test(text)) return 'This model is not on the free tier. Pick one from vercel.com/ai-gateway/models?freeTier=true and put it in app/config.js, or buy AI Gateway credits.';
  if (/not found|unknown model|deprecated|no longer available/i.test(text)) return 'The AI Gateway does not know this model any more. Pick a current one from ai-gateway.vercel.sh/v1/models and put it in app/config.js.';
  if (/429|rate limit/i.test(text)) return 'The AI service is busy right now. Wait a minute and try again.';
  if (/unauthorized|401|403|api key|authentication/i.test(text)) {
    return 'The AI Gateway did not accept the sign-in. On Vercel this works on its own. On your laptop, add AI_GATEWAY_API_KEY to .env.local.';
  }
  return 'The AI did not answer this time. Try again in a moment.';
}
