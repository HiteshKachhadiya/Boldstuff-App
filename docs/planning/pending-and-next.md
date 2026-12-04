# Hydration Care: waiting on you, and what's next

Updated 4 Dec 2026. Branch `app-dev`, last commit `5692563`.

## 1. Waiting on you

### Accounts to create (company email, not a personal one)

| # | What | Why it's needed | Cost | Unblocks |
|---|---|---|---|---|
| 1 | **Supabase**: organisation with Hitesh as a member, then 2 Free projects in **Mumbai**: `hydration-care-dev` and `hydration-care-test` | Database, sign-in and server code | Free | Offline sip upload check, settings in the database, all features |
| 2 | **Apple Developer** account | Installing on iPhones, TestFlight, App Store | $99 a year | iPhone dev build, App Attest check |
| 3 | **Google Play Console** account | Play Store and the Play Integrity check | $25 one-time | Play Integrity check, store testing |
| 4 | **Cloudflare** account | Hosting the admin panel behind Cloudflare Access sign-in | Free | Admin panel online |
| 5 | **Sentry** account | Crash reports | Free tier | Sentry setup |
| 6 | **PostHog** account (also pick the data region, see 3.4) | Analytics | Free tier | PostHog setup |

Apple and Google take a few days to approve, so start those two first.

### Access and hardware

| # | What | Unblocks |
|---|---|---|
| 7 | Run `! supabase login` in this session once item 1 exists, then send me the dev project's **ref** and **publishable key**. Never send the database password or the `service_role` key. | Linking the repo to Supabase |
| 8 | An **iPhone** connected to this Mac with a cable | Milestone 0 "dev build on 1 iPhone" |
| 9 | **Shopflo**: merchant dashboard access, or their developer docs and a contact | Check: Shopflo checkout opens in the app and returns |

### Founder decisions

| # | Question | Status |
|---|---|---|
| 10 | How far store subscription prices can change from our admin (App Store and Play Store rules) | You're discussing it with the founder |
| 11 | Which admin items that take a lot of extra effort make the launch (I'll prepare the list, see 2.3) | Needs the list first |
| 12 | Amazon Seller Support written OK for the app-only brochure, before printing | Founder to request |

### Small yes/no for you

| # | Question |
|---|---|
| 13 | Bring `main` up to date with `app-dev` (`main` is still at `7cbf003`)? |

## 2. What's next (I can do these without you)

1. **Supabase migrations, ready to run**: `profiles`, `sip_logs` and `settings` / `feature_tiers` / `admin_changes` tables with row-level security, tested on a local database (needs Docker Desktop open). They go live as soon as item 1 exists.
2. **App reads settings and Free/Premium switches** (milestone 1): cached on the phone, one shared "is this feature unlocked?" check, locked features shown blurred with an upgrade button. Works against the stand-in until Supabase.
3. **List of heavy admin items** for the founder (milestone 1 task, feeds decision 11).

Progress is ticked in `app-milestones.html` as each task finishes (green = done, blue = part done).

## 3. Our own decisions (dev side, no rush)

| # | Decision | When it's needed |
|---|---|---|
| 3.1 | Production hosting: Supabase Pro or our own VPS | Before launch |
| 3.2 | Testing: Jest + Maestro (suggested, not confirmed) | Before the first feature milestone ends |
| 3.3 | Home-screen widget approach | Milestone 10 |
| 3.4 | PostHog data region (EU or US) | When creating the account |
| 3.5 | EAS Build: deferred; set up when the app first goes on someone else's phone or an iPhone | Before the first shared test build |

## 4. Milestone 0 status

| Task | Status |
|---|---|
| UI bake-off | Done: Unistyles 3 + own components |
| Monorepo (pnpm) | Done |
| Design tokens and base components | Done |
| Navigation skeleton (5 tabs, all screens) | Done: 56 routes |
| Admin panel skeleton | Done locally; Cloudflare hosting waits on item 4 |
| Offline sip queue | Phone side done and tested; Supabase upload waits on item 1 |
| Dev build on Android | Done (Galaxy A50s) |
| Dev build on iPhone | Waits on items 2 and 8 |
| Supabase dev and test projects | Waits on items 1 and 7 |
| Sentry and PostHog | Waits on items 5 and 6 |
| EAS Build | Deferred (3.5) |
| Check: App Attest / Play Integrity | Waits on items 1, 2 and 3 |
| Check: Shopflo checkout | Waits on item 9 |
| Check: store price rules | Waits on decision 10 |
