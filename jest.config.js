module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!((@)?react-native|@react-native-community|@react-navigation|lucide-react-native|react-native-safe-area-context|react-native-screens|react-native-svg)/)',
  ],
};
