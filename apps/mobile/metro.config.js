// Expo detects the pnpm monorepo by itself (watchFolders, node_modules paths).
const { getDefaultConfig } = require('expo/metro-config');
const { withUnistylesConfig } = require('react-native-unistyles/metro');

module.exports = withUnistylesConfig(getDefaultConfig(__dirname));
