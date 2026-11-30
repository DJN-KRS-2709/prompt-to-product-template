// True when the app runs on Vercel (preview or production). False on your laptop.
// Stand-ins (test sign-in, memory store, open /insights) only work when this is false.
export const onVercel = () => Boolean(process.env.VERCEL);
