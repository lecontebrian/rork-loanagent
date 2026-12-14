/**
 * Re-reads theme tokens and font sizes when React Native flattens styles.
 * `colors.background` inside StyleSheet.create would otherwise freeze the
 * dark value from the moment the module loads.
 */
module.exports = function loanAgentThemePlugin(babel) {
  const t = babel.types;
  const shadowKeys = ['shadowColor', 'shadowOffset', 'shadowOpacity', 'shadowRadius', 'elevation'];

  function keyName(key) {
    if (!key || key.computed) return null;
    if (key.type === 'Identifier') return key.name;
    if (key.type === 'StringLiteral') return key.value;
    return null;
  }

  return {
    name: 'loanagent-theme',
    visitor: {
      Program(programPath, state) {
        const filename = (state.filename || programPath.hub.file.opts.filename || '').replace(/\\/g, '/');
        if (!filename || filename.includes('/node_modules/')) return;
        if (filename.includes('lib/theme/runtime') || filename.endsWith('constants/colors.ts')) return;

        let colorsLocal = null;
        programPath.get('body').forEach((item) => {
          if (!item.isImportDeclaration()) return;
          const source = item.node.source.value;
          if (source !== '@/constants/colors' && !String(source).endsWith('/constants/colors')) return;
          const specifier = item.node.specifiers.find((entry) => entry.type === 'ImportDefaultSpecifier');
          if (specifier) colorsLocal = specifier.local.name;
        });

        const scaleName = programPath.scope.generateUidIdentifier('scaleFont').name;
        let needsScale = false;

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

        programPath.traverse({
          ObjectExpression(objectPath) {
            if (objectPath.node.extra && objectPath.node.extra.loanAgentTheme) return;
            objectPath.node.extra = { ...(objectPath.node.extra || {}), loanAgentTheme: true };
            const properties = [...objectPath.get('properties')];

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
              const value = propPath.node.value;
              if (!value) return;

              if ((name === 'fontSize' || name === 'lineHeight') && value.type === 'NumericLiteral') {
                needsScale = true;
                propPath.replaceWith(
                  getter(name, t.callExpression(t.identifier(scaleName), [t.numericLiteral(value.value)])),
                );
                return;
              }

              if (referencesColors(propPath.get('value'))) {
                propPath.replaceWith(getter(name, value));
              }
            });
          },
        });

        if (!needsScale) return;

        const specifier = t.importSpecifier(t.identifier(scaleName), t.identifier('scaleFont'));
        const existing = programPath.get('body').find((item) => {
          return item.isImportDeclaration() && item.node.source.value === '@/lib/theme/runtime';
        });
        if (existing) {
          existing.node.specifiers.push(specifier);
        } else {
          programPath.unshiftContainer(
            'body',
            t.importDeclaration([specifier], t.stringLiteral('@/lib/theme/runtime')),
          );
        }
      },
    },
  };
};
