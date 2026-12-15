import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { settings, showcase, agent } from '../config';
import Link from 'next/link';
import CopyPost from './CopyPost';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: `${settings.productName}, built from scratch`,
  description: settings.oneLiner,
  robots: showcase.public ? undefined : { index: false },
};

const KIND = { act: ['Agent', 'It acts, after a person approves'], copilot: ['Copilot', 'It answers from its own data'], see: ['Photo or voice', 'People show it or say it'] };

async function readScore() {
  try {
    return JSON.parse(await readFile(path.join(/* turbopackIgnore: true */ process.cwd(), 'evals', 'score.json'), 'utf8'));
  } catch {
    return null;
  }
}

// Lab 12: your completion page, which is also your certificate. It reads app/config.js (showcase) and evals/score.json.
export default async function Done() {
  if (!showcase.public) {
    return (
      <main className="page prose">
        <p className="label">Completion page</p>
        <h1 className="title">Not public yet</h1>
        <p>Fill in <code>showcase</code> in app/config.js and set <code>public: true</code> when you want to share it (Lab 12).</p>
      </main>
    );
  }
  const score = await readScore();
  const video = showcase.demoVideoUrl;
  return (
    <main className="page done">
      <p className="label">{showcase.cohort}{showcase.finishedOn ? ` · ${showcase.finishedOn}` : ''}</p>
      <h1 className="done-title">{settings.productName}, <em>built from scratch</em></h1>
      <p className="lead">{showcase.problem || settings.oneLiner}</p>
      <div className="numbers">
        <div><b>{score ? `${score.rate}%` : 'n/a'}</b><small>Eval passing</small></div>
        <div><b>{score ? score.mustNeverFailures : 'n/a'}</b><small>Must-never failures</small></div>
        <div><b>{showcase.realUsers}</b><small>Real people used it</small></div>
        <div><b>{(KIND[agent.archetype] || ['AI'])[0]}</b><small>{(KIND[agent.archetype] || ['', 'AI product'])[1]}</small></div>
      </div>
      <div className="actions">
        <Link className="btn brand" href="/">Try it live</Link>
        {video && <a className="btn outline" href={video} target="_blank" rel="noopener noreferrer">Watch the 90-second demo</a>}
      </div>
      <section className="card done-card">
        <p className="label">Built by</p>
        <p className="done-who"><b>{showcase.builder || 'Your name in app/config.js'}</b>{showcase.role ? `, ${showcase.role}` : ''}</p>
        <p className="hint">
          Built in {showcase.cohort}, a course by Dejan Krstic: one real problem, live with real AI, checked by an eval the builder wrote
          {score?.scoredAt ? ` (last scored ${score.scoredAt.slice(0, 10)})` : ''}, used by real people.
        </p>
        <CopyPost name={settings.productName} problem={showcase.problem || settings.oneLiner} video={video} />
      </section>
    </main>
  );
}
