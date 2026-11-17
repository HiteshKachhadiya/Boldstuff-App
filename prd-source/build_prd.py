"""Builds ../PRD-Single-NFC-Tag-v3.html.

Starts from the version 2 text (prd-v2-main.md, prd-v2-tech.md), applies every
version 3 change in order, and writes the HTML page plus the version 3 text
(prd-v3-main.md, prd-v3-tech.md). Run:  python3 prd-source/build_prd.py
"""
import re,html
import os
HERE=os.path.dirname(os.path.abspath(__file__))
a=open(os.path.join(HERE,'prd-v2-main.md')).read(); b=open(os.path.join(HERE,'prd-v2-tech.md')).read()
def rep(s,x,y,n=1):
    assert s.count(x)==n,(x[:80],s.count(x)); return s.replace(x,y)

# ---------------- Tab 1 ----------------
a=rep(a,"Nov 4, 2026 · @Akshar Bhuvan","Version 3 · 16 Nov 2026 · Akshar Bhuvan")
CH='''## What changed in version 3

| Topic | Version 2 | Version 3 |
| --- | --- | --- |
| Passing a bottle on | "Request transfer" with owner approval, or "I gifted this" | Instant. One question, "Make it yours?". No approval. The previous owner is told and can take it back. |
| Bottles per user | Not stated | One user can own several bottles. Each bottle has one owner (one mobile number) at a time. |
| Sip size | Goal ÷ slots, fixed | Set by the user, per bottle, 50 to 500 ml |
| Tag placement | Cap or base, to be tested | Front of the bottle body, just below the label, under a printed NFC mark |
| QR fallback | Recommended fallback | Dropped. NFC only. |
| Before the tap | Not covered | The app shows a neutral placeholder bottle. The real model shows after the tag is read. |
| OTP on taps | Implied | A signed-in user is never asked for an OTP |
| Premium | Not covered | Basics free forever for bottle owners. Every bottle starts a free Premium period. |
| Consent | 18+ and terms | Plus an optional "offers on WhatsApp" tick |
| Name shown to a non-owner | Masked initial | Owner's first name |

The full tap flowchart is in `first-tap-flowchart.html`. The subscription plan is in `boldstuff-subscription-growth-plan.html`.

## Verdict and decisions'''
a=rep(a,"## Verdict and decisions",CH)
a=rep(a,"**Decisions so far (v2):**","**Decisions so far (v3):**")
a=rep(a,'| Gifts | Recipient taps first and owns it. If already claimed: "Request transfer" or "Contact support". |',
 '| Gifts and passing on | Recipient taps first and owns it. If the bottle is already with another account: one question, "Make it yours?", and it moves instantly with no approval. The previous owner is told and can take it back by tapping. |')
a=rep(a,"| Tag placement | To be decided by testing the cap and base on real phones once the app is ready |",
 '''| Tag placement | Front of the bottle body, just below the label, under a printed NFC mark. The exact spot per model is confirmed in beta. |
| Bottles per user | One user can own several bottles. Each bottle is linked to one mobile number at a time. |
| Sip size | Set by the user, per bottle (50 to 500 ml). The suggested size is goal ÷ slots. |
| OTP on taps | A signed-in user never sees an OTP. It is asked only at first sign-in, on a new phone, or after a reinstall or logout. |
| Premium | Basics are free forever for bottle owners. Every bottle starts a free Premium period (see Premium and free periods). |
| QR | No QR. NFC only. |''')
a=rep(a,"- No user ever gets more points by faking taps than by drinking honestly.","- No user ever gets more points by faking taps than by drinking honestly.\n- Passing a bottle to someone else takes one tap for the new person and nothing for the previous owner.")
a=rep(a,"Recommended: an NTAG213 on-metal tag, written and permanently locked at the factory, placed where testing shows the best reads.","Recommended: an NTAG213 on-metal tag, written and permanently locked at the factory, placed on the front of the bottle body under a printed NFC mark.")
a=rep(a,"| Placement | Test the cap and the base on real phones (see Prototype test). Never behind the steel wall. | Steel blocks NFC. The tap spot should be where people naturally tap. |",
 '| Placement | On the front of the body, just below the label (mid-front on models without a label). On-metal tag only, so the ferrite layer sits between the tag and the steel. Confirm the exact spot per model in the Prototype test. | Stainless steel blocks a normal tag. Read range on a curved wall is usually shorter than on a flat surface. |')
