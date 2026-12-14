# TestFlight and Play prep

Bundle IDs in `expo/app.json` are placeholders: `com.placeholder.loanagent`. Replace both the iOS bundle identifier and the Android package with IDs you own before you submit.

`eas.json` has development, preview, and production profiles. Builds need an Expo account plus:

- An Apple Developer account and an app record in App Store Connect for TestFlight
- A Google Play Console account for an internal testing track
- Real privacy-policy and terms URLs if the stores require a public link. The in-app copies live in Settings → Terms & Policies and describe what this build actually does

Camera and photo-library usage strings are already in the app config. Sentry native crash reports, Plaid, and Stripe still need their own accounts and are not part of a store submission by themselves.
