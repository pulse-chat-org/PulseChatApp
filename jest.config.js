module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!((@)?react-native|@react-native-community|@react-native-firebase|@react-navigation|@reduxjs/toolkit|immer|lucide-react-native|react-native-safe-area-context|react-native-screens|react-native-svg|react-redux|redux|reselect|use-sync-external-store)/)',
  ],
};