a=rep(a,"| Marking | NFC icon on the tap spot | People know where to tap |",'| Marking | A printed NFC mark with "TAP HERE" on the tap spot. Use a generic contactless symbol, or license the NFC Forum N-Mark. | People know where to tap |')
a=rep(a,"50 taps each, on every candidate surface.","50 taps each, on the chosen spot of every bottle model.")
a=rep(a,"| Unclaimed | Signed-in user | Claim the bottle and activate the warranty instantly |","| Unclaimed | Signed-in user | Add the bottle to their account in one tap, with no OTP. Start its warranty and add its free Premium months. |")
a=rep(a,'| Claimed | Someone else | "Registered to R\\*\\*\\*". Offer "Request transfer" or "Contact support". No sip. |',
 '| Claimed | Someone else (signed in, or right after OTP) | "This bottle is with Rahul. Make it yours?" Yes: the bottle moves instantly, the warranty continues with the same dates, and the previous owner is notified. Not now: nothing changes. No sip either way. |\n| Claimed, then moved | The previous owner | "Now with Priya. Take it back?" Yes: the bottle returns and that tap is logged as a sip. Not now: nothing changes and no sip is logged. |')
a=rep(a,"| Flagged (lost or stolen) | Anyone | Show status. Block transfer. |","| Flagged by support (lost or stolen) | Anyone | Show status. Block moves. |")
a=rep(a,"- A tap is not proof of volume. It records one sip of the user's set size.","- A tap is not proof of volume. It records one sip of the size the user set for that bottle (50 to 500 ml).\n- A sip size above 250 ml crosses the 5-minute limit on every tap, so it is saved but earns no points. The app warns the user when they choose it.")
a=rep(a,"&#91;embedded content: tap routing · 2 checks, 5 outcomes\\]\n\nThe two highlighted paths are the product's two jobs. The same tag drives both.","The full chart, covering every tap, is in `first-tap-flowchart.html`. The two main paths are below. The same tag drives both.")
a=rep(a,"1. The buyer unboxes the bottle and taps it on their phone.","1. The buyer unboxes the bottle and taps the NFC mark on its front. Until the tag is read, the app shows a neutral placeholder bottle, because it can't know the model yet.")
a=rep(a,"4. Accept consent and confirm age 18+.",'4. Accept consent and confirm age 18+. An optional, unticked "offers on WhatsApp" box sits below.')
a=rep(a,'If the phone matches a Shopify order, also show "Order #... found".','If the phone matches a Shopify order, also show "Order #... found". Free Premium starts here with no card: 6 months for a Shopify order, 3 months otherwise, 12 for a corporate gift.')
a=rep(a,"1. The owner drinks and taps the bottle on an unlocked phone.","1. The owner drinks and taps the bottle on an unlocked phone. They are already signed in, so there is no mobile number or OTP step.")
i=a.index("- **Gift, untouched:**"); j=a.index("- **Warranty claim:**")
a=a[:i]+'''- **Gift, untouched:** the recipient taps first and owns it. Nothing special is needed.
- **Gift or passed on, already claimed:** the new person sees "This bottle is with Rahul. Make it yours?". One tap moves it. The warranty continues with the same dates, and they get 1 month of Premium. No approval and no waiting.
- **Previous owner:** gets a notice ("Your bottle is now with Priya"). They keep their history, points and streak, and get 1 extra Premium month and a next-bottle offer. If they tap the bottle later, they see "Take it back?".
- **Another bottle:** a signed-in user taps an unclaimed bottle and it is added in one tap, with its own warranty, sip size and free Premium months.
- **Not a genuine tag:** "We couldn't verify this bottle". Track by hand, or buy a genuine bottle on boldstuff.in.
'''+a[j:]
a=rep(a,'| Stranger taps an owned bottle | Owner check: no sip, no owner data, only a masked first initial and "Request transfer" |',
 '| Someone else taps an owned bottle | Owner check: no sip is logged for them. They see only the owner\'s first name and "Make it yours?". A move needs a signed-in account with a verified mobile number and one confirmation. The owner is notified at once and can take it back by tapping. |')
a=rep(a,"| Someone claims a bottle that isn't theirs | Low risk: D2C bottles go straight to the buyer. The warranty claim needs the invoice. Owners can dispute through support. |",
 "| Someone takes a bottle that isn't theirs | The owner is notified of every move and can take it back with one tap. Support can flag a bottle as lost or stolen, which blocks moves. The warranty claim needs the invoice. |")
