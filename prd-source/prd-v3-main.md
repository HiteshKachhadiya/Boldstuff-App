# PRD – Single NFC Tag: Warranty, Registration & Sip Logging

Version 3 · 17 Nov 2026 · Akshar Bhuvan

## What changed in version 3

| Topic | Version 2 | Version 3 |
| --- | --- | --- |
| Passing a bottle on | "Request transfer" with owner approval, or "I gifted this" | Instant. One question, "Make it yours?". No approval. The previous owner is told and can take it back. |
| Bottles per user | Not stated | One user can own several bottles. Each bottle has one owner (one mobile number) at a time. |
| Sip size | Goal ÷ slots, fixed | Set by the user, per bottle, 50 to 250 ml |
| Tag placement | Cap or base, to be tested | Front of the bottle body, just below the label, under a printed NFC mark |
| QR fallback | Recommended fallback | Dropped. NFC only. |
| Before the tap | Not covered | The app shows a neutral placeholder bottle. The real model shows after the tag is read. |
| OTP on taps | Implied | A signed-in user is never asked for an OTP |
| Premium | Not covered | Basics free forever for bottle owners. Every bottle starts a free Premium period. |
| Consent | 18+ and terms | Plus an optional "offers on WhatsApp" tick |
| Name shown to a non-owner | Masked initial | Owner's first name |
| Prototypes | Screens only | Both mockups are fully clickable: every button works and taps are routed as in the flowchart |
| Myth or Fact | Not covered | A daily card: guess Myth or Fact, then the card flips to show the answer. Today's card is free; the library is Premium. |

The full tap flowchart is in `first-tap-flowchart.html`. The subscription plan is in `boldstuff-subscription-growth-plan.html`.

## Verdict and decisions

**Yes, one NFC tag can do warranty activation, app registration and sip logging.** The tag stores one fixed link. The server decides the action from the bottle's state and who is tapping.

**Decisions so far (v3):**

| Topic | Decision |
| --- | --- |
| Tag chip | NTAG213 on-metal, permanently locked after writing |
| Why not NTAG 424 DNA | Manual sip logging exists and points are capped per day, so faking taps gains nothing. 424 stays an upgrade path. |
| Anti-fraud | Server rules: owner check, device binding, app attestation (Apple App Attest, Google Play Integrity) and sip rate limits |
| Rewards | Points only for hitting the daily goal or streaks, capped per day. Tap and manual sips count the same. |
| Sign-in and claim | Phone OTP sign-in. The first tap claims the bottle and activates the warranty, with no extra step. |
| Warranty start | Invoice or order date, checked when a warranty claim is filed. With no matching order, it starts on the claim date until an invoice is added. |
| Gifts and passing on | Recipient taps first and owns it. If the bottle is already with another account: one question, "Make it yours?", and it moves instantly with no approval. The previous owner is told and can take it back by tapping. |
| Tag placement | Front of the bottle body, just below the label, under a printed NFC mark. The exact spot per model is confirmed in beta. |
| Bottles per user | One user can own several bottles. Each bottle is linked to one mobile number at a time. |
| Sip size | Set by the user, per bottle (50 to 250 ml). The suggested size is goal ÷ slots. |
| OTP on taps | A signed-in user never sees an OTP. It is asked only at first sign-in, on a new phone, or after a reinstall or logout. |
| Premium | Basics are free forever for bottle owners. Every bottle starts a free Premium period (see Premium and free periods). |
| QR | No QR. NFC only. |

**Also decided:** the tag has 2 purposes only (warranty and registration, sip logging). Warranty is 1 year from the order or invoice date. Phone is mandatory at Shopify checkout. Store order details are used when available, with a fallback otherwise. No bulk tag order before beta results. Beta tags are encoded in-house.

Goal engine, tech stack, architecture and the SRS changes are in Tech & architecture.

## Goals and success metrics

**Goals**

- One tag per bottle. No QR sticker or second chip.
- First tap: sign in, claim and activate the warranty in under 60 seconds, with no step beyond the phone OTP.
- Daily tap: log a sip in two taps or fewer, with no typing.
- No user ever gets more points by faking taps than by drinking honestly.
- Passing a bottle to someone else takes one tap for the new person and nothing for the previous owner.

**Non-goals (v1)**

- Measuring how much water is actually in the bottle. That needs a smart cap with sensors, not NFC.
- Proving that a tap came from the physical bottle. A plain NTAG213 tag can't prove this; server rules limit the damage instead.

**Success metrics**

| Metric | Target |
| --- | --- |
| First-tap read success on the bottle | 95% or more of first attempts |
| Users who finish onboarding after the first tap | 80% or more |
| Bottles warranty-activated within 7 days of delivery | 60% or more |
| Sips logged by tap vs manual entry | 70% or more by tap |
| Points earned beyond the daily cap | 0 |

