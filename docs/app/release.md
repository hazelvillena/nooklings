# Running and releasing the app

The iPhone and Android app lives in [`mobile/`](../../mobile/). It is the same game as on Reddit with a small offline engine in place of the server ([ADR 0050](../adr/0050-a-standalone-app-from-the-same-game.md)).

## Everyday commands

From `mobile/`, after `npm ci` there and in the root:

| Command | What it does |
|---------|--------------|
| `npm run dev` | Play it in a browser |
| `npm test` | Checks the offline engine |
| `npm run build && npm run play` | Plays the built app at four screen sizes and saves pictures (needs Playwright) |
| `npm run android` | Builds, then opens Android Studio |
| `npm run ios` | Builds, then opens Xcode (Mac, Xcode 27 or newer) |
| `npm run art -- shots` | Redraws icons and store pictures (after `npm run play`; point `SHOTS` at its folder) |

The [Mobile workflow](../../.github/workflows/mobile.yml) builds both apps on every pull request, opens each on a simulated phone, and keeps the Android test app and screenshots.

## Trying it on a phone, for free

- **Android:** open `app-debug.apk` on the phone and allow the install. It installs as a separate app from the store's version.
- **iPhone:** `npm run ios`, plug the phone in, choose your Apple Account under Signing & Capabilities, and press Run. With a free account the app stops opening after 7 days; press Run again.

## What it costs

Checked on December 31, 2026.

| What | Cost | When |
|------|------|------|
| Apple Developer Program | US$99 a year | Before TestFlight or the App Store |
| Google Play developer account | US$25 once | Before any upload to Play |
| Everything else here (tools, builds, hosting) | $0 | |

## Before the first upload

1. **Settle the name.** "Nooklings" is also the [collective name for Timmy and Tommy Nook](https://nookipedia.com/wiki/Nook) in Nintendo's Animal Crossing. A complaint could take the app down, so a distinct store name is safer. Not legal advice. The app's name is in `mobile/capacitor.config.ts`, `mobile/android/app/src/main/res/values/strings.xml` and `mobile/ios/App/App/Info.plist`.
2. **Settle the app ID.** `com.hazelvillena.nooklings` can never change once a build is uploaded.
3. **Merge to `main`,** so the privacy page the app links to exists.

## App Store

1. Join the [Apple Developer Program](https://developer.apple.com/programs/enroll/).
2. In App Store Connect, create the app and paste in [store-listing.md](store-listing.md).
3. `npm run ios`, choose your team, then Product > Archive > Distribute App.
4. Try it through TestFlight, then submit for review.

If you sell in the EU, Apple asks whether you are a "trader". Traders' contact details are shown publicly.

## Google Play

1. Open a [Play Console account](https://play.google.com/console/signup) and verify your identity and phone.
2. Make an upload key, and keep it and its password somewhere safe outside this repo:
   `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
3. Build the bundle from `mobile/android`, with a higher `BUILD_NUMBER` every time:
   `ANDROID_KEYSTORE=/path/upload.jks ANDROID_KEYSTORE_PASSWORD=... ANDROID_KEY_ALIAS=upload ANDROID_KEY_PASSWORD=... BUILD_NUMBER=2 ./gradlew bundleRelease`
4. Upload it to a **closed test**. A new personal account needs [at least 12 testers opted in for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465) before it can ask for production access.
5. Ask for production access, then publish.

## Each update

Raise `version` in `mobile/package.json` (Android and the Settings screen read it) and `MARKETING_VERSION` in Xcode, and use a higher build number in both. New days, places and nooklings ship inside the app, so phones see them once they update.