a=rep(a,"Show only a masked initial.","Show only the current owner's first name.")
a=rep(a,'| NFC-07 | Owner check on every tap. Non-owners see a masked initial and "Request transfer" only. | Must |','| NFC-07 | Owner check on every tap. Non-owners see the owner\'s first name and "Make it yours?" only. No sip is logged for them. | Must |')
a=rep(a,'| NFC-12 | Transfer: "Request transfer" with one-tap owner approval, "I gifted this" release, and a support fallback | Must |',
 '| NFC-12 | Passing on: "Make it yours?" moves the bottle instantly, with no approval. The previous owner is notified, keeps their history, and gets "Take it back?" on a later tap. Support can flag a bottle to block moves. | Must |')
a=rep(a,"| NFC-15 | Tap analytics: read failures, OS version, flagged sips, time from tap to log | Should |",
 '''| NFC-15 | Tap analytics: read failures, OS version, flagged sips, time from tap to log | Should |
| NFC-16 | One user can own several bottles. Each bottle has one owner. A signed-in user adds an unclaimed bottle in one tap, with no OTP. Taps from any of their bottles count towards the same daily goal. | Must |
| NFC-17 | Sip size is set by the user per bottle, 50 to 500 ml in 10 ml steps. The suggested size is goal ÷ slots. A new bottle starts with the user's current size. | Must |
| NFC-18 | A signed-in user is never asked for an OTP on a tap | Must |
| NFC-19 | Before the tag is read, the app shows a neutral placeholder bottle. The real model shows only after the read. | Should |
| NFC-20 | Every bottle starts a free Premium period. Months from several bottles add up. Basics stay free forever. | Must |
| NFC-21 | The consent screen has a separate, optional, unticked "offers on WhatsApp" box | Must |
| NFC-22 | A tag that is not in the system shows "couldn't verify", with "Track by hand" and a link to buy a genuine bottle | Should |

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
- Prices to test: ₹99 a month and ₹599 a year, billed through the App Store or Google Play.
- Offers are paid in Premium months, not bottle discounts, because the bottle margin is about ₹200 to ₹300.

Details, offers and risks are in `boldstuff-subscription-growth-plan.html`.''')
a=rep(a,"| Tag doesn't read well on the steel bottle | Test the cap and base on 20+ phones before the bulk order. On-metal tag only. |","| Tag doesn't read well on the steel bottle | Test the front-of-body spot on 20+ phones, on every model, before the bulk order. On-metal tag only. |")
a=rep(a,"| Wrong person claims a bottle first | Transfer request, support dispute, and an invoice check at warranty claim |","| Wrong person takes a bottle | One confirmation before any move. The owner is notified and can take it back with one tap. Support can flag the bottle. Invoice check at warranty claim. |")
a=rep(a,"| Lid lost or replaced, so the tag is lost | Replacement lid with a new tag. Support re-links it to the account. |",
 "| Tag or printed mark damaged | Potted on-metal tag under the label area. Support can link a replacement bottle to the account. |\n| Phone has no NFC | NFC only, by decision. Support activates the warranty by hand, and the user logs water by hand. Revisit if beta shows many such phones. |")
i=a.index("1. **Tag in the lid plus a laser-etched QR"); j=a.index("## Open questions")
a=a[:i]+'''1. **Move the tag to the lid or base**, if the body spot fails the read test.
2. **Add a laser-etched QR as a claim backup.** Dropped for now (NFC only). Revisit only if beta read rates are poor.
3. **NTAG 424 DNA.** Signs every tap, but costs much more. Only needed if taps earn rewards directly.
4. **Smart cap with BLE and sensors.** Real auto-logging. Consider for a later version.

'''+a[j:]
a=rep(a,"tag placement (cap or base), read success across phones","the exact tag spot on each model, read success across phones")
a=rep(a,"- [x] Purposes: 2 only.",'''- [ ] **Sip size cap:** 250 ml, so every tap can earn points, or up to 500 ml with a warning (current mockup).
- [ ] **Warranty start with no order:** shown from the claim date until an invoice is added (current mockup). To confirm.
- [ ] **Phones without NFC:** support only, or a small fallback link.
- [ ] **Premium prices** (₹99 and ₹599 to test) and the app-store billing rules.
- [ ] **Amazon packaging wording** ("tap to activate your warranty") confirmed by Amazon India seller support.
- [ ] **Telling Amazon and Shopify bottles apart** for the free period: separate tag batches, or the Shopify order match.
- [x] Version 3: instant hand-over, several bottles per user, first names, NFC only, tag on the front of the body.
- [x] Purposes: 2 only.''')

