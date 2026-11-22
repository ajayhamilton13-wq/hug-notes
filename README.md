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
| Teddy menu (Home, My Days, Breathing, Settings; pose rotates every 3 min) | `src/components/TeddyMenu.tsx` |
| Settings: name, language, theme, reminder, delete all | `src/app/settings.tsx` |
| Languages: en, es, fr, pt — one file each | `src/locales/*.json` |

Design: Nunito font, warm cream/honey palette, light + dark themes. All animations use Reanimated layout animations, which follow the phone's Reduce Motion setting.

## Not yet / placeholders

- **Teddy is an SVG drawing**, not the illustrated Lottie file from the spec. `Teddy` takes a `pose` prop, so a Lottie version can replace it without touching screens.
- **No chime** on the thank-you moment yet — needs a bundled sound file + `expo-audio`.
- Affirmations are English-only for now (other languages fall back to English).
- Later versions (insights, packs/custom questions, premium, letters, music, memories, backup export) are not started.
