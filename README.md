# Hug Notes

A private daily journal where Teddy guides you through a short evening check-in.
Built with Expo (SDK 58) + Expo Router. Everything is stored on the phone (AsyncStorage); no account, no server.

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go
npx expo start --web    # or try it in a browser
```

Build an APK: `npx eas-cli@latest build -p android --profile preview` (needs a free Expo account).

## What's in Version 1

| Feature | Where |
| --- | --- |
| Splash wave (Teddy scales in, waves twice) | `src/components/Splash.tsx` |
| Onboarding: name → language → reminder time | `src/app/onboarding.tsx` |
| Home: greeting, daily affirmation, streak, big date card | `src/app/home.tsx` |
| Daily form: 9 questions, Q1–8 shuffled per day (stable all day), Q9 last, skip any, auto-save | `src/app/checkin.tsx`, `src/lib/questions.ts` |
| Day rating (Best / Good / Bad) with background tint | `src/app/checkin.tsx` |
| Thank-you moment (dim, Teddy mood pose, message) | `src/app/checkin.tsx` |
| Calendar with green ticks, rating dots, filters, self-drawing tick | `src/app/calendar.tsx` |
| Entry view + edit past days | `src/app/entry/[date].tsx` |
| Streak (computed from saved dates) | `src/lib/dates.ts` |
| 60 affirmations, one per day | `src/lib/affirmations.ts` |
| Single daily reminder (expo-notifications) | `src/lib/reminders.ts` |
| Teddy menu (top-right, pose rotates every 3 min) | `src/components/TeddyMenu.tsx` |
| Settings: name, language, theme, reminder, delete all | `src/app/settings.tsx` |
| Languages: en, es, fr, pt — one file each | `src/locales/*.json` |

All animations use Reanimated layout animations, which follow the phone's Reduce Motion setting.

## Not yet / placeholders

- **Teddy is an SVG drawing**, not the illustrated Lottie file from the spec. `Teddy` takes a `pose` prop, so a Lottie version can replace it without touching screens.
- **No chime** on the thank-you moment yet — needs a bundled sound file + `expo-audio`.
- Affirmations are English-only for now (other languages fall back to English).
- Later versions (breathing, insights, packs/custom questions, premium, letters, music, memories, backup export) are not started.