# ---------------- Tab 2 ----------------
b=rep(b,"| Sip size | Goal ÷ number of slots, rounded to 10 ml, fixed for the day (SCH-03) |","| Sip size | Suggested size is goal ÷ number of slots, rounded to 10 ml. The user can set their own per bottle, 50 to 500 ml (SCH-03, changed). |")
b=rep(b,"&#91;embedded content: v1 architecture · app, Supabase, integrations\\]","""| Part | What it does |
| --- | --- |
| Mobile app (React Native) | NFC read, offline sips in WatermelonDB, local reminders |
| Supabase Postgres functions | Sync, sip logging, rate limits, points, bottle ownership and moves |
| Supabase Edge Functions (Mumbai) | App attestation checks, SMS OTP hook, Shopify and weather calls |
| Web page on the tap domain | Opens when the app isn't installed and sends the user to the store |
| Admin panel (React) | Engine settings, bottles, flags, support actions |""")
b=rep(b,'| 4.3 Transfer | Admin only, with reason | User-initiated "Request transfer" with one-tap owner approval, plus "I gifted this" release. Admin is the fallback. |',
 '''| 4.3 Transfer | Admin only, with reason | Instant, user-led: "Make it yours?" with no approval. The previous owner is notified and can take the bottle back. Support can flag a bottle to block moves. |
| ACC-02 Bottles | Multiple bottles per account | Confirmed: several bottles per user, one owner (one mobile number) per bottle, each with its own sip size |
| SCH-03 Sip size | Goal ÷ slots, fixed for the day | Suggested by the engine, set by the user per bottle (50 to 500 ml) |
| NFC-05 QR fallback | QR for phones without NFC | Dropped. NFC only. |
| NFC tag location | Not fixed | Front of the bottle body, below the label, under a printed NFC mark |
| 2.3 Tiers / R-05 | Bottle users get everything free; Free vs Plus split open | Basics free forever for bottle owners. Premium is a subscription, with a free period on every bottle. |
| LEG-02 Consent | No terms screen | One consent screen: 18+, Privacy and Terms, and an optional WhatsApp offers tick |''')
DATA='''## Data changes for version 3

| Item | Change |
| --- | --- |
| Bottle | One current owner. Stores its own sip size, sales channel (Amazon, Shopify, corporate) and warranty dates. |
| Ownership history | A record of every move: from, to, time. Used for the owner notice, "Take it back?" and support. |
| Premium entitlement | A ledger of free months granted (which bottle, why, how many) and paid periods. Months add up. |
| Consent | Stores the optional WhatsApp offers choice separately, with its date |
| Support flag | A bottle can be flagged lost or stolen, which blocks moves |

## Week-one checks before committing'''
b=rep(b,"## Week-one checks before committing",DATA)

