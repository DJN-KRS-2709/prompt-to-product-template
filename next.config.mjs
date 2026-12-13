/** The answer route reads your skill and your examples from disk, so ship those files with it. */
const nextConfig = {
  // AGENTS.md carries its own Next.js note, so next dev doesn't write one.
  agentRules: false,
  outputFileTracingIncludes: {
    '/api/answer': ['./skills/**/*', './spec/examples/**/*'],
  },
};

export default nextConfig;
