# expo-video Picture in Picture restore demo

A minimal Expo app (SDK 58, Expo Router, expo-video) that shows a gap in expo-video on iOS:
when the user taps the **"return to app"** button in the Picture in Picture (PiP) window, the
app gets no callback, so it cannot navigate back to the screen that is playing the video.

## The problem

1. The user plays a video and starts PiP.
2. The user navigates to another screen. The video screen stays mounted under it, and the video
   keeps playing in the PiP window.
3. The user taps the "return to app" button in the PiP window.

**Expected:** the app goes back to the video screen, and the PiP window animates back into the player.

**Actual:** the PiP window closes. The app stays on the other screen.

AVKit asks the app to restore its UI through
[`playerViewController(_:restoreUserInterfaceForPictureInPictureStopWithCompletionHandler:)`](https://developer.apple.com/documentation/avkit/avplayerviewcontrollerdelegate/playerviewcontroller(_:restoreuserinterfaceforpictureinpicturestopwithcompletionhandler:)).
expo-video implements this method, but only to return to fullscreen
(`fullscreenOptions.keepFullscreenOnPiPStop`). Otherwise it answers `false`, and JavaScript gets
no event.

The demo passes the proposed `onPictureInPictureRestoreUserInterface` prop to `VideoView`. Stock
expo-video ignores it, so the event log never shows "Restore requested". With the patch in
[`patches-optional/`](patches-optional/), it does, and the app returns to the video.

## Run it

```bash
npm install
```

### Expo Go

```bash
npx expo start
```

Scan the QR code with the camera (iOS) or Expo Go (Android). The app runs in Expo Go, but Expo Go
does not apply this app's config plugins, and the `expo-video` plugin is what enables PiP
(`supportsPictureInPicture`). So PiP may not start in Expo Go. The home screen shows whether PiP is
supported.

### Development build (shows the full flow)

PiP needs a real iPhone or iPad. It does not work in all simulators.

With a Mac and Xcode, plug in the device and run:

```bash
npx expo run:ios --device
```

This builds a debug app that loads JavaScript from Metro. An EAS build also works for the stock
behavior, but EAS runs a fresh `npm install`, so it does not include the optional patch below.

`ios/` is generated (Continuous Native Generation) and is not committed. Configure native behavior
in `app.json`.

## Steps

1. Tap **Open video lesson**.
2. Tap **Start Picture in Picture** (or the PiP button in the player controls).
3. Tap **Browse more lessons**. The video keeps playing in the PiP window.
4. In the PiP window, tap the "return to app" button (top right).

The event log on each screen shows the PiP events.

| | Stock expo-video | With the patch |
|---|---|---|
| Log | `PiP started`, `PiP stopped` | `PiP started`, `Restore requested…`, `Video lesson is visible: answering true`, `PiP stopped` |
| App | stays on "More lessons" | goes back to "Video lesson"; PiP animates into the player |

## Try the proposed fix

[`patches-optional/expo-video+58.0.14.patch`](patches-optional/expo-video+58.0.14.patch) is the
proposed expo-video change, ported to the published 58.0.14 package. It changes the iOS Swift
sources and the compiled JavaScript in `node_modules/expo-video`.

```bash
git apply patches-optional/expo-video+58.0.14.patch
```

```bash
npx expo run:ios --device
```

To undo it:

```bash
git apply -R patches-optional/expo-video+58.0.14.patch
```

`npm install` also undoes it, because it reinstalls `node_modules/expo-video`.

The patch changes native code, so it only takes effect in a local development build
(`npx expo run:ios`), not in Expo Go or EAS.
`package.json` sets `expo.autolinking.ios.buildFromSource: ["expo-video"]`. SDK 58 uses
precompiled Expo modules on iOS by default, and without this setting the patched Swift sources
would not be compiled.

## Android

Android does not have this problem, so the steps above are iOS only. On Android, PiP moves the
whole activity into the PiP window, and the user cannot use the app while it is there: tapping the
window only shows the expand and close buttons. So the user cannot open another screen in the app
while PiP is active. When they tap expand, the activity comes back on the screen it was showing,
which is the video screen.

While PiP is active, expo-video hides the app's other views so that only the player fills the PiP
window (`layoutForPiPEnter` in `PictureInPictureManager.kt`). If the PiP window shows the whole
app UI, check whether you are in Expo Go or a development build.

## A separate problem: going back

If you go **back** to "Lessons" while PiP is active, the video screen unmounts, the player is
released, and PiP ends. That is a navigation problem, not an expo-video one: the stack does not keep
a popped screen mounted. React Navigation 8 adds `navigation.retain()` for this in the JS stack;
native stack support is waiting on react-native-screens 5. This demo pushes a screen on top of the
video instead, so that the video screen stays mounted.

## Files

- [`src/app/video.tsx`](src/app/video.tsx): the `VideoView`, the PiP buttons, and the proposed
  restore callback (navigate back, wait for the screen transition to end, answer `true`).
- [`src/app/browse.tsx`](src/app/browse.tsx): the screen pushed on top of the video.
- [`src/app/index.tsx`](src/app/index.tsx): steps, and whether PiP is supported.
- [`src/eventLog.ts`](src/eventLog.ts): a global event log, shown on every screen.
