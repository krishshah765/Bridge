# Bridge language-learning app (Expo / React Native)

Scripted high-fidelity prototype for the CW2 pictorial. No backend, no real AI: all conversations are Wizard-of-Oz scripts in `src/data.js`.

## Run it (first time)

1. Install Node.js LTS (https://nodejs.org). Check with `node -v`.
2. Install **Expo Go** on your phone (App Store / Google Play) and update it to the latest version.
3. In a terminal (VS Code: Terminal > New Terminal):

   npx create-expo-app@latest parley --template blank
   cd parley
   npx expo install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack react-native-screens react-native-safe-area-context react-native-svg expo-speech expo-font @expo-google-fonts/dm-sans react-dom react-native-web @expo/metro-runtime

4. Copy **App.js** and the **src/** folder from this zip into the `parley` folder, replacing the default App.js.
5. Start it:

   npx expo start

6. Scan the QR code (iPhone: Camera app; Android: inside Expo Go). Phone and computer must be on the same Wi-Fi. If it will not connect, use `npx expo start --tunnel`.
   Press `w` to open it in the browser instead (handy for screen recording the video).

## Demo script (about 2 minutes)

1. **Home:** show the suggestions. Type "how do I say coffee with milk" and send.
2. **Ask:** tap Listen, tap Save (Tank toast). Type "best laptop to buy" to show the soft redirect, tap "Yes, rehearse".
3. **Session:** tap the mic (scripted reply), see the Unexpected question, use Slower / Meaning / Hint, tap the mic again, save the difficulty to the Tank.
4. **Tank tab:** show the jar and items; open "Manage what goes in your tank".
5. **Start weekly recap > Practise all 3:** do an exercise and watch the Tank % drop.
6. **Phrases tab:** switch situations; tap play.

## Troubleshooting
- Red screen about a missing module: run the `npx expo install ...` line again.
- Font not loading: restart with `npx expo start -c`.
- No sound: Spanish text-to-speech depends on the phone having a Spanish voice installed.
- "Reset demo data" at the bottom of the Tank privacy sheet restores the starting tank.

## Files
- `App.js` navigation (3 tabs + Session, Recap, Exercise)
- `src/theme.js` colours, fonts, text styles (matches the pictorial palette)
- `src/data.js` scripted content: edit phrases, scenario, tank items here
- `src/store.js` Tank state (items, fill %, privacy toggle)
- `src/components/ui.js` shared components
- `src/screens/*` the seven screens
