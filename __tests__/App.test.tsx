/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('lucide-react-native', () => {
  const ReactModule = require('react');
  const { View } = require('react-native');
  const Icon = (props: object) => ReactModule.createElement(View, props);

  return {
    ChevronLeft: Icon,
    ChevronRight: Icon,
  };
});

jest.mock('react-native-safe-area-context', () => {
  const ReactModule = require('react');
  const { View } = require('react-native');
  const Container = ({ children }: { children: React.ReactNode }) =>
    ReactModule.createElement(View, null, children);

  return {
    SafeAreaProvider: Container,
    SafeAreaView: Container,
    SafeAreaInsetsContext: ReactModule.createContext(null),
    SafeAreaFrameContext: ReactModule.createContext(null),
    initialWindowMetrics: {
      frame: { x: 0, y: 0, width: 390, height: 844 },
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
    },
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

jest.mock('../src/security', () => ({
  restoreSession: jest.fn().mockResolvedValue(null),
  saveTokens: jest.fn(),
  logout: jest.fn(),
}));

test('renders Welcome when there is no restored session', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });

  const tree = JSON.stringify(renderer!.toJSON());

  expect(tree).toContain('Pulse Chat logo');
  expect(tree).toContain('Login');
  expect(tree).toContain('Register');
});