# ---------------- 17 Nov decisions: sip limits, price ----------------
a=a.replace("50 to 500 ml","50 to 250 ml"); b=b.replace("50 to 500 ml","50 to 250 ml")
a=rep(a,"Version 3 · 16 Nov 2026 · Akshar Bhuvan","Version 3 · 17 Nov 2026 · Akshar Bhuvan")
a=rep(a,"| Warranty start | Invoice or order date, checked when a warranty claim is filed |","| Warranty start | Invoice or order date, checked when a warranty claim is filed. With no matching order, it starts on the claim date until an invoice is added. |")
a=rep(a,"| 5-minute window | 250 ml | Yes, flagged | No for flagged | Nothing |","| One sip | 50 to 250 ml | n/a | n/a | The size picker stops at 250 ml |\n| 10-minute window | 500 ml | Yes, flagged | No for flagged | Nothing |")
a=rep(a,"| 30-minute window | 500 ml | Yes, flagged | No for flagged | Gentle warning |",'| 30-minute window | 750 ml | Yes, flagged | No for flagged | Gentle note: "Small, steady sips work better" |')
a=rep(a,'| 60-minute window | 750 ml | Yes, flagged | No for flagged | "Slow down" note; safety caution at 1,000 ml |','| 60-minute window | 1,000 ml | Yes, flagged | No for flagged | Safety caution |\n| 3-hour window | 2,000 ml | Yes, flagged | No for flagged | Stronger caution: stop for a while |')
a=rep(a,"\n- A sip size above 250 ml crosses the 5-minute limit on every tap, so it is saved but earns no points. The app warns the user when they choose it.","")
a=rep(a,"These limit values came from another AI's beta proposal, reviewed here. They are product safeguards, not medical limits.",
"""**Why these values**

- **One sip, 50 to 250 ml:** 250 ml is about one glass, a comfortable amount to drink at once. 50 ml is a few mouthfuls, which suits older users and small sippers.
- **10 minutes, 500 ml:** two full sips. Drinking this much after exercise or with a meal is normal, so nothing is shown. More than this in 10 minutes is gulping.
- **30 minutes, 750 ml:** the point to suggest slowing down.
- **60 minutes, 1,000 ml:** healthy kidneys clear roughly 0.6 to 1.0 litre of water an hour. This is my arithmetic from the 15 to 25 litres a day given in the sources below.
- **3 hours, 2,000 ml:** one fast hour is not the danger. Drinking above what the kidneys clear for several hours is what dilutes blood sodium.
- **Day, 1.5 × goal:** unchanged.

These are product safeguards for healthy adults, not medical limits. They need the nutritionist's sign-off. Users with a doctor-set fluid limit use that instead.""")
a=rep(a,"45-second gap plus rolling 5, 30 and 60-minute and daily limits.","45-second gap plus rolling 10-minute, 30-minute, 60-minute, 3-hour and daily limits.")
a=rep(a,"- Prices to test: ₹99 a month and ₹599 a year, billed through the App Store or Google Play.","- One plan only: ₹1,499 a year, billed through the App Store or Google Play. No monthly plan.")
i=a.index("- [ ] **Sip size cap:**"); j=a.index("- [ ] **Amazon packaging wording**")
a=a[:i]+"- [ ] **App-store billing rules** for selling the ₹1,499 yearly plan inside the app.\n"+a[j:]
a=rep(a,"- [x] Version 3: instant hand-over,","- [x] One sip is 50 to 250 ml. Warranty with no order starts on the claim date. Phones without NFC: support only. Premium: one yearly plan at ₹1,499.\n- [x] Version 3: instant hand-over,")
a=rep(a,"- Amazon.in retail listings for NTAG213","- Kidney water clearance, 15 to 25 litres a day: [CMAJ](https://www.cmaj.ca/content/166/8/1056), [review on PubMed Central](https://pmc.ncbi.nlm.nih.gov/articles/PMC8084789), [Merck Manual: hyponatremia](https://www.merckmanuals.com/professional/endocrine-and-metabolic-disorders/electrolyte-disorders/hyponatremia). Figures come from a search summary; the pages were not opened.\n- Amazon.in retail listings for NTAG213")
b=rep(b,'| Gentle pace note | 750 ml or more within a rolling hour: "Slow down a little" |','| Gentle pace note | More than 750 ml within a rolling 30 minutes: "Slow down a little" |')
b=rep(b,"| Safety caution | 1,000 ml or more within a rolling hour, or more than 1.5 × goal in a day (LOG-05) |","| Safety caution | More than 1,000 ml within a rolling hour, more than 2,000 ml within 3 hours, or more than 1.5 × goal in a day (LOG-05) |")
b=rep(b,"Defaults: 750 ml/hour pace note, 1,000 ml/hour or 1.5 × goal caution. Pending sign-off.","Defaults: one sip 50 to 250 ml; 500 ml in 10 minutes flagged; 750 ml in 30 minutes pace note; 1,000 ml in an hour, 2,000 ml in 3 hours or 1.5 × goal caution. Pending sign-off.")

# ---------------- 17 Nov: screens added to the mockup ----------------
a=rep(a,"Not now: nothing changes. No sip either way. |","Not now: nothing changes on the bottle and its owner hears nothing. The person can use the app without a bottle. No sip either way. |\n| Claimed | The owner, signing in again (new phone, reinstall, or after logging out) | \"Welcome back\": history, streak, points, warranty and Premium are restored. Straight to Home, with no consent or setup again. No sip. |")
a=rep(a,"- **Not a genuine tag:** \"We couldn't verify this bottle\".","- **Same person, new phone:** after the code, the server sees the bottle is already linked to this number and shows \"Welcome back\". Nothing is claimed or moved, and they go straight to Home.\n- **\"Not now\" to \"Make it yours?\":** the person sees \"No bottle, no problem\". They can add water by hand, get 7 days of Premium, and see a link to buy their own bottle (tap-to-log and 6 months of Premium).\n- **Not a genuine tag:** \"We couldn't verify this bottle\".")
a=rep(a,'and a link to buy a genuine bottle | Should |','and a link to buy a genuine bottle | Should |\n| NFC-23 | When the code is verified and the bottle is already linked to that number, show "Welcome back" and go to Home. No claim, no consent or setup again. | Must |\n| NFC-24 | "Not now" on "Make it yours?" changes nothing on the bottle and leads to a no-bottle path: manual logging, 7 days of Premium and a shop link | Should |')
SCREENS="""## Screens in the mockup

The tap-flow mockup (`hydration-care-nfc-flow.html`) has 21 screens. Every box in the flowchart has one. Screens 1 to 8 are final.

| # | Screen | What it shows | Flowchart step |
| --- | --- | --- | --- |
| 1 | Splash | Water rises around the bottle, then the app name | Start |
| 2 | Hold phone to bottle | Placeholder bottle with the NFC mark; the phone taps it in a loop | Person taps the NFC mark |
| 3 | No app: web page | "Activate your 1-year warranty", with a store button | App installed? No |
| 4 | Bottle found | The real model, a "Genuine" stamp and party poppers | Genuine tag? Yes |
| 5 | Enter mobile | Mobile number | Enter mobile number |
| 6 | Verify code | The code fills itself in from the SMS | OTP |
| 7 | Claimed + warranty | "It's yours", the verified seal, the warranty certificate and free Premium | Nobody yet |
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
| 18 | Myth or Fact | Guess, then the card flips to MYTH or FACT with a one-line reason | Not in the chart |
| 19 | Free period ending | The yearly plan at ₹1,499, about two weeks before free Premium ends | Offer the yearly plan |
| 20 | Not a genuine tag | "Couldn't verify", track by hand, buy a genuine bottle | Genuine tag? No |
| 21 | Warranty claim | Reason, invoice upload, submit | Not in the chart |

- "Sip logged" has no screen of its own: it is Home after a tap.
- The two answers to "Take it back?" lead to Home, with the sip logged or with a "Nothing changed" message.
- In the mockup, "Verify code" always continues to screen 7. Screens 11 and 12 open from the side menu or the Simulate panel.

## iOS vs Android behaviour"""
a=rep(a,"## iOS vs Android behaviour",SCREENS)

