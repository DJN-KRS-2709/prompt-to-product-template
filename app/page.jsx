import { settings } from './config';
import { loadExamples } from './examples';
import AnswerBox from './AnswerBox';

export default async function Home() {
  const examples = await loadExamples();
  return (
    <main className="page">
      <header className="hero">
        <p className="label">{settings.useRealAI ? 'Live with real AI' : 'Prototype with sample answers'}</p>
        <h1>{settings.productName}</h1>
        <p className="lead">{settings.oneLiner}</p>
      </header>
      <AnswerBox
        settings={settings}
        examples={examples.map(({ name, input }) => ({ name, input }))}
      />
    </main>
  );
}
