/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

const mockGetAuth = jest.fn(() => ({currentUser: null}));
const mockOnAuthStateChanged = jest.fn((_auth, callback) => {
  callback(null);
  return jest.fn();
});

jest.mock('@react-native-firebase/app', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('@react-native-firebase/auth', () => ({
  __esModule: true,
  getAuth: jest.fn(() => ({currentUser: null})),
  onAuthStateChanged: jest.fn((_auth, callback) => {
    callback(null);
    return jest.fn();
  }),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
}));

jest.mock('@react-native-firebase/firestore', () => ({
  __esModule: true,
  getFirestore: jest.fn(() => ({id: 'db'})),
  collection: jest.fn(() => ({id: 'messages'})),
  query: jest.fn(() => ({id: 'query'})),
  orderBy: jest.fn(() => ({id: 'ordered'})),
  onSnapshot: jest.fn((_query, _success) => {
    return () => {};
  }),
  addDoc: jest.fn().mockResolvedValue(undefined),
  serverTimestamp: jest.fn(() => 'server-time'),
}));

test('renders the auth screen when no user is signed in', async () => {
  await ReactTestRenderer.act(async () => {
    ReactTestRenderer.create(<App />);
  });

  expect(require('@react-native-firebase/auth').getAuth).toHaveBeenCalledTimes(1);
  expect(require('@react-native-firebase/auth').onAuthStateChanged).toHaveBeenCalledTimes(1);
});