# ---------------- 17 Nov: Myth or Fact ----------------
a=rep(a,"| Name shown to a non-owner | Masked initial | Owner's first name |","| Name shown to a non-owner | Masked initial | Owner's first name |\n| Myth or Fact | Not covered | A daily card: guess Myth or Fact, then the card flips to show the answer. Today's card is free; the library is Premium. |")
MOF="""Details, offers and risks are in `boldstuff-subscription-growth-plan.html`.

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

**In the mockups:** screen 18 in `hydration-care-nfc-flow.html`, and "Myth or Fact" under Learn & share in `hydration-care-mockup.html`."""
a=rep(a,"Details, offers and risks are in `boldstuff-subscription-growth-plan.html`.",MOF)
a=rep(a,"- [ ] **App-store billing rules**","- [ ] **Myth or Fact cards:** nutritionist review of all 12 cards, and who writes new ones.\n- [ ] **App-store billing rules**")
a=rep(a,"| 18 | Myth or Fact | Guess, then the card flips to MYTH or FACT with a one-line reason | Not in the chart |","| 18 | Myth or Fact | Guess, then the card flips to MYTH or FACT with a one-line reason (see Myth or Fact) | Not in the chart |")

# ---------------- 17 Nov: working prototypes ----------------
a=rep(a,"| Myth or Fact | Not covered | A daily card:","| Prototypes | Screens only | Both mockups are fully clickable: every button works and taps are routed as in the flowchart |\n| Myth or Fact | Not covered | A daily card:")
a=rep(a,"- In the mockup, \"Verify code\" always continues to screen 7. Screens 11 and 12 open from the side menu or the Simulate panel.",
"- \"Verify code\" leads to screen 7, 11 or 12, depending on who has the bottle. Set this with the \"This bottle is\" switch in the panel.\n- The full app mockup (`hydration-care-mockup.html`) has 50 screens and follows the same rules, with a \"Tapped bottle is\" switch.\n\n## How the working prototypes behave\n\nEvery button and link in both mockups does something, and each tap is routed the way the server would route it.\n\n**Where a tap leads**\n\n| The bottle is | Not signed in | Signed in |\n| --- | --- | --- |\n| New | Bottle found → mobile → code → It's yours → consent → How tapping works → Home | Added in one tap, no code |\n| Mine | Bottle found → mobile → code → Welcome back → Home | Sip logged |\n| With someone else | Bottle found → mobile → code → Make it yours? | Make it yours? |\n| Not genuine | Couldn't verify | Couldn't verify |\n\nWith the app not installed, any tap opens the web page first. After install, the same route continues.\n\n**Rules the prototypes now show**\n\n| Area | Behaviour |\n| --- | --- |\n| Mobile number | \"Send code\" is refused unless the number has 10 digits |\n| Name | The name entered after claiming is used on Home |\n| \"Not now\" to \"Make it yours?\" | A person with no bottle goes to the no-bottle path. A person who already owns a bottle goes back to Home, and nothing changes. |\n| No bottle | \"How tapping works\" is skipped. Home shows a placeholder bottle and a \"Get a bottle\" link. Tapping any bottle is routed like a first tap. |\n| Not genuine, not signed in | \"Track by hand\" asks for the mobile number and code, then goes to consent and Home with no bottle |\n| Bottle moved | The bottle leaves the previous owner's Home. Their next tap asks \"Take it back?\". |\n| Removing a sip | Each logged sip can be removed, with Undo. In History, sips from today and yesterday can be deleted; older days are read-only. |\n| Warranty claim | Reason and invoice are required, a note and up to 4 photos are optional. After sending: a claim number, \"In review\", and \"Withdraw claim\". |\n| Premium | \"Continue with Premium\" opens the store's payment sheet. After paying, the app shows the plan and its renewal date, with \"Cancel subscription\". |\n| Support | A short form (mobile number and what went wrong) returns a ticket number |\n| Privacy | Privacy Policy and Terms open a summary. \"Download my data\" saves a file. \"Delete account\" asks for confirmation, then signs the user out. |\n| Shop links | Open boldstuff.in |\n| Sharing a Myth or Fact card | Uses the phone's share sheet |\n\nPayment, support tickets, claim numbers and the invoice are simulated in the prototypes. The help answers and the policy summary are drafts.")
a=rep(a,"| NFC-13 | Warranty claim flow in the app with invoice upload | Should |","| NFC-13 | Warranty claim in the app: a reason and the invoice are required; a note and up to 4 photos are optional. After sending, show a claim number and status, and allow the claim to be withdrawn. | Should |")
a=rep(a,"leads to a no-bottle path: manual logging, 7 days of Premium and a shop link | Should |","leads to a no-bottle path: manual logging, 7 days of Premium and a shop link. A person who already owns a bottle returns to Home instead. | Should |\n| NFC-25 | The mobile number must have 10 digits before a code is sent | Must |\n| NFC-26 | A logged sip can be removed, with Undo. Sips from today and yesterday can be deleted; older days are read-only. | Must |\n| NFC-27 | A user with no bottle skips \"How tapping works\". Home shows a placeholder bottle and a link to buy one. | Should |\n| NFC-28 | \"Contact support\" opens a short form and returns a ticket number | Should |\n| NFC-29 | Privacy Policy and Terms can be read from the consent screen without ticking the box. The user can download their data and delete their account. | Must |")
a=rep(a,"- One plan only: ₹1,499 a year, billed through the App Store or Google Play. No monthly plan.","- One plan only: ₹1,499 a year, billed through the App Store or Google Play. No monthly plan.\n- Buying opens the store's own payment sheet. After paying, the app shows the plan and its renewal date.\n- Cancelling keeps Premium until the paid year ends. \"Restore purchase\" is available.")

