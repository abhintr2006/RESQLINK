# RESQLINK Mobile App TODO

## Platform & Language Decision
- [x] Finalize cross-platform mobile stack: **TypeScript + React Native (Expo)** (`@resqlink/mobile` + `@resqlink/shared`).
- [ ] Verify Android Emulator / physical Android device test run on Windows.

## Core Mobile Features (Shared Codebase)
- [x] Share TypeScript domain types (`packages/shared`), i18n (23 languages), `LocationLockService`, and `RESQ#...` SMS payload encoder.
- [x] Complete 22 scheduled Indian languages + English localization matrix (`packages/shared/src/i18n/locales/*.json`), searchable 23-language selector with `expo-secure-store` persistence, RTL layout (`ur`, `sd`, `ks`), and 23-language dispatch `speechSummary` guidance (`server/app/services/dispatch.py`).
- [ ] Arrange native-speaker clinical terminology review for low-resource scheduled languages flagged in `LOW_RESOURCE_REVIEW_LANGUAGES` (`mai`, `kok`, `sd`, `doi`, `mni`, `brx`, `sat`, `ks`) before clinical production release.
- [x] Implement native dual-reading GPS lock (`expo-location` + `LocationLockService`).
- [x] Implement native SMS fallback (`expo-sms` + `RESQ#ID#LOC#ACC#TYPE#USR#TIME`) when broadband/data is unavailable.
- [x] Connect FastAPI REST + WebSocket (`/api/ws`) client (`@resqlink/shared` + `expo-secure-store`).
- [x] Implement accessible one-tap SOS UI with native haptics, multilingual TTS (`expo-speech`), ABHA health card, nearby ERs (`react-native-maps`), and history/settings.
- [ ] Optional: add offline retry queue for deferred HTTP SOS replay if SMS wasn't used.

## iOS Build & Testing (Deferred — TODO Later)
- [ ] Set up Apple Developer account, App ID, bundle identifier, and provisioning profiles.
- [ ] Configure iOS `Info.plist` usage descriptions (`NSLocationWhenInUseUsageDescription`, `NSLocationAlwaysAndWhenInUseUsageDescription`, microphone/speech if needed).
- [ ] Verify iOS SMS fallback UX (iOS enforces user confirmation via `MFMessageComposeViewController` rather than silent background SMS).
- [ ] Configure APNs certificates/keys for iOS push notifications.
- [ ] Run iOS Simulator & physical iPhone testing (via macOS Xcode or cloud build such as Expo EAS Build / GitHub Actions macOS runner).
- [ ] Generate iOS IPA / TestFlight build and verify parity with Android.
