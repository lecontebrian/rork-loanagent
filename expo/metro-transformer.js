/**
 * Production web export skips the Rork root-layout wrapper.
 * That wrapper imports the toolkit barrel, which also pulls the AI SDK,
 * Zod, and PostHog into the shared chunk. Native and development keep it.
 */
const { createRequire } = require('module');
const rorkTransformer = require('@rork-ai/toolkit-sdk/metro-transformer');

function isRootLayout(filename) {
  return (
    (filename.includes('app/_layout.tsx') || filename.includes('app/_layout.js'))
    && !filename.includes('app/(')
  );
}

async function transform(props) {
  const platform = props.options?.platform;
  const dev = props.options?.dev ?? process.env.NODE_ENV === 'development';
  if (platform === 'web' && !dev && isRootLayout(props.filename || '')) {
    const expoPackagePath = require.resolve('expo/package.json', {
      paths: [props.options?.projectRoot ?? process.cwd()],
    });
    const upstream = createRequire(expoPackagePath)('@expo/metro-config/babel-transformer');
    return upstream.transform(props);
  }
  return rorkTransformer.transform(props);
}

module.exports = { transform };