# ---------------- 17 Nov: confirmed ----------------
a=rep(a,"- [x] One sip is 50 to 250 ml.","- [x] Cancelling Premium keeps it active until the paid year ends. Sips can be deleted for today and yesterday only.\n- [x] One sip is 50 to 250 ml.")

# ---------------- 17 Nov: seal moved to Bottle found ----------------
a=rep(a,'| 4 | Bottle found | The real model, a "Genuine" stamp and party poppers | Genuine tag? Yes |','| 4 | Bottle found | The real model, the green VERIFIED seal on the bottle, a "Genuine" stamp and party poppers | Genuine tag? Yes |')
a=rep(a,"| 7 | Claimed + warranty | \"It's yours\", the verified seal, the warranty certificate and free Premium | Nobody yet |","| 7 | Claimed + warranty | \"It's yours\", the warranty certificate and free Premium | Nobody yet |")

# ---------------- md -> html ----------------
def inline(t):
    t=html.escape(t,quote=False)
    t=t.replace('&amp;#91;','[').replace('\\]',']').replace('\\*','&#42;').replace('\\_','_')
    t=re.sub(r'`([^`]+)`',r'<code>\1</code>',t)
    t=re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+)\)',r'<a href="\2">\1</a>',t)
    t=re.sub(r'\*\*([^*]+)\*\*',r'<b>\1</b>',t)
    return t
