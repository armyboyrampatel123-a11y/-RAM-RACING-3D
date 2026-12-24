# RAM RACING 3D — Android APK

Every push to `main` and every manual workflow run builds an installable **debug APK**.

## Download
1. Open the repository's **Actions** tab.
2. Select the latest **Build Android APK** run after it finishes successfully.
3. Under **Artifacts**, download `RAM-RACING-3D-Android-APK`.
4. Extract the ZIP; it contains `app-debug.apk`.
5. Transfer the APK to your Android device and install it. Android may ask you to allow installation from the file manager/browser you used.

This is a debug build for testing, not a Play Store release. A signed release build requires a protected signing key and configuration.

## Current game limitations
The APK packages the current Three.js browser prototype. The game currently uses a single road, traffic, steering, speed, score and collision/restart. It is **not yet** a full global open-world racing game. Three.js is loaded from a CDN, so the first launch and gameplay require an internet connection.