These targets are proposals to confirm.

## R&D findings from the source of truth

Phones only read a link from the tag. All the smart behaviour has to live in our app and server.

| # | Finding | Impact on us | Source |
| --- | --- | --- | --- |
| 1 | iPhone XS and later read tags in the background, with no app open. They read only the first URI record, and only universal links or http/https, not custom schemes. | The tag must hold one https universal link. | [Apple: background tag reading](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading) |
| 2 | On iPhone, each tap shows a notification. The app opens only after the user taps it, and a locked phone must be unlocked first. With no app installed, the link opens in Safari. | A sip on iPhone takes two taps: bottle, then notification. A web fallback page is required. | [Apple](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading) |
| 3 | iPhone background reading is off while Wallet or the camera is in use, in airplane mode, or before the first unlock after a restart. | Show "Tap didn't work? Log manually" in the app. | [Apple](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading) |
| 4 | Android reads tags only while the screen is unlocked. | Same: unlock, then tap. | [Android NFC basics](https://developer.android.com/develop/connectivity/nfc/nfc) |
| 5 | From Android 16, an https tag fires a normal link intent, so App Links must be verified for the app to open. From Android 17, the phone first shows an "open link" notification the user must tap. | Android becomes two taps, like iPhone. Android 17 must be tested before launch. | [Android NFC basics](https://developer.android.com/develop/connectivity/nfc/nfc) |
| 6 | Android 16 asks the user to allow an app's first NFC launch, and the user can block it. | Explain this in onboarding. Use the platform API to check it and ask the user again if blocked. | [Android NFC basics](https://developer.android.com/develop/connectivity/nfc/nfc) |
| 7 | When our app is already open, it can read the tag directly. On Android this is instant. On iPhone the user taps "Scan" first. | Fastest sip path: an in-app "Tap bottle" button. | [Android NFC basics](https://developer.android.com/develop/connectivity/nfc/nfc) |
| 8 | NXP NTAG 424 DNA runs an AES-128 SUN check on every read, inside a normal NDEF read. It has a 256-byte NDEF file and an originality signature. | Every tap gives a unique, verifiable link. Fake and copied tags are rejected. | [NXP NTAG 424 DNA](https://www.nxp.com/products/NTAG424DNA) |
| 9 | Metal wastes the reader's field as heat. On-metal tags use a ferrite layer to isolate the field, at some cost to read range. | Use an on-metal tag, or place the tag in a plastic or silicone part. | [Avery Dennison: Block On-Metal](https://rfid.averydennison.com/en/home/news-insights/press-releases/smartrac-launches-block-on-metal-nfc-tags-with-excellent-performance-on-metallic-objects.html) |

**Additional findings (v2)**

| # | Finding | Impact on us | Source |
| --- | --- | --- | --- |
| 10 | NTAG213 has permanent, irreversible lock bits, a UID mirror, an NFC counter mirror, an ECC originality signature and 32-bit password protection. The page does not describe any per-tap cryptographic signing. | Lock every tag at the factory. Its link can be copied, so the server must not trust the link alone. | [NXP NTAG213/215/216](https://www.nxp.com/products/NTAG213_215_216) |
| 11 | Apple App Attest lets our server verify that a request comes from a genuine copy of our app on a genuine Apple device. Some devices don't support it and need a fallback. | Only count sips sent by the real app. A copied link opened in a browser logs nothing. | [Apple App Attest](https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity) |
| 12 | Google Play Integrity tells the server whether the app is unmodified, installed from Play, and on a certified device. Google advises using it as one signal among several, not the only check. | Same use as App Attest on Android, with tiered handling instead of a hard block. | [Google Play Integrity](https://developer.android.com/google/play/integrity/overview) |
| 13 | Seller-forum search results (secondary, unverified) quote Amazon policy that buyer phone numbers may be used only for delivery. | We can't match Amazon buyers by phone, so the claim can't depend on an order match. Confirm in Seller Central. | [Amazon seller forum](https://sellercentral-europe.amazon.com/seller-forums/discussions/t/65b5b75e475fc6e614fbd895ab5c1b1d) |
| 14 | Retail prices in India seen on 2026-11-04: NTAG213 anti-metal at Rs 283.90 for 10 (about Rs 28 each), NTAG 424 DNA at Rs 3,242 for 5 (about Rs 650 each, imported). | NTAG213 is far cheaper. Bulk factory quotes will be lower for both. | Amazon.in listings (screenshots shared by the team) |

## Recommended tag and hardware spec

Recommended: an NTAG213 on-metal tag, written and permanently locked at the factory, placed on the front of the bottle body under a printed NFC mark.

| Item | Spec | Why |
| --- | --- | --- |
| Chip | NXP NTAG213, on-metal (ferrite-backed) version | About Rs 28 retail vs about Rs 650 for NTAG 424 DNA. Server rules cover the security gap. |
| Format | NFC Forum Type 2, NDEF with one https URI record | Readable on iPhone XS+ and Android without our app |
| Link | `https://tap.boldstuff.in/b/<bottle-id>`, a random ID that can't be guessed (not a serial number) | Stops people guessing other bottles' links |
| Locking | Beta: encoded in-house and password-locked so tags can be rewritten. Launch: permanent lock bits, verified read-only on the production line. The launch supplier is chosen after beta. | Listings sell these as "rewritable". Unlocked tags can be overwritten with a scam link using a free app. |
| Placement | On the front of the body, just below the label (mid-front on models without a label). On-metal tag only, so the ferrite layer sits between the tag and the steel. Confirm the exact spot per model in the Prototype test. | Stainless steel blocks a normal tag. Read range on a curved wall is usually shorter than on a flat surface. |
| Durability | Potted or overmolded, dishwasher-safe | Survives washing and drops |
| Marking | A printed NFC mark with "TAP HERE" on the tap spot. Use a generic contactless symbol, or license the NFC Forum N-Mark. | People know where to tap |
| Upgrade path | NTAG 424 DNA if rewards ever pay per tap | Signs every tap, so taps can't be faked |

**Prototype test (when the app is ready):** at least 20 phones (iPhone XS to latest, plus Samsung, Pixel, Xiaomi, OnePlus, Vivo), 50 taps each, on the chosen spot of every bottle model. Pass mark: 95% read on the first attempt.

## How one tag serves every purpose

The tag never changes. The server decides every action, so the link alone is worth nothing.

**Link on the tag** (fixed, locked):

```
https://tap.boldstuff.in/b/<random-bottle-id>
```

**Server steps on every tap**

1. **No app or not signed in** (browser opened the link): show the web page with "Open app" or "Install" and product info. Log nothing.
2. **App request:** check the App Attest or Play Integrity token and the device registered to this account. If the check fails, treat it as low trust: save the event, award no points.
3. **Look up the bottle and route by state:**

| Bottle state | Who taps | Action |
| --- | --- | --- |
| Unclaimed | Signed-in user | Add the bottle to their account in one tap, with no OTP. Start its warranty and add its free Premium months. |
| Unclaimed | New user | Phone OTP sign-in, then claim. One OTP does both. |
| Claimed | Owner | Log a sip, then apply the rate limits (below) |
| Claimed | Someone else (signed in, or right after OTP) | "This bottle is with Rahul. Make it yours?" Yes: the bottle moves instantly, the warranty continues with the same dates, and the previous owner is notified. Not now: nothing changes on the bottle and its owner hears nothing. The person can use the app without a bottle. No sip either way. |
| Claimed | The owner, signing in again (new phone, reinstall, or after logging out) | "Welcome back": history, streak, points, warranty and Premium are restored. Straight to Home, with no consent or setup again. No sip. |
| Claimed, then moved | The previous owner | "Now with Priya. Take it back?" Yes: the bottle returns and that tap is logged as a sip. Not now: nothing changes and no sip is logged. |
| Flagged by support (lost or stolen) | Anyone | Show status. Block moves. |

**Sip rate limits (beta defaults, to tune in beta)**

| Rule | Limit | Save event | Points | User sees |
| --- | --- | --- | --- | --- |
| Gap between taps | 45 seconds | No (duplicate) | No | Friendly "Already logged" note |
| One sip | 50 to 250 ml | n/a | n/a | The size picker stops at 250 ml |
| 10-minute window | 500 ml | Yes, flagged | No for flagged | Nothing |
| 30-minute window | 750 ml | Yes, flagged | No for flagged | Gentle note: "Small, steady sips work better" |
| 60-minute window | 1,000 ml | Yes, flagged | No for flagged | Safety caution |
| 3-hour window | 2,000 ml | Yes, flagged | No for flagged | Stronger caution: stop for a while |
| 24-hour window | 1.5 × daily goal | Yes, flagged | No for flagged | Daily limit message |

- Use rolling windows, not clock hours. Store times in UTC.
- Apply limits per user and per bottle, on the server. Admins can change values without an app release.
- Users with a doctor-set fluid limit use those settings instead of the defaults.
- Never delete a genuine sip because a limit was crossed. Keep it and flag it for review.
- A tap is not proof of volume. It records one sip of the size the user set for that bottle (50 to 250 ml).

**Why these values**

- **One sip, 50 to 250 ml:** 250 ml is about one glass, a comfortable amount to drink at once. 50 ml is a few mouthfuls, which suits older users and small sippers.
- **10 minutes, 500 ml:** two full sips. Drinking this much after exercise or with a meal is normal, so nothing is shown. More than this in 10 minutes is gulping.
- **30 minutes, 750 ml:** the point to suggest slowing down.
- **60 minutes, 1,000 ml:** healthy kidneys clear roughly 0.6 to 1.0 litre of water an hour. This is my arithmetic from the 15 to 25 litres a day given in the sources below.
- **3 hours, 2,000 ml:** one fast hour is not the danger. Drinking above what the kidneys clear for several hours is what dilutes blood sodium.
- **Day, 1.5 × goal:** unchanged.

These are product safeguards for healthy adults, not medical limits. They need the nutritionist's sign-off. Users with a doctor-set fluid limit use that instead.

**Offline sips** are checked by device time when they sync. Times in the future, or more than 48 hours old, are rejected.

## Flows

The full chart, covering every tap, is in `first-tap-flowchart.html`. The two main paths are below. The same tag drives both.

**Flow A: first tap (sign-in, claim and warranty in one step)**

1. The buyer unboxes the bottle and taps the NFC mark on its front. Until the tag is read, the app shows a neutral placeholder bottle, because it can't know the model yet.
2. No app: the web page shows the bottle and "Install to activate your warranty". After install, the app opens straight to the claim screen (deferred deep link).
3. Enter the phone number and the OTP. This signs the user in and claims the bottle in one step.
4. Accept consent and confirm age 18+. An optional, unticked "offers on WhatsApp" box sits below.
5. Show "Warranty active ✓, valid 1 year from purchase". If the phone matches a Shopify order, also show "Order #... found". Free Premium starts here with no card: 6 months for a Shopify order, 3 months otherwise, 12 for a corporate gift.
6. Continue to the hydration profile, then the goal plan, then Home.

No order matching is required, and nothing asks for an invoice at this point. Every screen moves the user forward.

**Flow B: daily sip**

1. The owner drinks and taps the bottle on an unlocked phone. They are already signed in, so there is no mobile number or OTP step.
2. Tap the notification (iPhone and Android 17+), or the app opens directly (older Android).
3. The app sends the tap with its attestation token. The server logs one sip and applies the limits.
4. Haptic, Undo toast, and the ring fills. When the app is already open, "Tap bottle" gives a one-step read.

**Edge flows**

- **Gift, untouched:** the recipient taps first and owns it. Nothing special is needed.
- **Gift or passed on, already claimed:** the new person sees "This bottle is with Rahul. Make it yours?". One tap moves it. The warranty continues with the same dates, and they get 1 month of Premium. No approval and no waiting.
- **Previous owner:** gets a notice ("Your bottle is now with Priya"). They keep their history, points and streak, and get 1 extra Premium month and a next-bottle offer. If they tap the bottle later, they see "Take it back?".
- **Another bottle:** a signed-in user taps an unclaimed bottle and it is added in one tap, with its own warranty, sip size and free Premium months.
- **Same person, new phone:** after the code, the server sees the bottle is already linked to this number and shows "Welcome back". Nothing is claimed or moved, and they go straight to Home.
- **"Not now" to "Make it yours?":** the person sees "No bottle, no problem". They can add water by hand, get 7 days of Premium, and see a link to buy their own bottle (tap-to-log and 6 months of Premium).
- **Not a genuine tag:** "We couldn't verify this bottle". Track by hand, or buy a genuine bottle on boldstuff.in.
- **Warranty claim:** the user files a claim in the app and uploads the invoice. Support checks it against the order date.
- **Failed read:** after 2 failed attempts, show placement tips and offer manual log.

## Screens in the mockup

The tap-flow mockup (`hydration-care-nfc-flow.html`) has 21 screens. Every box in the flowchart has one. Screens 1 to 8 are final.

| # | Screen | What it shows | Flowchart step |
| --- | --- | --- | --- |
| 1 | Splash | Water rises around the bottle, then the app name | Start |
| 2 | Hold phone to bottle | Placeholder bottle with the NFC mark; the phone taps it in a loop | Person taps the NFC mark |
| 3 | No app: web page | "Activate your 1-year warranty", with a store button | App installed? No |
| 4 | Bottle found | The real model, the green VERIFIED seal on the bottle, a "Genuine" stamp and party poppers | Genuine tag? Yes |
| 5 | Enter mobile | Mobile number | Enter mobile number |
| 6 | Verify code | The code fills itself in from the SMS | OTP |
| 7 | Claimed + warranty | "It's yours", the warranty certificate and free Premium | Nobody yet |
| 8 | Consent + 18+ | What is collected and why; 18+, terms, and the optional WhatsApp tick | Consent |
| 9 | How tapping works | "One tap = one sip", with a link to change the sip size | How tapping works |
| 10 | Home: tap to log | Water globe, tap to log, add by hand, sip size, today's Myth or Fact | Home / Sip logged |
| 11 | Welcome back (same number) | History, streak, warranty and Premium restored; straight to Home | This same number |
| 12 | Make it yours? | "This bottle is with Rahul", the warranty that comes with it, 1 month Premium | Another account |
| 13 | It's yours (passed-on bottle) | Certificate with the original dates and "Passed on by Rahul"; 1 month Premium | Bottle moves to you |
| 14 | Not now: no bottle | "No bottle, no problem", 7 days Premium, a link to buy a bottle | Not now |
| 15 | Previous owner: bottle moved | "Your bottle is now with Priya", +1 Premium month, next-bottle offer | Previous user gets a notice |
| 16 | Previous owner taps again | "Take it back?" | If they tap the bottle later |
| 17 | Another bottle: one tap | New bottle added with no OTP; its own warranty, Premium months and sip size | Signed in, nobody yet |
| 18 | Myth or Fact | Guess, then the card flips to MYTH or FACT with a one-line reason (see Myth or Fact) | Not in the chart |
| 19 | Free period ending | The yearly plan at ₹1,499, about two weeks before free Premium ends | Offer the yearly plan |
| 20 | Not a genuine tag | "Couldn't verify", track by hand, buy a genuine bottle | Genuine tag? No |
| 21 | Warranty claim | Reason, invoice upload, submit | Not in the chart |

- "Sip logged" has no screen of its own: it is Home after a tap.
- The two answers to "Take it back?" lead to Home, with the sip logged or with a "Nothing changed" message.
- "Verify code" leads to screen 7, 11 or 12, depending on who has the bottle. Set this with the "This bottle is" switch in the panel.
- The full app mockup (`hydration-care-mockup.html`) has 50 screens and follows the same rules, with a "Tapped bottle is" switch.

## How the working prototypes behave

Every button and link in both mockups does something, and each tap is routed the way the server would route it.

**Where a tap leads**

| The bottle is | Not signed in | Signed in |
| --- | --- | --- |
| New | Bottle found → mobile → code → It's yours → consent → How tapping works → Home | Added in one tap, no code |
| Mine | Bottle found → mobile → code → Welcome back → Home | Sip logged |
| With someone else | Bottle found → mobile → code → Make it yours? | Make it yours? |
| Not genuine | Couldn't verify | Couldn't verify |

With the app not installed, any tap opens the web page first. After install, the same route continues.

**Rules the prototypes now show**

| Area | Behaviour |
| --- | --- |
| Mobile number | "Send code" is refused unless the number has 10 digits |
| Name | The name entered after claiming is used on Home |
| "Not now" to "Make it yours?" | A person with no bottle goes to the no-bottle path. A person who already owns a bottle goes back to Home, and nothing changes. |
| No bottle | "How tapping works" is skipped. Home shows a placeholder bottle and a "Get a bottle" link. Tapping any bottle is routed like a first tap. |
| Not genuine, not signed in | "Track by hand" asks for the mobile number and code, then goes to consent and Home with no bottle |
| Bottle moved | The bottle leaves the previous owner's Home. Their next tap asks "Take it back?". |
| Removing a sip | Each logged sip can be removed, with Undo. In History, sips from today and yesterday can be deleted; older days are read-only. |
| Warranty claim | Reason and invoice are required, a note and up to 4 photos are optional. After sending: a claim number, "In review", and "Withdraw claim". |
| Premium | "Continue with Premium" opens the store's payment sheet. After paying, the app shows the plan and its renewal date, with "Cancel subscription". |
| Support | A short form (mobile number and what went wrong) returns a ticket number |
| Privacy | Privacy Policy and Terms open a summary. "Download my data" saves a file. "Delete account" asks for confirmation, then signs the user out. |
| Shop links | Open boldstuff.in |
| Sharing a Myth or Fact card | Uses the phone's share sheet |

Payment, support tickets, claim numbers and the invoice are simulated in the prototypes. The help answers and the policy summary are drafts.

## iOS vs Android behaviour

On both platforms, plan for two taps to log a sip from outside the app, and one tap from inside it.

| Situation | iPhone (XS+) | Android 15 and older | Android 16 | Android 17+ |
| --- | --- | --- | --- | --- |
| App closed, phone unlocked | Notification, then tap it to open the app and log | App opens directly via an NDEF filter and logs | App opens via a verified App Link | "Open link" notification, then tap it |
| App open on Home | Tap "Tap bottle", then the system Scan sheet | Instant read, haptic, logged | Same | Same |
| App not installed | Safari opens the web page, which prompts install or claim | Browser, or Play Store via AAR | Browser | Notification, then browser |
| Phone locked | Asks to unlock first | No read | No read | No read |
| Older iPhone (7–X) | No background read; in-app scan only | n/a | n/a | n/a |

**Design rules**

- Every sip screen keeps a manual "+1 sip" button as a fallback.
- The sip is confirmed with a haptic and a toast that has Undo.
- Optional for power users on iPhone: a Shortcuts NFC automation can log with one tap. This needs a setup guide.

## Security and anti-fraud

The tag's link can be copied. Security comes from the server, not the chip.

| Threat | Control |
| --- | --- |
| Copied link opened in a browser or script | Sips count only from our app with a valid App Attest or Play Integrity token and a registered device |
| Tag overwritten with a scam link | Permanent lock bits set at the factory and checked on the production line |
| Fake sips for points | Points only for the daily goal or streaks, capped per day. Manual and tap sips are equal, so faking gains nothing. |
| Tap spam or double reads | 45-second gap plus rolling 10-minute, 30-minute, 60-minute, 3-hour and daily limits. Over-limit sips are flagged with no points. |
| Someone else taps an owned bottle | Owner check: no sip is logged for them. They see only the owner's first name and "Make it yours?". A move needs a signed-in account with a verified mobile number and one confirmation. The owner is notified at once and can take it back by tapping. |
| Someone takes a bottle that isn't theirs | The owner is notified of every move and can take it back with one tap. Support can flag a bottle as lost or stolen, which blocks moves. The warranty claim needs the invoice. |
| Guessing other bottles' links | A random, non-sequential bottle ID in the link |
| Rooted or emulated devices | Tiered handling: allow logging, withhold points, flag for review (as Google advises) |

**Privacy:** never show the buyer's order details, phone or address to the person tapping. Show only the current owner's first name.

## Functional requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| NFC-01 | Each bottle has one NTAG213 on-metal tag holding `https://tap.boldstuff.in/b/<random-id>`, permanently locked at the factory | Must |
| NFC-02 | The production line verifies each tag reads correctly and is locked, then maps the bottle ID to its serial | Must |
| NFC-03 | Opening the link without the app shows a web page (open app or install, plus product info). With a deferred deep link, the app opens on the claim screen after install. | Must |
| NFC-04 | Phone OTP signs the user in and claims an unclaimed bottle in the same step | Must |
| NFC-05 | The warranty shows as active right after the claim. Its start date is the order or invoice date, checked when a claim is filed. | Must |
| NFC-06 | Sip taps are accepted only from the app with a valid App Attest or Play Integrity token and a registered device. Unsupported devices fall back to logging without points. | Must |
| NFC-07 | Owner check on every tap. Non-owners see the owner's first name and "Make it yours?" only. No sip is logged for them. | Must |
| NFC-08 | Rate limits run on the server with rolling windows and admin-adjustable values (see the sip rate limits table) | Must |
| NFC-09 | Points come only from the daily goal or streaks, capped per day. Tap and manual sips count equally. | Must |
| NFC-10 | Owner tap logs one sip with a haptic, a toast and Undo within 5 seconds | Must |
| NFC-11 | In-app "Tap bottle" reader, plus manual "+1 sip" that is always available | Must |
| NFC-12 | Passing on: "Make it yours?" moves the bottle instantly, with no approval. The previous owner is notified, keeps their history, and gets "Take it back?" on a later tap. Support can flag a bottle to block moves. | Must |
| NFC-13 | Warranty claim in the app: a reason and the invoice are required; a note and up to 4 photos are optional. After sending, show a claim number and status, and allow the claim to be withdrawn. | Should |
| NFC-14 | Check the Android 16+ NFC app permission and ask the user to allow it again if blocked | Should |
| NFC-15 | Tap analytics: read failures, OS version, flagged sips, time from tap to log | Should |
| NFC-16 | One user can own several bottles. Each bottle has one owner. A signed-in user adds an unclaimed bottle in one tap, with no OTP. Taps from any of their bottles count towards the same daily goal. | Must |
| NFC-17 | Sip size is set by the user per bottle, 50 to 250 ml in 10 ml steps. The suggested size is goal ÷ slots. A new bottle starts with the user's current size. | Must |
| NFC-18 | A signed-in user is never asked for an OTP on a tap | Must |
| NFC-19 | Before the tag is read, the app shows a neutral placeholder bottle. The real model shows only after the read. | Should |
| NFC-20 | Every bottle starts a free Premium period. Months from several bottles add up. Basics stay free forever. | Must |
| NFC-21 | The consent screen has a separate, optional, unticked "offers on WhatsApp" box | Must |
| NFC-22 | A tag that is not in the system shows "couldn't verify", with "Track by hand" and a link to buy a genuine bottle | Should |
| NFC-23 | When the code is verified and the bottle is already linked to that number, show "Welcome back" and go to Home. No claim, no consent or setup again. | Must |
| NFC-24 | "Not now" on "Make it yours?" changes nothing on the bottle and leads to a no-bottle path: manual logging, 7 days of Premium and a shop link. A person who already owns a bottle returns to Home instead. | Should |
| NFC-25 | The mobile number must have 10 digits before a code is sent | Must |
| NFC-26 | A logged sip can be removed, with Undo. Sips from today and yesterday can be deleted; older days are read-only. | Must |
| NFC-27 | A user with no bottle skips "How tapping works". Home shows a placeholder bottle and a link to buy one. | Should |
| NFC-28 | "Contact support" opens a short form and returns a ticket number | Should |
| NFC-29 | Privacy Policy and Terms can be read from the consent screen without ticking the box. The user can download their data and delete their account. | Must |

## Premium and free periods

Tap-to-log, warranty, a basic goal and a simple reminder are free forever for bottle owners. Premium is the paid layer, and every bottle starts it free with no card.

| Who | Free Premium |
| --- | --- |
| Amazon buyer | 3 months |
| Shopify buyer | 6 months |
| Corporate gift | 12 months |
| Bottle passed on by someone else | 1 month |
| Previous owner, when their bottle moves | 1 extra month |
| App user with no bottle | 7 days |

- Months from several bottles add up.
- The yearly plan is offered about two weeks before the free period ends, never in the first 60 days.
- One plan only: ₹1,499 a year, billed through the App Store or Google Play. No monthly plan.
- Buying opens the store's own payment sheet. After paying, the app shows the plan and its renewal date.
- Cancelling keeps Premium until the paid year ends. "Restore purchase" is available.
- Offers are paid in Premium months, not bottle discounts, because the bottle margin is about ₹200 to ₹300.

Details, offers and risks are in `boldstuff-subscription-growth-plan.html`.

## Myth or Fact

A daily card teaches one thing about water in about 10 seconds. The user guesses first, then the card flips to show the answer.

**How it works**

1. The card shows one statement, for example "Everyone needs 8 glasses of water a day."
2. The user taps **Myth** or **Fact**.
3. The card flips, with a buzz. The back shows a MYTH or FACT stamp, "You got it!" or "Not quite. Now you know.", and the reason in one or two lines.
4. **Share** and **Next card** replace the two guess buttons.

**Rules**

| ID | Requirement | Priority |
| --- | --- | --- |
| MOF-01 | One new card a day. Home and the Learn feed show today's statement as a teaser. | Must |
| MOF-02 | The user must guess before the answer is shown | Must |
| MOF-03 | Today's card is free for everyone. "Next card" (the full library) is Premium: for other users it shows a lock and opens the Premium screen. | Must |
| MOF-04 | Every card shows "General wellness guidance, not medical advice" | Must |
| MOF-05 | Cards are managed in the admin panel: statement, Myth or Fact, the reason, and a review date | Should |
| MOF-06 | The set mixes myths and facts, so the answer is not always "Myth" | Should |
| MOF-07 | Sharing a card opens the share-card editor | Could |

**Starter set (12 cards)**

| # | Statement | Answer | Reason shown |
| --- | --- | --- | --- |
| 1 | Everyone needs 8 glasses of water a day. | Myth | Needs vary with body size, activity and weather. Food and other drinks count too. |
| 2 | Tea and coffee count towards your water. | Fact | In moderate amounts they add to your fluids. They don't dry you out. |
| 3 | If you feel thirsty, it's already too late. | Myth | Thirst is a normal early signal. Just drink ahead of it in heat and during exercise. |
| 4 | Pale yellow urine means you're well hydrated. | Fact | Pale yellow is the target. Dark means drink more; fully clear can mean more than you need. |
| 5 | More water is always better. | Myth | Too much too fast can dilute the sodium in your blood. Steady sips beat big gulps. |
| 6 | Drinking water with meals harms digestion. | Myth | There is no good evidence for this. Water with food is fine. |
| 7 | Fruit, dal and soups add to your water intake. | Fact | Food carries water too. So do milk, buttermilk and coconut water. |
| 8 | Cold water is bad for you. | Myth | For healthy people, temperature is a matter of taste. Drink it the way that helps you drink enough. |
| 9 | You need less water in winter or in AC. | Myth | You still lose water through breath and skin, and you feel less thirsty, so it's easy to fall short. |
| 10 | Extra water flushes out more toxins. | Myth | Your kidneys do that job. Enough water helps them; extra water doesn't clean more. |
| 11 | For a workout under an hour, plain water is enough. | Fact | Electrolyte drinks matter for long, sweaty sessions, not for a short workout. |
| 12 | Older adults feel thirst less. | Fact | Thirst weakens with age, so drinking by routine works better than waiting to feel thirsty. |

The wording is a nutritionist-style draft and has not been checked against sources. Your nutritionist must review every card before launch.

**In the mockups:** screen 18 in `hydration-care-nfc-flow.html`, and "Myth or Fact" under Learn & share in `hydration-care-mockup.html`.

## Risks and alternatives

The biggest risk is the tag not reading reliably on the bottle, so placement testing comes first.

| Risk | Mitigation |
| --- | --- |
| Tag doesn't read well on the steel bottle | Test the front-of-body spot on 20+ phones, on every model, before the bulk order. On-metal tag only. |
| Two taps to log feels slow | In-app reader, widgets and manual sip. Present the tap as a habit cue, not "automatic". |
| Android 17 adds an "open link" step | Test on beta devices, and keep the in-app reader path |
| A tap logs a sip but no water was drunk | Accepted for v1 (honour system). Points are capped, so there is no gain from faking. |
| Rewards later change to pay per tap | Then switch to NTAG 424 DNA. This requires a hardware change for new batches. |
| Wrong person takes a bottle | One confirmation before any move. The owner is notified and can take it back with one tap. Support can flag the bottle. Invoice check at warranty claim. |
| App Attest or Play Integrity unavailable or down | Log sips without points and award them later once verified |
| Tag or printed mark damaged | Potted on-metal tag under the label area. Support can link a replacement bottle to the account. |
| Phone has no NFC | NFC only, by decision. Support activates the warranty by hand, and the user logs water by hand. Revisit if beta shows many such phones. |

**Alternatives if the single tag fails testing**

1. **Move the tag to the lid or base**, if the body spot fails the read test.
2. **Add a laser-etched QR as a claim backup.** Dropped for now (NFC only). Revisit only if beta read rates are poor.
3. **NTAG 424 DNA.** Signs every tap, but costs much more. Only needed if taps earn rewards directly.
4. **Smart cap with BLE and sensors.** Real auto-logging. Consider for a later version.

## Open questions

- [ ] **Beta will settle:** final rate-limit values, the exact tag spot on each model, read success across phones, and whether limits count sips or millilitres.
- [ ] **Nutritionist sign-off** on the goal formula and safety values (see the Tech & architecture tab).
- [ ] **OpenWeatherMap:** confirm the free tier allows commercial use.
- [ ] **Final tap domain** and the bottle ID format. Must be fixed before tags are permanently locked.
- [ ] **Launch tag supplier** and bulk quotes, after beta.
- [ ] **Myth or Fact cards:** nutritionist review of all 12 cards, and who writes new ones.
- [ ] **App-store billing rules** for selling the ₹1,499 yearly plan inside the app.
- [ ] **Amazon packaging wording** ("tap to activate your warranty") confirmed by Amazon India seller support.
- [ ] **Telling Amazon and Shopify bottles apart** for the free period: separate tag batches, or the Shopify order match.
- [x] Cancelling Premium keeps it active until the paid year ends. Sips can be deleted for today and yesterday only.
- [x] One sip is 50 to 250 ml. Warranty with no order starts on the claim date. Phones without NFC: support only. Premium: one yearly plan at ₹1,499.
- [x] Version 3: instant hand-over, several bottles per user, first names, NFC only, tag on the front of the body.
- [x] Purposes: 2 only. Warranty: 1 year. Shopify phone: mandatory. Store data: use when available, fall back otherwise.

## Sources

- [Apple: Adding support for background tag reading](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading)
- [Apple: Establishing your app's integrity (App Attest)](https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity)
- [Android Developers: NFC basics](https://developer.android.com/develop/connectivity/nfc/nfc)
- [Google: Play Integrity API overview](https://developer.android.com/google/play/integrity/overview)
- [NXP: NTAG213/215/216](https://www.nxp.com/products/NTAG213_215_216)
- [NXP: NTAG 424 DNA](https://www.nxp.com/products/NTAG424DNA)
- [Avery Dennison: Block On-Metal NFC tags](https://rfid.averydennison.com/en/home/news-insights/press-releases/smartrac-launches-block-on-metal-nfc-tags-with-excellent-performance-on-metallic-objects.html)
- [National Academies: Dietary Reference Intakes for Water (2004)](https://nap.nationalacademies.org/catalog/10925). The figures come from a search summary; check them against the report.
- Kidney water clearance, 15 to 25 litres a day: [CMAJ](https://www.cmaj.ca/content/166/8/1056), [review on PubMed Central](https://pmc.ncbi.nlm.nih.gov/articles/PMC8084789), [Merck Manual: hyponatremia](https://www.merckmanuals.com/professional/endocrine-and-metabolic-disorders/electrolyte-disorders/hyponatremia). Figures come from a search summary; the pages were not opened.
- Amazon.in retail listings for NTAG213 and NTAG 424 DNA (screenshots shared by the team, 2026-11-04)

Placement distances, targets and limit values are proposals. Validate them in testing and beta.
