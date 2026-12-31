#!/bin/sh
# Installs the simulator build on an iPhone simulator, opens it, and leaves
# screenshots. Fails if the app isn't running afterwards.
set -eu
app=com.hazelvillena.nooklings
out=${1:-smoke}
mkdir -p "$out"
phone=$(xcrun simctl list devices available | grep -m1 -E "^ +iPhone [0-9]+ \(" | grep -oE "[0-9A-F-]{36}")
xcrun simctl bootstatus "$phone" -b
xcrun simctl install "$phone" ios/build/Build/Products/Debug-iphonesimulator/App.app
xcrun simctl launch --console-pty "$phone" "$app" > "$out/ios.log" 2>&1 &
sleep 5
xcrun simctl io "$phone" screenshot "$out/ios-1-opening.png"
sleep 25
xcrun simctl io "$phone" screenshot "$out/ios-2-welcome.png"
xcrun simctl spawn "$phone" launchctl list | grep "$app"
node test/past-splash.mjs "$out/ios-2-welcome.png"
