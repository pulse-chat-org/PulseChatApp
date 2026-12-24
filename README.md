# Pulse Chat — Mobile App (React Native)

Pulse Chat is a realtime one-to-one chat app for iOS and Android. It talks to the Pulse Chat Spring Boot backend over REST and gets realtime updates and push notifications through Firebase Cloud Messaging (FCM). Every build targets one of two environments, **local** or **staging**.

## Features

- **Account.** Register with email, username, first/last name and password, then log in with username and password. The login form remembers the last username. The session is stored in the Keychain/Keystore, ID tokens are refreshed without user action, and the app shows a "session expired" alert when a refresh is rejected.
- **Messages tab.** A paginated list of conversations with last-message preview, unread count and online indicator. Conversations are searchable.
- **Direct chat.** One-to-one text messages. Opening a contact gets or creates the direct conversation.
  - Messages appear immediately (optimistic send) and older history loads as you scroll.
  - Swipe a message to reply. Long-press your own message to edit or delete it. Edited and deleted messages are labeled "Edited" and "Message deleted".
  - Status shows as "Sent" or "Delivered", plus a small avatar read receipt. A "Jump to latest" / new-messages indicator appears when you scroll up.
- **Contacts tab.** Friends list with search, suggested friends, add friend, and unfriend from an action sheet.
- **User profiles.** Public profile with online / last-seen status. The **Me** tab shows your own profile, where you can edit first name, last name and phone number, change your avatar from the photo library, and log out.
- **Presence.** Online dots come from a heartbeat sent every 30 s while the app is active, plus batched presence lookups.
- **Push notifications.**
  - Android shows one notification per conversation, with the sender's avatar (Notifee plus a Kotlin native module).
  - iOS renders communication notifications with the sender's avatar in a Notification Service Extension.
  - Tapping a notification opens the conversation (deep link `pulsechat://conversation/<conversationId>`).
- **Resilience.** Network state feeds React Query's online manager. When the app returns to the foreground, it catches up on message deliveries and refetches conversations and messages.
- **Notifications tab.** Placeholder only ("Notifications are not available yet").

## Tech Stack

| Area | Libraries / tools |
|---|---|
| Runtime | React Native **0.87.1** (New Architecture and Hermes enabled), React **19.2.3**, TypeScript **^6.0.3**, Node **>= 22.11.0** |
| Navigation | `@react-navigation/native`, `@react-navigation/native-stack` |
| Server state | `@tanstack/react-query`: caching, cursor pagination, optimistic updates |
| App state | `@reduxjs/toolkit`, `react-redux` (auth session only) |
| Forms | `react-hook-form` |
| Push / realtime | `@react-native-firebase/app`, `@react-native-firebase/messaging`, `@notifee/react-native` (Android channels and notifications) |
| Config | `react-native-config` (`.env` per environment) |
| Storage | `react-native-keychain` (tokens, device IDs), `@react-native-async-storage/async-storage` (non-sensitive cache) |
| Device APIs | `@react-native-community/netinfo`, `react-native-permissions` (iOS notification permission), `react-native-image-picker` (avatar) |
| UI | `react-native-gesture-handler`, `react-native-reanimated` + `react-native-worklets`, `@gorhom/bottom-sheet`, `react-native-safe-area-context`, `react-native-screens`, `lucide-react-native` + `react-native-svg`, `lodash` |
| Native | Kotlin (Android notification module), Swift (AppDelegate, Notification Service Extension), Gradle, CocoaPods |
| Tooling | Jest (`@react-native/jest-preset`), ESLint (`@react-native` config), Prettier, Metro, fastlane |

`@react-native-firebase/auth`, `@react-native-firebase/firestore` and the `firebase` web SDK are listed in `package.json`, but nothing in `src/` imports them. Authentication goes through the backend instead.

## Related Repositories

All three repositories are private and belong to the `pulse-chat-org` organization.

