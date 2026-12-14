/* eslint-env node */
const assert = require('node:assert/strict');
const test = require('node:test');
const babel = require('@babel/core');

test('theme plugin re-reads color tokens and font sizes', () => {
  const source = `
    import colors from '@/constants/colors';
    const styles = {
      card: {
        backgroundColor: colors.background,
        fontSize: 16,
        ...colors.shadow,
      },
    };
    export default styles;
  `;
  const result = babel.transformSync(source, {
    filename: 'fixture.tsx',
    babelrc: false,
    configFile: false,
    plugins: [require.resolve('../babel-plugin-theme.js')],
    parserOpts: { plugins: ['typescript', 'jsx'] },
  });
  const code = result.code;
  assert.match(code, /get backgroundColor\(\)/);
  assert.match(code, /colors\.background/);
  assert.match(code, /get fontSize\(\)/);
  assert.match(code, /scaleFont\(16\)/);
  assert.match(code, /get shadowColor\(\)/);
  assert.match(code, /from "@\/lib\/theme\/runtime"/);
});
