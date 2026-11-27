/** The answer route reads your skill and your examples from disk, so ship those files with it. */
const nextConfig = {
  outputFileTracingIncludes: {
    '/api/answer': ['./skills/**/*', './spec/examples/**/*'],
  },
};

export default nextConfig;
