# RAM RACING 3D

RAM RACING 3D is an evolving Three.js browser racing prototype, also packaged as an Android debug APK with Capacitor.

## Run locally

Open `index.html` in a modern browser with internet access. Three.js is loaded from the unpkg CDN, so the first load requires a network connection.

For the automated source checks:

```sh
npm install
npm test
```

## Controls

- W / Up Arrow: accelerate
- S / Down Arrow: brake
- A/D or Left/Right Arrow: steer
- C: clutch
- Q / E: left / right indicator
- On mobile: use the on-screen driving buttons

## Android debug build

The GitHub Actions workflow **Build Android APK** builds an installable debug APK on pushes to `main` and on manual workflow dispatch.

1. Open the repository's **Actions** tab.
2. Select the latest successful **Build Android APK** run.
3. In **Artifacts**, download `RAM-RACING-3D-Android-APK`.
4. Extract the ZIP and install the APK on a compatible Android device. Android may ask you to approve installation from that file source.

This is a debug build for testing. It is not a signed production release and should not be distributed as a commercial release.

## Manual device test checklist

Automated smoke checks validate source structure and JavaScript syntax; they do not replace real gameplay testing. On an Android phone, verify:

- [ ] Game opens and reaches the main menu without a blank screen.
- [ ] Start race, countdown, pause, and resume work.
- [ ] Steering, acceleration, braking, nitro, drift, gear, and clutch controls respond.
- [ ] Holding a keyboard control and touch control together (where applicable) does not cancel the other input.
- [ ] Turn indicators, horn, day/night, and audio behave as expected.
- [ ] Garage, vehicle selection, and customization screens open and remain responsive.
- [ ] Backgrounding the app and returning does not leave controls stuck.
- [ ] A 10–15 minute session has no crash, severe slowdown, or excessive device heating.

Record the phone model, Android version, and any issue with steps to reproduce before treating a build as release-ready.

## GitHub Pages

The deployment workflow publishes the browser game from the repository. Open the **Actions** tab and check the latest **RAM RACING 3D - Build & Deploy** run for its deployment status.

## Current scope and release readiness

The project currently includes a 3D driving prototype, selectable environments and weather, traffic, garage/customization systems, mobile touch controls, and Android packaging. It is not yet a seamless whole-world open-world game.

Before a commercial release, the project still needs real-device gameplay QA, performance and compatibility testing, a signed release build, and a review of all third-party code, libraries, and assets for licensing and distribution rights.
