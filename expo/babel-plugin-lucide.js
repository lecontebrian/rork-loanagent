/**
 * lucide-react-native's entry imports every icon. Rewrite named imports to
 * the individual icon files so the web bundle only ships the ones we use.
 */
const fs = require('fs');
const path = require('path');

function loadIconMap() {
  const pkg = path.dirname(require.resolve('lucide-react-native/package.json'));
  const barrel = fs.readFileSync(path.join(pkg, 'dist/esm/lucide-react-native.js'), 'utf8');
  const map = new Map();
  const re = /export \{([^}]+)\} from '(\.\/icons\/[^']+)'/g;
  let match = re.exec(barrel);
  while (match) {
    const file = match[2].replace(/^\.\/icons\//, '').replace(/\.js$/, '');
    for (const part of match[1].split(',')) {
      const alias = part.trim().match(/default as ([A-Za-z0-9_]+)/);
      if (alias) map.set(alias[1], file);
    }
    match = re.exec(barrel);
  }
  return map;
}

module.exports = function loanAgentLucidePlugin(babel) {
  const t = babel.types;
  const iconMap = loadIconMap();

  return {
    name: 'loanagent-lucide-deep',
    visitor: {
      ImportDeclaration(importPath) {
        if (importPath.node.source.value !== 'lucide-react-native') return;
        const specifiers = importPath.node.specifiers;
        if (specifiers.length === 0) return;
        if (specifiers.some((specifier) => specifier.type !== 'ImportSpecifier')) return;

        const replacements = specifiers.map((specifier) => {
          const imported = specifier.imported.type === 'Identifier'
            ? specifier.imported.name
            : specifier.imported.value;
          const file = iconMap.get(imported);
          if (!file) {
            throw new Error(`Unknown lucide-react-native icon "${imported}"`);
          }
          return t.importDeclaration(
            [t.importDefaultSpecifier(t.identifier(specifier.local.name))],
            t.stringLiteral(`lucide-react-native/icons/${file}`),
          );
        });
        importPath.replaceWithMultiple(replacements);
      },
    },
  };
};
