import { settings, features, agent } from './config';
import { loadExamples } from './examples';
import { currentUser } from '../lib/session.js';
import { activeProvider } from '../lib/auth-providers.js';
import AnswerBox from './AnswerBox';
import { canReachAI } from '../lib/agent/gateway.js';
import { storeWarning } from '../lib/store.js';

const ARCHETYPES = { act: 'An agent that acts', copilot: 'A copilot on your data', see: 'Photo or voice in' };

const AUTH_MESSAGES = {
  not_ready: 'Sign-in is not set up yet. The app owner needs to add the sign-in keys on Vercel (Lab 6).',
  failed: 'Sign-in did not work. Try again.',
};

export default async function Home({ searchParams }) {
  const examples = await loadExamples();
  const user = features.accounts ? await currentUser() : null;
  const provider = features.accounts ? activeProvider() : null;
  const authMessage = AUTH_MESSAGES[(await searchParams)?.auth] || '';
  return (
    <main className="page">
      {features.accounts && (
        <div className="account">
          {user ? (
            <form action="/api/auth/signout" method="post" className="account-row">
              <span className="hint">Signed in as {user.name}</span>
              <button type="submit" className="btn outline small">Sign out</button>
            </form>
          ) : (
            <a className="btn outline small" href="/api/auth/signin">
              {provider?.mock ? 'Sign in as test user' : `Sign in with ${provider?.label || 'GitHub'}`}
            </a>
          )}
        </div>
      )}
      {authMessage && <p className="error" role="alert">{authMessage}</p>}
      {storeWarning() && <p className="store-warning" role="status">{storeWarning()}</p>}
      <header className="hero">
        <p className="label">{ARCHETYPES[agent.archetype] || ARCHETYPES.act}{settings.useRealAI && canReachAI() ? ' · real AI' : ' · sample answers'}</p>
        <h1>{settings.productName}</h1>
        <p className="lead">{settings.oneLiner}</p>
      </header>
      <AnswerBox
        settings={settings}
        features={features}
        signedIn={Boolean(user)}
        examples={examples.map(({ name, input }) => ({ name, input }))}
        agent={{ archetype: agent.archetype }}
      />
    </main>
  );
}
