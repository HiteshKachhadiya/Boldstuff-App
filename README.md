# Hydration Care by Boldstuff

The Hydration Care app (React Native + Expo, Supabase, admin panel) with its product documents and clickable mockups.

## Folders

```
apps/mobile/       The app: Expo 58, Expo Router, Unistyles 3
apps/admin/        Admin panel: React + Vite (shadcn/ui to come)
packages/shared/   Types and logic shared by the app, admin and Supabase functions (@hc/shared)
supabase/          Database migrations and Edge Functions
docs/              Product, business, founder and planning documents
design/mockups/    Clickable HTML mockups
```

## Running the app

Needs Node 24 (see `.nvmrc`) and pnpm 11.

```
pnpm install            # see "Adding packages" first
pnpm mobile             # Metro for the mobile app (needs a dev build on the phone)
pnpm --filter @hc/mobile android   # build and run on a connected Android phone
pnpm --filter @hc/mobile ios       # build and run on the iOS simulator
pnpm admin              # admin panel at http://localhost:5173
```

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm format:check`.

### Adding packages

`pnpm-workspace.yaml` blocks any version published in the last 3 days and blocks install scripts. Before adding a package, audit it: check its maintainers and install scripts, run `pnpm install --lockfile-only`, then `pnpm audit` and `osv-scanner scan --lockfile pnpm-lock.yaml`, and only then install.

## Documents

Open any `.html` file in a browser.

| File | What it is |
| --- | --- |
| `docs/product/PRD-Single-NFC-Tag-v3.html` | PRD version 3, with the Tech and architecture tab |
| `docs/product/business-rules.html` | Business rules (18 Nov) |
| `docs/product/first-tap-flowchart.html` | The bottle tap flowchart (needs internet once, to load the chart library) |
| `docs/product/Hydration Care SRS v1.0.pdf` | The original SRS |
| `docs/product/PRD-Single-NFC-Tag.docx`, `PRD-Tech-and-Architecture.docx` | PRD version 2 exports (out of date; the tech stack in them is replaced) |
| `docs/business/boldstuff-strategy-v2.html` | Strategy |
| `docs/business/boldstuff-subscription-growth-plan.html` | Subscription and growth plan |
| `docs/founder/founder-approval-final-mockup.html` | All 105 rules of the final mockup, with status |
| `docs/founder/founder-decisions.html` | The 31 questions for the founder |
| `docs/founder/founder-answers.html` | The founder's answers (3 Dec 2026) and follow-ups |
| `docs/planning/app-milestones.html` | 13 milestones to launch, with tick boxes |
| `docs/research/water-intake-research-report.html` | Water intake research: source for every fact and tip in the app |
| `design/mockups/hydration-care-final.html` | Final mockup: 51 screens |
| `design/mockups/hydration-care-mockup.html` | Full app mockup: 50 screens, 3 themes |
| `design/mockups/hydration-care-nfc-flow.html` | Tap-flow mockup: 21 screens |
| `design/mockups/hydration-care-phase2-reminders.html` | Phase 2: reminders and daily plan |

## Changing the PRD

The PRD page is generated. Do not edit `docs/product/PRD-Single-NFC-Tag-v3.html` by hand.

1. Add the change to `docs/product/prd-source/build_prd.py`.
2. Run `python3 docs/product/prd-source/build_prd.py`.

It needs only Python 3, with no packages to install.
