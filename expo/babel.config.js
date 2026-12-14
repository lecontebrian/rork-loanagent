/* eslint-env node */
const fs = require('fs');

module.exports = function (api) {
  api.cache.using(() => {
    const theme = fs.statSync(require.resolve('./babel-plugin-theme.js')).mtimeMs;
    const lucide = fs.statSync(require.resolve('./babel-plugin-lucide.js')).mtimeMs;
    return `${theme}:${lucide}`;
  });
  return {
    presets: [["babel-preset-expo", { unstable_transformImportMeta: true }]],
    plugins: ["./babel-plugin-lucide.js", "./babel-plugin-theme.js"],
  };
};
