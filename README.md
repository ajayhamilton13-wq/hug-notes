# Hug Notes

A private daily journal where Teddy guides you through a short evening check-in.
Built with Expo (SDK 58) + Expo Router. Everything is stored on the phone (AsyncStorage); no account, no server.

## Install

Download the latest `.apk` from [Releases](https://github.com/ajayhamilton13-wq/hug-notes/releases/latest) on your Android phone and open it. No Expo Go needed.
It installs over earlier versions and keeps your entries.

## Updates

- **Small changes (text, screens, colours, fixes): automatic, no download.** From v2.0.0 the app uses EAS Update:
  it checks Expo on launch, downloads in the background and offers "Restart". Publish with
  `eas update --channel production --message "What changed"`. Updates only reach builds with the same `version` in `app.json`.
- **Big changes (new native module, Expo SDK upgrade, new `version`): new APK here.** Bump `version` and
  `android.versionCode`, build, and publish a GitHub release tagged `vX.Y.Z` with the APK attached;
  installed apps ask before downloading it (`src/lib/update.ts`).

## Develop

```bash
npm install
npx expo start --web    # quick look in a browser
```

Release APK (on Windows build from a short path such as `C:\Users\you\hnb`, with `cmake.dir` pointing at CMake 3.31+ in `android/local.properties`):
`npx expo prebuild -p android`, then `cd android && gradlew assembleRelease`. Bump `version` and `android.versionCode` in `app.json` and publish a GitHub release tagged `vX.Y.Z` with the APK attached, so installed apps get the update prompt.

## What's in it (v1.1)

| Feature | Where |
| --- | --- |
| Splash wave (Teddy scales in, waves twice) | `src/components/Splash.tsx` |
| Onboarding: name → language → reminder time | `src/app/onboarding.tsx` |
| Home: Teddy hero with speech bubble, streak, this-week dots, daily affirmation | `src/app/home.tsx` |
| Breathing exercise (in 4 · hold 2 · out 4, 1–3 min, Teddy breathes along) | `src/app/breathe.tsx` |
| Streak milestone confetti (3, 7, 14, 30, 100, 365 days) | `src/components/Celebration.tsx` |
| Daily form: 9 questions, Q1–8 shuffled per day (stable all day), Q9 last, skip any, auto-save | `src/app/checkin.tsx`, `src/lib/questions.ts` |
| Day rating (Best / Good / Bad) with background tint | `src/app/checkin.tsx` |
| Thank-you moment (dim, Teddy mood pose, message) | `src/app/checkin.tsx` |
| Calendar with green ticks, rating dots, filters, self-drawing tick | `src/app/calendar.tsx` |
| Entry view + edit past days | `src/app/entry/[date].tsx` |
| Streak (computed from saved dates) | `src/lib/dates.ts` |
| 60 affirmations, one per day | `src/lib/affirmations.ts` |
| Single daily reminder (expo-notifications) | `src/lib/reminders.ts` |
| Update prompt from GitHub releases | `src/lib/update.ts` |
| Teddy menu (Home, My Days, Breathing, Settings; pose rotates every 3 min) | `src/components/TeddyMenu.tsx` |
| Settings: name, language, theme, reminder, delete all | `src/app/settings.tsx` |
| Languages: en, es, fr, pt — one file each | `src/locales/*.json` |

Design (v2): Fredoka headings + Nunito text, cocoa & honey palette from the Figma "v2 · Redesign" page, the illustrated bear (`assets/images/teddy/`), light + dark themes. All animations use Reanimated layout animations, which follow the phone's Reduce Motion setting.

## Not yet / placeholders

- **Teddy has one pose.** The licensed bear art is a single standing pose (plus a face crop for small spots), so mood poses look the same. `Teddy` still takes a `pose` prop, so more art or a Lottie version can drop in without touching screens.
- **No chime** on the thank-you moment yet — needs a bundled sound file + `expo-audio`.
- Affirmations are English-only for now (other languages fall back to English).
- Later versions (insights, packs/custom questions, premium, letters, music, memories, backup export) are not started.