def md(src):
    out=[]; L=src.split('\n'); i=0
    while i<len(L):
        l=L[i]
        if l.startswith('```'):
            i+=1; buf=[]
            while i<len(L) and not L[i].startswith('```'): buf.append(html.escape(L[i])); i+=1
            out.append('<pre>'+'\n'.join(buf)+'</pre>'); i+=1; continue
        m=re.match(r'(#{1,3}) (.*)',l)
        if m:
            n=len(m.group(1)); out.append(f'<h{n}>{inline(m.group(2))}</h{n}>'); i+=1; continue
        if l.startswith('|'):
            rows=[]
            while i<len(L) and L[i].startswith('|'): rows.append(L[i]); i+=1
            cells=lambda r:[c.strip() for c in re.split(r'(?<!\\)\|',r.strip().strip('|'))]
            h=cells(rows[0]); body=rows[2:]
            t='<div class="tw"><table><tr>'+''.join(f'<th>{inline(c)}</th>' for c in h)+'</tr>'
            for r in body: t+='<tr>'+''.join(f'<td>{inline(c)}</td>' for c in cells(r))+'</tr>'
            out.append(t+'</table></div>'); continue
        if re.match(r'- \[[ x]\] ',l):
            t='<ul class="tasks">'
            while i<len(L) and re.match(r'- \[[ x]\] ',L[i]):
                done=L[i][3]=='x'; t+=f'<li class="{"done" if done else ""}"><span class="cb">{"✓" if done else ""}</span><span>{inline(L[i][6:])}</span></li>'; i+=1
            out.append(t+'</ul>'); continue
        if l.startswith('- '):
            t='<ul>'
            while i<len(L) and L[i].startswith('- '): t+=f'<li>{inline(L[i][2:])}</li>'; i+=1
            out.append(t+'</ul>'); continue
        if re.match(r'\d+\. ',l):
            t='<ol>'
            while i<len(L) and re.match(r'\d+\. ',L[i]): t+=f'<li>{inline(re.sub(r"^\d+\. ","",L[i]))}</li>'; i+=1
            out.append(t+'</ol>'); continue
        if l.strip()=='' : i+=1; continue
        out.append(f'<p>{inline(l)}</p>'); i+=1
    return '\n'.join(out)
h1=md(a); h2=md(b)
page=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>PRD: Single NFC Tag</title>
<style>
:root{{--bg:#F5F9FB;--card:#fff;--ink:#0B2540;--ink2:#4A6177;--line:#DCE7EE;--acc:#0A9CC7;--soft:#E0F4FA}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink);padding:20px 16px 70px;line-height:1.55}}
.wrap{{max-width:980px;margin:0 auto}}
.tabs{{display:flex;gap:6px;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:5}}
.tabs button{{font:inherit;font-weight:700;font-size:14px;padding:8px 16px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink2);cursor:pointer}}
.tabs button.on{{background:var(--acc);border-color:var(--acc);color:#fff}}
.tab{{display:none;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:24px;margin-top:8px}}.tab.on{{display:block}}
h1{{font-size:26px;letter-spacing:-.02em;line-height:1.2}}
h2{{font-size:19px;margin-top:30px;padding-top:18px;border-top:1px solid var(--line)}}
h3{{font-size:16px;margin-top:18px}}
p{{margin-top:10px;max-width:80ch}}
ul,ol{{margin:10px 0 0 20px}}li{{margin:5px 0;max-width:78ch}}
ul.tasks{{list-style:none;margin-left:0}}ul.tasks li{{display:flex;gap:8px}}
.cb{{flex:none;width:18px;height:18px;border-radius:5px;border:1.5px solid var(--ink2);display:grid;place-items:center;font-size:12px;margin-top:3px}}
li.done .cb{{background:var(--acc);border-color:var(--acc);color:#fff}}li.done span:last-child{{color:var(--ink2)}}
.tw{{overflow-x:auto;margin-top:12px}}
table{{border-collapse:collapse;width:100%;font-size:14px;min-width:560px}}
th,td{{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}}
th{{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink2);white-space:nowrap}}
code{{background:var(--soft);padding:1px 5px;border-radius:5px;font-size:.92em}}
pre{{background:#0B2540;color:#E6EEF5;padding:12px;border-radius:10px;margin-top:10px;overflow-x:auto;font-size:13px}}
a{{color:var(--acc)}}
</style></head><body><div class="wrap">
<div class="tabs"><button class="on" onclick="show(0)">PRD</button><button onclick="show(1)">Tech &amp; architecture</button></div>
<div class="tab on">{h1}</div>
<div class="tab">{h2}</div>
</div>
<script>function show(i){{document.querySelectorAll('.tab').forEach((t,k)=>t.classList.toggle('on',k===i));document.querySelectorAll('.tabs button').forEach((b,k)=>b.classList.toggle('on',k===i));scrollTo(0,0)}}</script>
</body></html>'''
open(os.path.join(HERE,'..','PRD-Single-NFC-Tag-v3.html'),'w').write(page)
open(os.path.join(HERE,'prd-v3-main.md'),'w').write(a); open(os.path.join(HERE,'prd-v3-tech.md'),'w').write(b)
print('ok',len(page))
