# PRD – Single NFC Tag: Warranty, Registration & Sip Logging

Nov 4, 2026 · @Akshar Bhuvan

## Verdict and decisions

**Yes, one NFC tag can do warranty activation, app registration and sip logging.** The tag stores one fixed link. The server decides the action from the bottle's state and who is tapping.

**Decisions so far (v2):**

| Topic | Decision |
| --- | --- |
| Tag chip | NTAG213 on-metal, permanently locked after writing |
| Why not NTAG 424 DNA | Manual sip logging exists and points are capped per day, so faking taps gains nothing. 424 stays an upgrade path. |
| Anti-fraud | Server rules: owner check, device binding, app attestation (Apple App Attest, Google Play Integrity) and sip rate limits |
| Rewards | Points only for hitting the daily goal or streaks, capped per day. Tap and manual sips count the same. |
| Sign-in and claim | Phone OTP sign-in. The first tap claims the bottle and activates the warranty, with no extra step. |
| Warranty start | Invoice or order date, checked when a warranty claim is filed |
| Gifts | Recipient taps first and owns it. If already claimed: "Request transfer" or "Contact support". |
| Tag placement | To be decided by testing the cap and base on real phones once the app is ready |

**Also decided:** the tag has 2 purposes only (warranty and registration, sip logging). Warranty is 1 year from the order or invoice date. Phone is mandatory at Shopify checkout. Store order details are used when available, with a fallback otherwise. No bulk tag order before beta results. Beta tags are encoded in-house.

Goal engine, tech stack, architecture and the SRS changes are in Tech & architecture.

## Goals and success metrics

**Goals**

- One tag per bottle. No QR sticker or second chip.
- First tap: sign in, claim and activate the warranty in under 60 seconds, with no step beyond the phone OTP.
- Daily tap: log a sip in two taps or fewer, with no typing.
- No user ever gets more points by faking taps than by drinking honestly.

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

Recommended: an NTAG213 on-metal tag, written and permanently locked at the factory, placed where testing shows the best reads.

| Item | Spec | Why |
| --- | --- | --- |
| Chip | NXP NTAG213, on-metal (ferrite-backed) version | About Rs 28 retail vs about Rs 650 for NTAG 424 DNA. Server rules cover the security gap. |
| Format | NFC Forum Type 2, NDEF with one https URI record | Readable on iPhone XS+ and Android without our app |
| Link | `https://tap.boldstuff.in/b/<bottle-id>`, a random ID that can't be guessed (not a serial number) | Stops people guessing other bottles' links |
| Locking | Beta: encoded in-house and password-locked so tags can be rewritten. Launch: permanent lock bits, verified read-only on the production line. The launch supplier is chosen after beta. | Listings sell these as "rewritable". Unlocked tags can be overwritten with a scam link using a free app. |
| Placement | Test the cap and the base on real phones (see Prototype test). Never behind the steel wall. | Steel blocks NFC. The tap spot should be where people naturally tap. |
| Durability | Potted or overmolded, dishwasher-safe | Survives washing and drops |
| Marking | NFC icon on the tap spot | People know where to tap |
| Upgrade path | NTAG 424 DNA if rewards ever pay per tap | Signs every tap, so taps can't be faked |

**Prototype test (when the app is ready):** at least 20 phones (iPhone XS to latest, plus Samsung, Pixel, Xiaomi, OnePlus, Vivo), 50 taps each, on every candidate surface. Pass mark: 95% read on the first attempt.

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
| Unclaimed | Signed-in user | Claim the bottle and activate the warranty instantly |
| Unclaimed | New user | Phone OTP sign-in, then claim. One OTP does both. |
| Claimed | Owner | Log a sip, then apply the rate limits (below) |
| Claimed | Someone else | "Registered to R\*\*\*". Offer "Request transfer" or "Contact support". No sip. |
| Flagged (lost or stolen) | Anyone | Show status. Block transfer. |

**Sip rate limits (beta defaults, to tune in beta)**

| Rule | Limit | Save event | Points | User sees |
| --- | --- | --- | --- | --- |
| Gap between taps | 45 seconds | No (duplicate) | No | Friendly "Already logged" note |
| 5-minute window | 250 ml | Yes, flagged | No for flagged | Nothing |
| 30-minute window | 500 ml | Yes, flagged | No for flagged | Gentle warning |
| 60-minute window | 750 ml | Yes, flagged | No for flagged | "Slow down" note; safety caution at 1,000 ml |
| 24-hour window | 1.5 × daily goal | Yes, flagged | No for flagged | Daily limit message |

- Use rolling windows, not clock hours. Store times in UTC.
- Apply limits per user and per bottle, on the server. Admins can change values without an app release.
- Users with a doctor-set fluid limit use those settings instead of the defaults.
- Never delete a genuine sip because a limit was crossed. Keep it and flag it for review.
- A tap is not proof of volume. It records one sip of the user's set size.

These limit values came from another AI's beta proposal, reviewed here. They are product safeguards, not medical limits.

**Offline sips** are checked by device time when they sync. Times in the future, or more than 48 hours old, are rejected.

## Flows

&#91;embedded content: tap routing · 2 checks, 5 outcomes\]

The two highlighted paths are the product's two jobs. The same tag drives both.

**Flow A: first tap (sign-in, claim and warranty in one step)**

1. The buyer unboxes the bottle and taps it on their phone.
2. No app: the web page shows the bottle and "Install to activate your warranty". After install, the app opens straight to the claim screen (deferred deep link).
3. Enter the phone number and the OTP. This signs the user in and claims the bottle in one step.
4. Accept consent and confirm age 18+.
5. Show "Warranty active ✓, valid 1 year from purchase". If the phone matches a Shopify order, also show "Order #... found".
6. Continue to the hydration profile, then the goal plan, then Home.

