/* eslint-env node */
const fs = require('fs');

module.exports = function (api) {
  api.cache.using(() => {
    return fs.statSync(require.resolve('./babel-plugin-theme.js')).mtimeMs.toString();
  });
  return {
    presets: [["babel-preset-expo", { unstable_transformImportMeta: true }]],
    plugins: ["./babel-plugin-theme.js"],
  };
};
