const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withRorkMetro } = require("@rork-ai/toolkit-sdk/metro");

const config = withRorkMetro(getDefaultConfig(__dirname));
const lucideIcons = path.join(
  path.dirname(require.resolve("lucide-react-native/package.json")),
  "dist/esm/icons"
);
const previousResolve = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName.startsWith("lucide-react-native/icons/")) {
    const icon = moduleName.slice("lucide-react-native/icons/".length);
    return {
      filePath: path.join(lucideIcons, `${icon}.js`),
      type: "sourceFile",
    };
  }
  if (previousResolve) {
    return previousResolve(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve("./metro-transformer.js"),
};

module.exports = config;
