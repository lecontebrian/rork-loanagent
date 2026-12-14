/**
 * Re-reads theme tokens when React Native flattens styles, and gives every
 * screen the active theme's type, shape, and motion.
 */
module.exports = function loanAgentThemePlugin(babel) {
  const t = babel.types;
  const shadowKeys = ['shadowColor', 'shadowOffset', 'shadowOpacity', 'shadowRadius', 'elevation'];
  const spaceKeys = new Set([
    'padding', 'paddingHorizontal', 'paddingVertical', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
    'margin', 'marginHorizontal', 'marginVertical', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight',
    'gap', 'rowGap', 'columnGap',
  ]);

  const textLight = new Set(['#FFFFFF', '#FFF', '#E7E9EA', '#F4F7F5', '#FAFAFA']);
  const textDark = new Set(['#0F172A', '#0F1419', '#111827', '#1E293B', '#0A0A0A', '#020617', '#000000']);
  const textMuted = new Set(['#64748B', '#475569', '#94A3B8', '#71767B', '#536471', '#6B7280', '#9CA3AF', '#5C6770']);
  const brand = new Set([
    '#6366F1', '#4F46E5', '#818CF8', '#4338CA', '#10B981', '#19C534', '#30D158', '#22C55E',
    '#15803D', '#00D66F', '#00B85D', '#3DD657', '#28B349', '#15A82B',
    '#0A84FF', '#1D9BF0', '#0D7AC7', '#0066D6', '#5E5CE6', '#8B5CF6', '#A78BFA', '#6D4FE0',
    '#BF5AF2', '#9B59B6', '#8A2BE2', '#5856D6', '#7C3AED', '#AF52DE', '#EC4899', '#F43F5E',
    '#FF9F0A', '#FF6D00', '#FF9500', '#FF6B00', '#FF6B35', '#F59E0B', '#D97706', '#F97316',
    '#FFD400', '#E6BE00', '#FFB347', '#FF6B5A', '#32ADE6', '#0891B2', '#FF375F', '#FF453A',
    '#E74C3C', '#FF6B5A',
  ]);
  const tint = new Set(['#EEF2FF', '#E0E7FF', '#F0FDF4', '#ECFDF5', '#E7F9F0', '#DCFCE7', '#EEF2FF']);
  const borderHex = new Set(['#E2E8F0', '#CBD5E1', '#2F3336', '#D7DDE3', '#E8EDF1', '#E5E7EB']);
  const surfaceLight = new Set(['#FFFFFF', '#FFF', '#F8FAFC', '#F4F6F8', '#F1F5F9', '#F7F8FA']);
  const surfaceDark = new Set(['#000000', '#16181C', '#202327', '#0A0A0A', '#111111', '#0F1419']);

  function keyName(key) {
    if (!key || key.computed) return null;
    if (key.type === 'Identifier') return key.name;
    if (key.type === 'StringLiteral') return key.value;
    return null;
  }

  function unwrap(value) {
    let current = value;
    while (
      current &&
      (current.type === 'TSAsExpression' || current.type === 'TSTypeAssertion' || current.type === 'TSSatisfiesExpression')
    ) {
      current = current.expression;
    }
    return current;
  }

  function hexOf(value) {
    if (!value || value.type !== 'StringLiteral') return null;
    const raw = value.value.trim();
    if (raw.startsWith('#')) return raw.toUpperCase();
    return raw;
  }

  function styleName(objectPath) {
    const parent = objectPath.parentPath;
    if (parent && parent.isObjectProperty()) return keyName(parent.node.key) || '';
    return '';
  }

  function hasFlex1(objectPath) {
    return objectPath.node.properties.some((prop) => {
      if (prop.type !== 'ObjectProperty') return false;
      return keyName(prop.key) === 'flex' && prop.value && prop.value.type === 'NumericLiteral' && prop.value.value === 1;
    });
  }

  function hasKey(objectPath, name) {
    return objectPath.node.properties.some((prop) => prop.type === 'ObjectProperty' && keyName(prop.key) === name);
  }

  return {
    name: 'loanagent-theme',
    visitor: {
      Program(programPath, state) {
        const filename = (state.filename || programPath.hub.file.opts.filename || '').replace(/\\/g, '/');
        if (!filename || filename.includes('/node_modules/')) return;
        if (filename.includes('lib/theme/runtime') || filename.endsWith('constants/colors.ts')) return;
        if (filename.endsWith('components/ScreenEnter.tsx') || filename.endsWith('components/ScoreRing.tsx')) return;

        let colorsLocal = null;
        programPath.get('body').forEach((item) => {
          if (!item.isImportDeclaration()) return;
          const source = item.node.source.value;
          if (source !== '@/constants/colors' && !String(source).endsWith('/constants/colors')) return;
          const specifier = item.node.specifiers.find((entry) => entry.type === 'ImportDefaultSpecifier');
          if (specifier) colorsLocal = specifier.local.name;
        });

        const runtimeImports = new Map();
        function runtimeName(exported) {
          if (!runtimeImports.has(exported)) {
            runtimeImports.set(exported, programPath.scope.generateUidIdentifier(exported).name);
          }
          return runtimeImports.get(exported);
        }

        function ensureColors() {
          if (colorsLocal) return colorsLocal;
          colorsLocal = programPath.scope.generateUidIdentifier('colors').name;
          programPath.unshiftContainer(
            'body',
            t.importDeclaration(
              [t.importDefaultSpecifier(t.identifier(colorsLocal))],
              t.stringLiteral('@/constants/colors'),
            ),
          );
          return colorsLocal;
        }

        function colorToken(token) {
          return t.memberExpression(t.identifier(ensureColors()), t.identifier(token));
        }

        function referencesColors(nodePath) {
          if (!colorsLocal) return false;
          let found = false;
          nodePath.traverse({
            Identifier(idPath) {
              if (idPath.node.name !== colorsLocal) return;
              const binding = idPath.scope.getBinding(colorsLocal);
              if (binding && binding.path.isImportDefaultSpecifier()) found = true;
            },
          });
          return found;
        }

        function getter(name, bodyExpr) {
          return t.objectMethod(
            'get',
            t.identifier(name),
            [],
            t.blockStatement([t.returnStatement(bodyExpr)]),
          );
        }

        function callRuntime(exported, args) {
          return t.callExpression(t.identifier(runtimeName(exported)), args);
        }

        programPath.traverse({
          ObjectExpression(objectPath) {
            if (objectPath.node.extra && objectPath.node.extra.loanAgentTheme) return;
            objectPath.node.extra = { ...(objectPath.node.extra || {}), loanAgentTheme: true };
            const properties = [...objectPath.get('properties')];
            const nameOfStyle = styleName(objectPath);
            const screen = hasFlex1(objectPath);
            let sawFontSize = null;

            properties.forEach((propPath) => {
              if (!propPath.node) return;
              if (propPath.isSpreadElement()) {
                const arg = propPath.node.argument;
                if (
                  colorsLocal &&
                  arg &&
                  arg.type === 'MemberExpression' &&
                  !arg.computed &&
                  arg.object.type === 'Identifier' &&
                  arg.object.name === colorsLocal &&
                  arg.property.type === 'Identifier' &&
                  ['shadow', 'shadowMedium', 'shadowStrong'].includes(arg.property.name)
                ) {
                  const member = arg.property.name;
                  propPath.replaceWithMultiple(
                    shadowKeys.map((shadowKey) =>
                      getter(
                        shadowKey,
                        t.memberExpression(
                          t.memberExpression(t.identifier(colorsLocal), t.identifier(member)),
                          t.identifier(shadowKey),
                        ),
                      ),
                    ),
                  );
                }
                return;
              }

              if (!propPath.isObjectProperty()) return;
              const name = keyName(propPath.node.key);
              if (!name) return;
              const value = unwrap(propPath.node.value);
              if (!value) return;

              if ((name === 'fontSize' || name === 'lineHeight') && value.type === 'NumericLiteral') {
                if (name === 'fontSize') sawFontSize = value.value;
                propPath.replaceWith(getter(name, callRuntime('scaleFont', [t.numericLiteral(value.value)])));
                return;
              }

              if (name === 'borderRadius' && value.type === 'NumericLiteral') {
                propPath.replaceWith(getter(name, callRuntime('themeRadius', [t.numericLiteral(value.value)])));
                return;
              }

              if (spaceKeys.has(name) && value.type === 'NumericLiteral') {
                propPath.replaceWith(getter(name, callRuntime('themeSpace', [t.numericLiteral(value.value)])));
                return;
              }

              if (name === 'letterSpacing' && value.type === 'NumericLiteral') {
                propPath.replaceWith(getter(name, callRuntime('themeTracking', [t.numericLiteral(value.value)])));
                return;
              }

              if (name === 'fontWeight' && (value.type === 'StringLiteral' || value.type === 'NumericLiteral')) {
                const literal = value.type === 'StringLiteral' ? t.stringLiteral(value.value) : t.numericLiteral(value.value);
                propPath.replaceWith(getter(name, callRuntime('themeWeight', [literal])));
                return;
              }

              if (name === 'duration' && value.type === 'NumericLiteral' && hasKey(objectPath, 'useNativeDriver')) {
                propPath.replaceWith(getter(name, callRuntime('themeDuration', [t.numericLiteral(value.value)])));
                return;
              }

              // Leave nested style objects as data properties. StyleSheet.create
              // assigns each key in development, and a getter-only key throws.
              if (value.type === 'ObjectExpression' || value.type === 'ArrayExpression') return;

              const hex = hexOf(value);
              if (hex && brand.has(hex)) {
                const token = name === 'backgroundColor' || name === 'borderColor' || name === 'shadowColor' ? 'primary' : 'link';
                propPath.replaceWith(getter(name, colorToken(token)));
                return;
              }
              if (hex && tint.has(hex) && (name === 'backgroundColor' || name === 'borderColor')) {
                propPath.replaceWith(getter(name, colorToken('primaryTint')));
                return;
              }
              if (hex && borderHex.has(hex) && (name === 'borderColor' || name === 'backgroundColor' || name === 'borderBottomColor' || name === 'borderTopColor')) {
                propPath.replaceWith(getter(name, colorToken(name === 'backgroundColor' ? 'surface' : 'border')));
                return;
              }
              if (hex && (surfaceLight.has(hex) || surfaceDark.has(hex)) && (name === 'backgroundColor' || name === 'borderColor')) {
                const token = name === 'borderColor' ? 'border' : screen ? 'background' : 'surface';
                propPath.replaceWith(getter(name, colorToken(token)));
                return;
              }
              if (hex && (name === 'color' || name === 'placeholderTextColor')) {
                const buttonLabel = /buttontext|ctatext|btntext/i.test(nameOfStyle);
                if (buttonLabel && (textLight.has(hex) || textDark.has(hex))) {
                  propPath.replaceWith(getter(name, colorToken('onPrimary')));
                  return;
                }
                if (textLight.has(hex) || textDark.has(hex)) {
                  propPath.replaceWith(getter(name, colorToken('text')));
                  return;
                }
                if (textMuted.has(hex)) {
                  propPath.replaceWith(getter(name, colorToken('textSecondary')));
                  return;
                }
              }

              if (value.type === 'StringLiteral' && name === 'color' && value.value.startsWith('rgba(')) {
                const white = value.value.match(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([0-9.]+)\s*\)/);
                const black = value.value.match(/rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*([0-9.]+)\s*\)/);
                if (white) {
                  const token = Number(white[1]) >= 0.85 ? 'text' : 'textSecondary';
                  propPath.replaceWith(getter(name, colorToken(token)));
                  return;
                }
                if (black && Number(black[1]) > 0.7) {
                  propPath.replaceWith(getter(name, colorToken('text')));
                  return;
                }
              }

              if (value.type === 'StringLiteral' && value.value.startsWith('rgba(') && name === 'backgroundColor') {
                const match = value.value.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)/);
                if (match) {
                  const r = Number(match[1]);
                  const g = Number(match[2]);
                  const b = Number(match[3]);
                  const a = Number(match[4]);
                  if (r > 230 && g > 230 && b > 230 && a < 0.45) {
                    propPath.replaceWith(getter(name, colorToken('surface')));
                    return;
                  }
                }
              }

              if (referencesColors(propPath.get('value'))) {
                const tokenName = value.type === 'MemberExpression' && value.property && value.property.type === 'Identifier'
                  ? value.property.name
                  : '';
                propPath.replaceWith(getter(name, value));
                if (
                  name === 'backgroundColor' &&
                  (tokenName === 'surface' || tokenName === 'surfaceLight' || tokenName === 'glassBackground')
                ) {
                  objectPath.node.properties.push(getter('backdropFilter', callRuntime('themeBackdrop', [])));
                }
              }
            });

            if (sawFontSize != null) {
              if (!hasKey(objectPath, 'fontFamily')) {
                objectPath.node.properties.push(getter('fontFamily', callRuntime('themeFont', [])));
              }
              if (!hasKey(objectPath, 'textTransform')) {
                objectPath.node.properties.push(
                  getter('textTransform', callRuntime('themeCase', [t.numericLiteral(sawFontSize)])),
                );
              }
            }
          },
          JSXAttribute(attrPath) {
            const attrName = attrPath.node.name;
            if (!attrName || attrName.type !== 'JSXIdentifier') return;
            if (attrName.name !== 'color' && attrName.name !== 'stroke' && attrName.name !== 'fill') return;
            const raw = attrPath.node.value;
            let hex = null;
            let expression = null;
            if (raw && raw.type === 'StringLiteral') hex = raw.value.toUpperCase();
            if (raw && raw.type === 'JSXExpressionContainer' && raw.expression.type === 'StringLiteral') {
              hex = raw.expression.value.toUpperCase();
            }
            if (
              raw &&
              raw.type === 'JSXExpressionContainer' &&
              colorsLocal &&
              raw.expression.type === 'MemberExpression' &&
              !raw.expression.computed &&
              raw.expression.object.type === 'Identifier' &&
              raw.expression.object.name === colorsLocal &&
              raw.expression.property.type === 'Identifier' &&
              raw.expression.property.name === 'primary'
            ) {
              expression = raw.expression;
            }
            if (expression) {
              attrPath.node.value = t.jsxExpressionContainer(callRuntime('iconTone', [expression]));
              return;
            }
            if (!hex) return;
            let token = null;
            if (brand.has(hex)) token = 'link';
            else if (textLight.has(hex) || textDark.has(hex)) token = 'text';
            else if (textMuted.has(hex)) token = 'textSecondary';
            if (!token) return;
            attrPath.node.value = t.jsxExpressionContainer(colorToken(token));
          },
        });

        if (runtimeImports.size) {
          const specifiers = [...runtimeImports.entries()].map(([exported, local]) =>
            t.importSpecifier(t.identifier(local), t.identifier(exported)),
          );
          const existing = programPath.get('body').find((item) => {
            return item.isImportDeclaration() && item.node.source.value === '@/lib/theme/runtime';
          });
          if (existing) existing.node.specifiers.push(...specifiers);
          else {
            programPath.unshiftContainer(
              'body',
              t.importDeclaration(specifiers, t.stringLiteral('@/lib/theme/runtime')),
            );
          }
        }

        const isScreen = /\/app\/.+\.tsx$/.test(filename)
          && !filename.endsWith('/_layout.tsx')
          && !filename.includes('+native-intent')
          && !filename.includes('+html');
        if (!isScreen) return;

        const body = programPath.get('body');
        const def = body.find((item) => item.isExportDefaultDeclaration());
        if (!def) return;
        const decl = def.node.declaration;
        let localName = null;
        if (decl.type === 'FunctionDeclaration' && decl.id) {
          localName = decl.id.name;
          def.replaceWith(decl);
        } else if (decl.type === 'Identifier') {
          localName = decl.name;
          def.remove();
        } else {
          return;
        }
        const helper = programPath.scope.generateUidIdentifier('withScreenEnter').name;
        programPath.unshiftContainer(
          'body',
          t.importDeclaration(
            [t.importSpecifier(t.identifier(helper), t.identifier('withScreenEnter'))],
            t.stringLiteral('@/components/ScreenEnter'),
          ),
        );
        programPath.pushContainer(
          'body',
          t.exportDefaultDeclaration(
            t.callExpression(t.identifier(helper), [t.identifier(localName)]),
          ),
        );
      },
    },
  };
};