| Repository | Role |
|---|---|
| [pulse-chat-org/PulseChatApp](https://github.com/pulse-chat-org/PulseChatApp) | This repo: React Native app (iOS + Android) |
| [pulse-chat-org/pulse-chat-backend](https://github.com/pulse-chat-org/pulse-chat-backend) | Spring Boot backend: REST API, auth, FCM push, media |
| [pulse-chat-org/PulseChatIOS](https://github.com/pulse-chat-org/PulseChatIOS) | Native iOS rewrite of the app |

## Project Structure

```text
PulseChatApp/
├── App.tsx                 # Root providers (Redux, React Query, gestures, bottom sheet) + session restore
├── index.js                # Entry: registers the app, FCM background handler, Notifee background events
├── src/
│   ├── api/                # REST calls per resource + authenticatedFetch (Bearer token, refresh on 401)
│   ├── components/         # Chat list/bubbles/input, contact & conversation lists, skeletons, lifecycle hosts
│   ├── constants/          # Named constants (endpoints, UI text, query keys, ...) + deployment config
│   ├── contexts/           # ChatReplyContext: reply / edit state of the chat composer
│   ├── hooks/              # React Query queries & mutations, FCM, presence, app-state / network sync
│   ├── navigations/        # Native stack navigator + deep-link config
│   ├── screens/            # Welcome, Login, Register, Dashboard, Chat, UserProfile, CurrentUserProfile, EditUserProfile
│   ├── services/           # Caches, session expiry, presence batching
│   │   └── notification/   # FCM payload parsing, delivery ACK, cache sync, Android notification rendering
│   ├── store/              # Redux Toolkit auth slice
│   ├── types/              # Request / response / form / storage types
│   ├── utils/              # Signed avatar URL helpers
│   ├── assets/             # Logos, backgrounds, store graphics & screenshots
│   ├── config.ts           # BACKEND_URL, login / register calls
│   └── security.ts         # Keychain token storage, session restore / refresh, logout
├── android/                # Gradle project: `local` / `staging` flavors, Kotlin conversation-notification module
├── ios/                    # Xcode workspace: PulseChatApp + PulseChatNotificationService, schemes PulseChatApp / PulseChatStaging
├── fastlane/Fastfile       # `staging_upload` lanes (Google Play internal, TestFlight)
├── scripts/                # android-release.sh (signed APK/AAB), update-app-icons.sh
├── __tests__/              # App render test
├── firebase.json           # React Native Firebase options
├── Gemfile                 # Ruby gems for CocoaPods
└── package.json
```

These paths are git-ignored and must be created on each machine (see [Configuration](#configuration)): `.env`, `.env.staging`, `local/`, `staging/`.

Deployment config lives in tracked files under `src/constants/`:

- [`androidDeployment.gradle`](src/constants/androidDeployment.gradle): flavors, app IDs, version code/name, env file per flavor.
- [`androidSigning.json`](src/constants/androidSigning.json): keystore file name, signing env var names.
- [`androidPublishing.json`](src/constants/androidPublishing.json): Play upload settings.
- [`iosDeployment.json`](src/constants/iosDeployment.json): Xcode configuration → env file mapping.
- [`iosPublishing.json`](src/constants/iosPublishing.json): TestFlight upload settings.

## Architecture

```mermaid
flowchart LR
  subgraph App["Pulse Chat app (React Native)"]
    UI["Screens + React Query cache"]
    KC[("Keychain: tokens, appInstanceId")]
    MSG["@react-native-firebase/messaging"]
    NOTIF["Notifications: Notifee + Kotlin module (Android), Notification Service Extension (iOS)"]
  end
  BE["Spring Boot backend (BACKEND_URL)"]
  FCM["Firebase Cloud Messaging"]
  APNS["Apple Push Notification service"]
  CDN["Avatar files (signed URLs)"]

  UI -->|"REST /api/* + Bearer ID token"| BE
  UI --- KC
  BE -->|"message events"| FCM
  FCM -->|"Android"| MSG
  FCM -->|"iOS"| APNS
  APNS --> MSG
  APNS -->|"background alert"| NOTIF
  MSG -->|"Android background"| NOTIF
  MSG -->|"cache sync + delivery ACK"| UI
  UI -->|"load avatars"| CDN
```

### REST and base URL

- [`src/config.ts`](src/config.ts) reads `BACKEND_URL` through `react-native-config`. The app throws at startup if it is empty.
- All paths are defined in [`src/constants/apiEndpoints.ts`](src/constants/apiEndpoints.ts), for example `/api/conversations`, `/api/contacts`, `/api/users/me` and `/api/devices`.
- There is no WebSocket or Firestore listener. Realtime updates arrive only through FCM.

### Auth and tokens

- `POST /api/admin/auth/register` and `POST /api/admin/auth/login` return an `idToken` and a `refreshToken`. The code treats the ID token as a Firebase ID token JWT.
- [`src/security.ts`](src/security.ts) stores both tokens in the Keychain with `react-native-keychain`. On launch it restores the session and refreshes the ID token if it has expired.
- `authenticatedFetch` in [`src/api/client.ts`](src/api/client.ts) adds `Authorization: Bearer <idToken>`. On a `401` it calls `/api/admin/auth/refresh` once (shared across concurrent requests) and retries. If the refresh returns `400`, `401` or `403`, it clears the session and shows "session expired".
- Logout unregisters the device (`DELETE /api/devices/{id}`), calls `/api/admin/auth/logout` and clears the Keychain.

### Realtime and push

1. **Device registration.** After login the app requests notification permission and gets the FCM token. It registers with `POST /api/devices`, sending the token, the platform and a per-install `appInstanceId` stored in the Keychain. When FCM rotates the token, the app registers again.
2. **Presence.** While the app is active it sends `POST /api/devices/{appInstanceId}/presence` every 30 s.
3. **Events.** The backend sends `MESSAGE_CREATED`, `MESSAGE_UPDATED`, `MESSAGE_DELETED`, `MESSAGE_DELIVERED` and `MESSAGE_READ` events through FCM. On iOS, FCM delivers them through APNs.
4. **Foreground.** `onMessage` acknowledges delivery (`POST /api/messages/{id}/delivered`) and updates the React Query caches in place.
5. **Background or quit.** The handler registered in [`index.js`](index.js) acknowledges delivery, renders the Android conversation notification, and marks the conversation for re-sync. On iOS, the `PulseChatNotificationService` extension adds the sender's name and avatar to the alert.
6. **Back to foreground.** The app calls `POST /api/messages/deliveries/catch-up`, replays pending syncs and refetches conversations and messages.
7. **Read receipts.** `POST /api/conversations/{id}/read`.

### Media

- **Upload.** The avatar is picked with `react-native-image-picker` (JPEG, PNG or WebP) and uploaded as multipart `PATCH /api/users/me`, field `avatar`.
- **Signed URLs.** Avatar URLs are signed: the app reads the `Key-Pair-Id`, `Policy` and `Expires` query parameters. `useSignedAvatar` re-fetches the profile shortly before a URL expires.
- **Thumbnails.** URLs under `/users/avatar/v2/` are rewritten to the `.small.png` or `.profile.png` variants.
- **Chat attachments.** The current UI sends text only. `IMAGE` and `FILE` message types exist as constants, but no screen sends them.

## Getting Started

Unless a step says otherwise, run every command in a terminal on your Mac, from the repository root.

### Prerequisites

| Tool | Version / source |
|---|---|
| macOS | Required for iOS builds. The repo scripts assume a Mac (bash; `sips` for the icon script). |
| Node.js | `>= 22.11.0` (`engines` in [`package.json`](package.json)) |
| Yarn | Classic (v1): `yarn.lock` is a v1 lockfile |
| Ruby + Bundler | [`Gemfile`](Gemfile): Ruby `>= 2.6.10`. `Gemfile.lock` was generated with Ruby 3.2.2 and Bundler 2.6.5. Gems install into `vendor/bundle`. |
| CocoaPods | `Gemfile.lock` pins 1.15.2. `ios/Podfile.lock` was last generated with 1.17.0. |
| Xcode | Not pinned. iOS deployment target 15.1. |
| Android SDK | compileSdk 37, targetSdk 36, minSdk 24, build tools 37.0.0, NDK 27.1.12297006 ([`android/build.gradle`](android/build.gradle)) |
| JDK / Gradle | Gradle wrapper 9.4.1. The Gradle daemon toolchain is Java 25 ([`gradle-daemon-jvm.properties`](android/gradle/gradle-daemon-jvm.properties)). |
| fastlane | Staging uploads only. It is not in the `Gemfile`, so install it separately (for example with Homebrew). |
| ImageMagick | Only for `scripts/update-app-icons.sh` (`magick`) |

### Configuration

Each environment has its own env file, Firebase project and credentials. App behavior, config key names and file layout are the same in both. Never copy credentials from one environment to the other. Every file in this section is **git-ignored**: never commit it, and move it between machines through a secure channel.

#### Environment summary

| | Local | Staging |
|---|---|---|
| Env file (repo root) | `.env` | `.env.staging` |
| Android flavor / application ID | `local` / `com.pulsechatapp` | `staging` / `com.pulsechatapp.staging` |
| Android app name | PulseChatApp | PulseChat Staging |
| iOS scheme / configurations | `PulseChatApp` / `Debug`, `Release` | `PulseChatStaging` / `Debug-Staging`, `Release-Staging` |
| iOS bundle ID | `org.reactjs.native.example.PulseChatApp` (template default) | `com.pulsechatapp.staging` |
| Firebase project | Local project | Separate staging project |
| Backend | Your locally running backend; HTTP allowed | HTTPS required (Gradle rejects non-HTTPS for staging) |
| Distribution | Direct install (debug run, APK, Xcode) | Google Play internal track, TestFlight |

Local and staging use different Android app IDs and iOS bundle IDs, so both can be installed on one device at the same time.

#### Environment variables

The app reads exactly one variable, `BACKEND_URL`, through `react-native-config`. Create both env files from the tracked template (Mac, repo root):

```sh
cp .env.example .env            # local
cp .env.example .env.staging    # staging (also required by pod install)
```

Then set the value in each file:

```dotenv
BACKEND_URL=<backend base URL without trailing slash>
```

- **Local** (`.env`): point it at your local backend from [pulse-chat-backend](https://github.com/pulse-chat-org/pulse-chat-backend).
  - Android emulator: `http://10.0.2.2:<port>`
  - iOS Simulator: `http://localhost:<port>`
  - Physical device: your Mac's LAN IP. The device must be on the same network.
- **Staging** (`.env.staging`): the HTTPS URL of the staging backend. Ask the project owner for it.
- `react-native-config` compiles these values into the app binary. Never put secrets in these files.
- Changing a value requires a native rebuild. Reloading Metro is not enough.

Two other variables are set by `scripts/android-release.sh` while it runs; don't set them yourself: `PULSECHAT_SIGNING_STORE_PASSWORD` and `PULSECHAT_SIGNING_KEY_PASSWORD`. If you set `ENVFILE` for an Android build, it must match the flavor being built, or Gradle fails.

#### Credential and config files

| Purpose | Local | Staging | Where to obtain |
|---|---|---|---|
| Android Firebase client config | `local/android/google-services.json` | `staging/android/google-services.json` | Firebase console → Project settings → Your apps → Android app with the matching application ID → download |
| iOS Firebase client config | `local/ios/GoogleService-Info.plist` | `staging/ios/GoogleService-Info.plist` | Firebase console → Project settings → Your apps → iOS app with the matching bundle ID → download |
| Android release keystore (release builds only) | `local/android/pulse-chat-signing.p12` | `staging/android/pulse-chat-signing.p12` | PKCS12 keystore created once with `keytool`; get the existing one from the project owner. Keep using the same staging key, because Google Play expects the same upload key. |
| Google Play publisher key | not needed | `staging/android/play-publisher.json` | Google Cloud console → IAM & Admin → Service Accounts → Keys → JSON. Grant the account app access in Play Console → Users and permissions. |
| App Store Connect API key | not needed | `staging/ios/AuthKey_<KEY_ID>.p8` | App Store Connect → Users and Access → Integrations → App Store Connect API → Team Keys. The key ID and issuer ID go in `src/constants/iosPublishing.json`. |
| APNs auth key (iOS push) | Uploaded to the local Firebase project | Uploaded to the staging Firebase project | Apple Developer → Keys. Upload it in Firebase console → Project settings → Cloud Messaging. It is not stored in the repo or the app. |

Publishing credentials exist only for staging, because only staging is distributed through Google Play and TestFlight. Local builds are installed directly, so no publisher or App Store Connect key is needed for local.

#### Build-time checks

The build fails fast when configuration is wrong:

- **Android Gradle** fails in any of these cases:
  - The env file for the selected flavor is missing.
  - `BACKEND_URL` is missing or not an HTTP(S) URL, or the staging URL is not HTTPS.
  - `project_id` in `google-services.json` doesn't match the flavor's Firebase project in `androidDeployment.gradle`.
  - One Gradle run tries to build both environments.
- **`pod install`** requires **both** `.env` and `.env.staging` to exist, because the [`Podfile`](ios/Podfile) maps every Xcode configuration to its env file. Create `.env.staging` even if you only work on local.
- **Xcode** has a build phase that copies the plist set in `PULSECHAT_FIREBASE_CONFIG_FILE` (`../local/ios/` or `../staging/ios/`). It fails if the file is missing or its `BUNDLE_ID` doesn't match the target's bundle ID.

#### One-time install (shared by both environments)

```sh
yarn install --frozen-lockfile
bundle install
# .env and .env.staging must exist before this step
cd ios && bundle exec pod install && cd ..
```

Run `pod install` again only after native dependency, Podfile or configuration-mapping changes.

### Run locally

You need the local backend running and the local config files in place.

```sh
# Terminal 1 (Mac, repo root): Metro, shared by Android and iOS
yarn start

# Terminal 2 (Mac, repo root)
yarn android:local     # same as `yarn android`; installs the localDebug variant (com.pulsechatapp)
yarn ios               # scheme PulseChatApp, Debug configuration, uses .env
```

Alternatively, open `ios/PulseChatApp.xcworkspace` in Xcode, select the **PulseChatApp** scheme and press Run. A physical iPhone requires signing with the Apple Developer team configured in the Xcode project.

### Run against staging

You need the staging config files in place. Metro is the same as for local.

```sh
# Terminal 1 (Mac, repo root)
yarn start

# Terminal 2 (Mac, repo root)
yarn android:staging   # installs the stagingDebug variant (com.pulsechatapp.staging)
yarn ios --scheme PulseChatStaging --mode Debug-Staging
```

There is no `package.json` script for iOS staging. Either pass the scheme and configuration to the React Native CLI as shown above, or select the **PulseChatStaging** scheme in Xcode (it runs `Debug-Staging`).

## Scripts

| Script | What it does |
|---|---|
| `yarn start` | Starts Metro |
| `yarn android` | Alias for `android:local` |
| `yarn android:local` | `react-native run-android --mode localDebug --appId com.pulsechatapp` |
| `yarn android:staging` | `react-native run-android --mode stagingDebug --appId com.pulsechatapp.staging` |
| `yarn android:signing:local` / `:staging` | Checks that the release keystore unlocks (prompts for the password) |
| `yarn android:apk:local` / `:staging` | Builds a signed release APK |
| `yarn android:aab:local` / `:staging` | Builds a signed release AAB |
| `yarn android:clean` | `./gradlew clean`, then `yarn android` (local) |
| `yarn ios` | `react-native run-ios` (default scheme PulseChatApp, local) |
| `yarn ios:clean` | Deletes `ios/build`, runs `pod install`, then `yarn ios`. It also installs Pods and launches the app, so it is more than a cleanup. |
| `yarn lint` | ESLint over the repo |
| `yarn format` | Prettier on `src/**/*.tsx` and `App.tsx` (`.ts` files are not included) |
| `yarn test` | Jest |

## Testing & Linting

```sh
yarn test          # Jest, preset @react-native/jest-preset (jest.config.js)
yarn lint          # ESLint, config @react-native
yarn format        # Prettier (.tsx files + App.tsx)
npx tsc --noEmit   # Type check: no package.json script; uses tsconfig.json
```

Existing tests:

- `__tests__/App.test.tsx`
- `src/services/notification/notificationParser.test.ts`
- `src/services/notification/realtimeEventRegistry.test.ts`
- `src/store/authSlice.test.ts`

## Build & Release

### Release signing (shared, Android)

Android release builds go through [`scripts/android-release.sh`](scripts/android-release.sh) `<local|staging> <check|apk|aab>`. The script:

1. Checks that `<env>/android/pulse-chat-signing.p12` exists.
2. Prompts for the keystore password. The password is never saved to disk.
3. Runs Gradle's signing check, then the assemble or bundle task, with `--no-daemon --no-configuration-cache`.

### Versions

- **Android:** `versionCode` and `versionName` live in `src/constants/androidDeployment.gradle` and are shared by both flavors.
- **iOS:** set the Version and Build numbers in Xcode for each configuration, on both the app and the `PulseChatNotificationService` extension.
- Neither the script nor the fastlane lanes bump versions.

### Artifacts and uploads

| Step | Local | Staging |
|---|---|---|
| Check signing key | `yarn android:signing:local` | `yarn android:signing:staging` |
| Android APK | `yarn android:apk:local` → `android/app/build/outputs/apk/local/release/app-local-release.apk` | `yarn android:apk:staging` → `android/app/build/outputs/apk/staging/release/app-staging-release.apk` |
| Android AAB | `yarn android:aab:local` → `android/app/build/outputs/bundle/localRelease/app-local-release.aab` | `yarn android:aab:staging` → `android/app/build/outputs/bundle/stagingRelease/app-staging-release.aab` |
| Android upload | none (install the APK directly) | `fastlane android staging_upload` → Google Play **internal** track |
| iOS build / upload | Xcode: scheme PulseChatApp → Product → Archive (no lane) | `fastlane ios staging_upload` → archives `Release-Staging`, writes `staging/ios/artifacts/PulseChatStaging.ipa`, uploads to TestFlight |

Staging release flow (Mac terminal, repo root):

- **Android:**
  1. Bump `versionCode`.
  2. Run `yarn android:aab:staging`.
  3. Only if that build succeeds, run `fastlane android staging_upload`. The lane uploads the existing AAB and does not build it, so after a failed build it would upload a stale file.
- **iOS:**
  1. Bump the build numbers of the app and the extension.
  2. If you have several Xcode installs, select the right one (for example `export DEVELOPER_DIR=...`).
  3. Run `fastlane ios staging_upload`. The lane builds and uploads but skips TestFlight submission and doesn't wait for Apple's processing.

The lanes read their settings from [`src/constants/androidPublishing.json`](src/constants/androidPublishing.json) and [`src/constants/iosPublishing.json`](src/constants/iosPublishing.json). Local has no upload lane, because local builds are never distributed through a store.

## Demo

### Screenshots

These screenshots were taken from the staging build on Android.

<p>
  <img src="src/assets/store/google-play/staging/phone/01-messages.jpg" width="260" alt="Messages list">
  <img src="src/assets/store/google-play/staging/phone/02-chat.jpg" width="260" alt="Chat screen">
</p>

<img src="src/assets/store/google-play/staging/feature-graphic-01.jpg" width="540" alt="Pulse Chat staging feature graphic">

### Video
