# Tech and architecture

v1 is a React Native (Expo) app with offline WatermelonDB, on Supabase serverless in Mumbai, plus a React admin panel. Watch apps come later.

## Goal and safety engine (v1 defaults)

Default goal = 35 ml per kg of body weight plus an activity amount, kept between 1,800 and 4,000 ml. All values live in admin engine settings and need nutritionist sign-off (SRS GOAL-01).

| Input | Rule |
| --- | --- |
| Base, age 18–55 | 35 ml per kg |
| Base, age 56+ | 30 ml per kg |
| Activity | Low +0 ml · Moderate +350 ml · High +700 ml |
| Gender | No separate adjustment. Weight covers most of the difference, and "prefer not to say" needs no special case. |
| Hot day (city's forecast high) | 35°C or more: +250 ml · 40°C or more: +500 ml. The app tells the user why. |
| Goal range | Minimum 1,800 ml, maximum 4,000 ml. The user can edit within this range (GOAL-03). |
| Health condition | No automatic increase, and a "Check your daily water amount with your doctor" note (GOAL-04) |
| Gentle pace note | More than 750 ml within a rolling 30 minutes: "Slow down a little" |
| Safety caution | More than 1,000 ml within a rolling hour, more than 2,000 ml within 3 hours, or more than 1.5 × goal in a day (LOG-05) |
| Sip size | Suggested size is goal ÷ number of slots, rounded to 10 ml. The user can set their own per bottle, 50 to 250 ml (SCH-03, changed). |

**Examples:** 70 kg, moderate activity: 2,450 + 350 = 2,800 ml, or 3,300 ml on a 40°C day. 55 kg, low activity: 1,930 ml.

30–35 ml per kg for healthy adults (25–30 for older adults) is a common rule of thumb in nutrition-support study material. The exact values are the nutritionist's call.

## Weather (automatic)

A scheduled job at 6:00 AM IST fetches each user city's forecast high once a day and applies the hot-day boost. No admin action is needed. Admins can change the thresholds and boost amounts, but never have to.

| Provider | Free tier | Commercial use on free tier | Decision |
| --- | --- | --- | --- |
| [OpenWeatherMap](https://openweathermap.org/price) | 60 calls/min, 1,000,000 calls/month. Current weather and a 5-day, 3-hourly forecast. | Not stated on the pricing page. Confirm before launch. | **Use** |
| [Open-Meteo](https://open-meteo.com/en/terms) | Under 10,000 calls/day | **No.** Free use is non-commercial only. | Paid fallback only |

- **Volume:** 1 call per city per day, cached. For example, 500 cities is about 15,000 calls a month.
- **If the provider is down:** keep the normal goal with no boost, and retry later (INT-02).

## Tech stack

One TypeScript codebase per surface. Supabase is the only backend, and there's no separate API server in v1.

| Layer | Choice | Notes |
| --- | --- | --- |
| Mobile app | React Native with Expo development builds (prebuild), TypeScript | Native modules are needed for NFC, app attestation and health sync. |
| NFC | `react-native-nfc-manager` | Reading on both platforms. Writing and locking for the in-house beta encoder. |
| Offline data | WatermelonDB (SQLite), synced through Supabase Postgres push/pull functions | Pending the week-one check. Fallback: PowerSync, or op-sqlite with custom sync. |
| Local reminders and push | Notifee for local reminders, plus Firebase Cloud Messaging and Apple Push Notification service | Rolling schedule because iOS allows only 64 scheduled local notifications |
| Health sync | Health Connect (Android) and HealthKit (iOS), write-only | INT-01 |
| App attestation | Apple App Attest and Google Play Integrity, through a small native module | Verified on the server in an Edge Function |
| Deep links | iOS Universal Links and Android App Links, plus Branch or AppsFlyer for deferred links | Firebase Dynamic Links is shut down |
| Database and sign-in | Supabase Postgres, Auth (phone OTP) and Storage, Mumbai region | Data stays in India (LEG-10) |
| SMS OTP | MSG91 or another Indian SMS provider registered for DLT, through the Supabase Auth SMS hook | Indian DLT rules |
| Server logic | Postgres functions (sync, sip logging, rate limits, points) plus Supabase Edge Functions pinned to `ap-south-1` | Edge Functions: 2 s CPU and 256 MB per request |
| Scheduled jobs | pg\_cron | Daily weather, streaks, inactivity alerts |
| Rate-limit windows | SQL sums over an indexed sips table | No Redis needed at 10,000–100,000 users |
| Store integration | Shopify Admin API and webhooks; Amazon SP-API where data is available | Order details are used when present, with a fallback otherwise |
| Weather | OpenWeatherMap free tier | See Weather |
| Admin panel | React + Vite, TanStack Query, TanStack Table, shadcn/ui, react-hook-form + zod | One shared data table and one form pattern, reused across all 13 modules. Privileged actions go through Edge Functions. |
| Monitoring | Sentry (crashes and errors) and PostHog (analytics) | NFR-16, SRS section 13 |
| Watch apps | Later phase, after the mobile app succeeds | Native Swift and Kotlin when built |

Every package goes through the supply-chain audit before it is installed.

## Architecture

| Part | What it does |
| --- | --- |
| Mobile app (React Native) | NFC read, offline sips in WatermelonDB, local reminders |
| Supabase Postgres functions | Sync, sip logging, rate limits, points, bottle ownership and moves |
| Supabase Edge Functions (Mumbai) | App attestation checks, SMS OTP hook, Shopify and weather calls |
| Web page on the tap domain | Opens when the app isn't installed and sends the user to the store |
| Admin panel (React) | Engine settings, bottles, flags, support actions |

The app works offline and syncs through Postgres functions. Edge Functions handle everything that talks to outside services. Without the app, the tag's link opens a web page that sends the user to the store.

## SRS changes

These decisions replace or extend SRS v1.0. Update the SRS to match.

| SRS item | SRS v1.0 says | Changed to |
| --- | --- | --- |
| 2.3 Account verification (Boldstuff user) | None if NFC data found | Phone OTP always. One OTP signs the user in and claims the bottle. |
| ACC-01 Login | Google, Apple or OTP | Phone OTP only in v1. Sign in with Apple isn't required because Google sign-in isn't offered. |
| ACC-03 / R-02 / R-03 Claim and gifts | Ask OTP on the linked mobile; first name only | First tap claims the bottle. Order details are used when available, with a fallback otherwise. The warranty claim checks the invoice. |
| 4.3 Transfer | Admin only, with reason | Instant, user-led: "Make it yours?" with no approval. The previous owner is notified and can take the bottle back. Support can flag a bottle to block moves. |
| ACC-02 Bottles | Multiple bottles per account | Confirmed: several bottles per user, one owner (one mobile number) per bottle, each with its own sip size |
| SCH-03 Sip size | Goal ÷ slots, fixed for the day | Suggested by the engine, set by the user per bottle (50 to 250 ml) |
| NFC-05 QR fallback | QR for phones without NFC | Dropped. NFC only. |
| NFC tag location | Not fixed | Front of the bottle body, below the label, under a printed NFC mark |
| 2.3 Tiers / R-05 | Bottle users get everything free; Free vs Plus split open | Basics free forever for bottle owners. Premium is a subscription, with a free period on every bottle. |
| LEG-02 Consent | No terms screen | One consent screen: 18+, Privacy and Terms, and an optional WhatsApp offers tick |
| NFC-03 Chip | NTAG 213 or higher | NTAG213 on-metal. NTAG 424 DNA is the upgrade path if taps ever earn rewards directly. |
| NFC-04 Locking | Permanently locked at the factory | Beta: encoded in-house and password-locked so tags can be rewritten. Launch: permanently locked. Supplier chosen after beta. |
| LOG-02 / LOG-03 Rapid taps | Two taps = two sips, never blocked, 10-minute friendly note | A repeat tap within 45 s is a duplicate and is dropped. Over-limit sips are saved and flagged, and earn no points. No real sip is ever lost. |
| LOG-05 Safety values | From the nutritionist | Defaults: one sip 50 to 250 ml; 500 ml in 10 minutes flagged; 750 ml in 30 minutes pace note; 1,000 ml in an hour, 2,000 ml in 3 hours or 1.5 × goal caution. Pending sign-off. |
| GOAL-01 Formula | Values set in admin, nutritionist approves | Defaults: 35/30 ml per kg plus activity, 1,800–4,000 ml. Pending sign-off. |
| GOAL-02 Hot day | Admin-set threshold and boost | Automatic daily weather fetch with default thresholds. Admin can override but doesn't have to. |
| R-06 Points | Rate to be set with finance | Points only for the daily goal and streaks, capped per day. Tap and manual sips are equal. |
| 2.4 Platforms | Watch companion apps in v1 | Watch apps deferred to after mobile success |
| 7.3 Offline logging | Synced when online | The server checks late sips by device time: no future times, nothing older than 48 hours. |

## Data changes for version 3

| Item | Change |
| --- | --- |
| Bottle | One current owner. Stores its own sip size, sales channel (Amazon, Shopify, corporate) and warranty dates. |
| Ownership history | A record of every move: from, to, time. Used for the owner notice, "Take it back?" and support. |
| Premium entitlement | A ledger of free months granted (which bottle, why, how many) and paid periods. Months add up. |
| Consent | Stores the optional WhatsApp offers choice separately, with its date |
| Support flag | A bottle can be flagged lost or stolen, which blocks moves |

## Week-one checks before committing

Run each check in a small throwaway app. A failure switches to the listed fallback.

- [ ] **WatermelonDB on the current Expo SDK** with the New Architecture: build, offline write, push/pull sync with Supabase. Last stable release is v0.28.0 (April 2025). Fallback: PowerSync, or op-sqlite with custom sync.
- [ ] **App Attest and Play Integrity checks inside a Supabase Edge Function** within the 2 s CPU limit. Fallback: a small Node service only for attestation.
- [ ] **NFC on beta tags:** read from closed and open app, plus write, verify and password-lock from the encoder screen, on 5 or more phones.
- [ ] **Deferred deep link** keeps the bottle ID through install on iOS and Android.
- [ ] **Commercial terms of the OpenWeatherMap free tier** confirmed in writing.

## Sources

- [Open-Meteo terms](https://open-meteo.com/en/terms) and [OpenWeatherMap pricing](https://openweathermap.org/price)
- [Supabase Edge Functions limits](https://supabase.com/docs/guides/functions/limits) and [regional invocation](https://supabase.com/docs/guides/functions/regional-invocation)
- [Supabase blog: offline-first React Native with WatermelonDB](https://supabase.com/blog/react-native-offline-first-watermelon-db) (October 2023)
- [WatermelonDB repository](https://github.com/Nozbe/WatermelonDB) and [tags](https://github.com/Nozbe/WatermelonDB/tags)
- [StorageBenchmark](https://github.com/mrousavy/StorageBenchmark). Measures 1,000 single-key reads on a debug build, not queries or sync.
- [Nutrition-support study guide on fluid requirements](https://open-exam-prep.com/study-guides/cnsc-nutrition-support/chapter-06-enteral-formulation-regimen-administration/free-water-flushes-hydration) (secondary source, from search results)
