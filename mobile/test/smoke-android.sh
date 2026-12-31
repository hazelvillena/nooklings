#!/bin/sh
# Installs the test build on the running emulator, opens it, and fails if it
# crashed or logged a script error. Leaves a screenshot of the first two pages.
set -eu
app=com.hazelvillena.nooklings.dev
out=${1:-smoke}
mkdir -p "$out"
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
# A slow emulator's own "isn't responding" windows would cover the game.
adb shell settings put global hide_error_dialogs 1
adb shell input keyevent 82
sleep 20
adb logcat -c
adb shell am start -W -n "$app/com.hazelvillena.nooklings.MainActivity"
sleep 20
adb exec-out screencap -p > "$out/android-1-welcome.png"
# Back closes the welcome, as it should anywhere in the game.
adb shell input keyevent 4
sleep 4
adb exec-out screencap -p > "$out/android-2-game.png"
adb logcat -d > "$out/android.log"
adb shell dumpsys window | grep mCurrentFocus | grep "$app"
if grep -E "FATAL EXCEPTION|Capacitor/Console.*(Error|Uncaught)" "$out/android.log"; then exit 1; fi
node test/past-splash.mjs "$out/android-2-game.png"
