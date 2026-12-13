/** The answer and actions routes read your skill, your examples and your data/ folder from disk, so ship those files with them. */
const nextConfig = {
  // AGENTS.md carries its own Next.js note, so next dev doesn't write one.
  agentRules: false,
  outputFileTracingIncludes: {
    '/api/answer': ['./skills/**/*', './spec/examples/**/*', './data/**/*'],
    '/api/actions': ['./skills/**/*', './data/**/*'],
  },
};

export default nextConfig;
