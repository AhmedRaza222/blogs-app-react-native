module.exports = {
  preset: 'react-native',
  moduleNameMapper: {
    '@env': '<rootDir>/__mocks__/@env.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(jest-?native|@react-native|react-native|@react-navigation|@reduxjs|react-redux|axios|immer)/)',
  ],
};