No order matching is required, and nothing asks for an invoice at this point. Every screen moves the user forward.

**Flow B: daily sip**

1. The owner drinks and taps the bottle on an unlocked phone.
2. Tap the notification (iPhone and Android 17+), or the app opens directly (older Android).
3. The app sends the tap with its attestation token. The server logs one sip and applies the limits.
4. Haptic, Undo toast, and the ring fills. When the app is already open, "Tap bottle" gives a one-step read.

**Edge flows**

- **Gift, untouched:** the recipient taps first and owns it. Nothing special is needed.
- **Gift, buyer already tapped it:** the recipient sees "Registered to R\*\*\*" with "Request transfer". The owner gets a push and approves with one tap. "Contact support" is the fallback.
- **Gift, planned:** the owner selects "I gifted this" (release) in the app before giving it.
- **Warranty claim:** the user files a claim in the app and uploads the invoice. Support checks it against the order date.
- **Failed read:** after 2 failed attempts, show placement tips and offer manual log.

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
| Tap spam or double reads | 45-second gap plus rolling 5, 30 and 60-minute and daily limits. Over-limit sips are flagged with no points. |
| Stranger taps an owned bottle | Owner check: no sip, no owner data, only a masked first initial and "Request transfer" |
| Someone claims a bottle that isn't theirs | Low risk: D2C bottles go straight to the buyer. The warranty claim needs the invoice. Owners can dispute through support. |
| Guessing other bottles' links | A random, non-sequential bottle ID in the link |
| Rooted or emulated devices | Tiered handling: allow logging, withhold points, flag for review (as Google advises) |

**Privacy:** never show the buyer's order details, phone or address to the person tapping. Show only a masked initial.

## Functional requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| NFC-01 | Each bottle has one NTAG213 on-metal tag holding `https://tap.boldstuff.in/b/<random-id>`, permanently locked at the factory | Must |
| NFC-02 | The production line verifies each tag reads correctly and is locked, then maps the bottle ID to its serial | Must |
| NFC-03 | Opening the link without the app shows a web page (open app or install, plus product info). With a deferred deep link, the app opens on the claim screen after install. | Must |
| NFC-04 | Phone OTP signs the user in and claims an unclaimed bottle in the same step | Must |
| NFC-05 | The warranty shows as active right after the claim. Its start date is the order or invoice date, checked when a claim is filed. | Must |
| NFC-06 | Sip taps are accepted only from the app with a valid App Attest or Play Integrity token and a registered device. Unsupported devices fall back to logging without points. | Must |
| NFC-07 | Owner check on every tap. Non-owners see a masked initial and "Request transfer" only. | Must |
| NFC-08 | Rate limits run on the server with rolling windows and admin-adjustable values (see the sip rate limits table) | Must |
| NFC-09 | Points come only from the daily goal or streaks, capped per day. Tap and manual sips count equally. | Must |
| NFC-10 | Owner tap logs one sip with a haptic, a toast and Undo within 5 seconds | Must |
| NFC-11 | In-app "Tap bottle" reader, plus manual "+1 sip" that is always available | Must |
| NFC-12 | Transfer: "Request transfer" with one-tap owner approval, "I gifted this" release, and a support fallback | Must |
| NFC-13 | Warranty claim flow in the app with invoice upload | Should |
| NFC-14 | Check the Android 16+ NFC app permission and ask the user to allow it again if blocked | Should |
| NFC-15 | Tap analytics: read failures, OS version, flagged sips, time from tap to log | Should |

## Risks and alternatives

The biggest risk is the tag not reading reliably on the bottle, so placement testing comes first.

| Risk | Mitigation |
| --- | --- |
| Tag doesn't read well on the steel bottle | Test the cap and base on 20+ phones before the bulk order. On-metal tag only. |
| Two taps to log feels slow | In-app reader, widgets and manual sip. Present the tap as a habit cue, not "automatic". |
| Android 17 adds an "open link" step | Test on beta devices, and keep the in-app reader path |
| A tap logs a sip but no water was drunk | Accepted for v1 (honour system). Points are capped, so there is no gain from faking. |
| Rewards later change to pay per tap | Then switch to NTAG 424 DNA. This requires a hardware change for new batches. |
| Wrong person claims a bottle first | Transfer request, support dispute, and an invoice check at warranty claim |
| App Attest or Play Integrity unavailable or down | Log sips without points and award them later once verified |
| Lid lost or replaced, so the tag is lost | Replacement lid with a new tag. Support re-links it to the account. |

**Alternatives if the single tag fails testing**

1. **Tag in the lid plus a laser-etched QR and serial on the base.** The QR is a backup for claims when NFC fails. (Recommended fallback)
2. **NTAG 424 DNA.** Signs every tap, but costs much more. Only needed if taps earn rewards directly.
3. **Smart cap with BLE and sensors.** Real auto-logging. Consider for v2.

## Open questions

- [ ] **Beta will settle:** final rate-limit values, tag placement (cap or base), read success across phones, and whether limits count sips or millilitres.
- [ ] **Nutritionist sign-off** on the goal formula and safety values (see the Tech & architecture tab).
- [ ] **OpenWeatherMap:** confirm the free tier allows commercial use.
- [ ] **Final tap domain** and the bottle ID format. Must be fixed before tags are permanently locked.
- [ ] **Launch tag supplier** and bulk quotes, after beta.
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
- Amazon.in retail listings for NTAG213 and NTAG 424 DNA (screenshots shared by the team, 2026-11-04)

Placement distances, targets and limit values are proposals. Validate them in testing and beta.
