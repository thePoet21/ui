// Metro config for the monorepo: resolve @thepoet21/* packages to their TypeScript source.
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
config.resolver.unstable_conditionNames = ['source', ...(config.resolver.unstable_conditionNames ?? ['require', 'import'])]

module.exports = config
