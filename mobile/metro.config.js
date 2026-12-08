const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')
const { withNativeWind } = require('nativewind/metro')

const projectRoot = __dirname
const repoRoot = path.resolve(projectRoot, '..')

const config = getDefaultConfig(projectRoot)

// PROJ-3: The app also uses code and files shared with the website
// (../shared: rules, texts, colours; ../assets: Lokaly Sans).
config.watchFolders = [path.join(repoRoot, 'shared'), path.join(repoRoot, 'assets')]
// Packages always come from the app's own node_modules – never the website's –
// so shared code uses the same zod copy as the app: package imports from ../shared
// are resolved as if they were written inside the app.
const sharedDir = path.join(repoRoot, 'shared') + path.sep
const appEntry = path.join(projectRoot, 'package.json')
config.resolver.nodeModulesPaths = [path.join(projectRoot, 'node_modules')]
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const isPackage = !moduleName.startsWith('.') && !path.isAbsolute(moduleName)
  if (isPackage && context.originModulePath.startsWith(sharedDir)) {
    return context.resolveRequest({ ...context, originModulePath: appEntry }, moduleName, platform)
  }
  return context.resolveRequest(context, moduleName, platform)
}

module.exports = withNativeWind(config, { input: './src/global.css', inlineRem: 16 })
