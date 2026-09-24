import reducer, {
  authenticated,
  guestSession,
  profileLoaded,
} from './authSlice';

const profile = {
  id: 'user-id',
  username: 'pulse-user',
  email: 'pulse@example.com',
  firstName: 'Pulse',
  lastName: 'User',
  phoneNumber: null,
  avatarUrl: null,
  createdAt: '2026-09-25T20:00:00',
};

describe('authSlice', () => {
  it('starts in the hydrating state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual({
      status: 'hydrating',
      user: null,
      profile: null,
      logoutReason: null,
    });
  });

  it('stores an authenticated user and clears the logout reason', () => {
    const state = reducer(undefined, authenticated({ loggedIn: true }));

    expect(state).toEqual({
      status: 'authenticated',
      user: { loggedIn: true },
      profile: null,
      logoutReason: null,
    });
  });

  it('stores the current user profile', () => {
    const state = reducer(undefined, profileLoaded(profile));

    expect(state.profile).toEqual(profile);
  });

  it.each(['manual', 'expired'] as const)(
    'clears the user for a %s guest session',
    reason => {
      const authenticatedState = reducer(
        reducer(undefined, authenticated({ loggedIn: true })),
        profileLoaded(profile),
      );

      expect(reducer(authenticatedState, guestSession(reason))).toEqual({
        status: 'guest',
        user: null,
        profile: null,
        logoutReason: reason,
      });
    },
  );
});
