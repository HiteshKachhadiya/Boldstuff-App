# What the admin panel can change, and what it costs

For the founder. 4 Dec 2026. Milestone 1 task: "List of admin items that need a lot of extra effort, to discuss with the founder".

You asked for everything to be changeable from admin. Most of it is cheap, because the settings engine is now built: adding a number or a switch to admin takes minutes. A few items are expensive or limited by Apple and Google. This page sorts them so you can decide what's needed for launch.

Effort is for one developer, and is an estimate.

## Easy: already built, or minutes to add

A number, a text or an on/off switch. The app picks up the change the next time it opens, with no app update.

| Item | Status |
|---|---|
| Free Premium months per new bottle, invite-a-friend months | Built |
| Points for 1 month of Premium, points per rupee, coupon validity and minimum order | Built |
| Support WhatsApp number and email | Built |
| Free or Premium, per feature (11 features) | Built |
| Daily goal limits, extra for activity, pregnancy and breastfeeding | Built |
| Safety limits: the 45-second wait, the 10 min / 30 min / 1 h / 3 h limits, the no-points cap | Built |
| Change log: who changed what, old and new value, when | Built |
| Reminder texts, hot-day temperature, renewal discount %, festival and first-order discount amounts | Minutes each, added with their feature |

## Medium: a page with a list to add, edit and order (2 to 5 days each)

| Item | Effort | Note |
|---|---|---|
| Learn cards in English, Hindi and Gujarati, each marked Free or Premium | 4 to 5 days | Text and picture editor, 3 languages side by side |
| Challenges and badges | 3 to 4 days | New challenges from the existing kinds (streak, daily goal, total) with their own numbers. A new kind of challenge needs an app update. |
| Push announcements to all users or a group | 3 days | With a preview and a schedule |
| Shop offers (first order, festival, 2+ bottles) | 3 to 4 days | Each offer picks from a fixed set of rewards |
| Add bottle tag IDs in bulk | 1 to 2 days | Upload a list |
| Users and bottles: search, move a bottle, block or delete a user | 4 to 5 days | Every action logged |

## Heavy or limited: needs your decision

| # | Item | Why it's hard | Suggestion |
|---|---|---|---|
| 1 | **Subscription prices** (Yearly Rs. 1,999, Lifetime Rs. 3,999) | Apple and Google charge the price set in their own consoles, not ours. Our admin can only choose between price options already set up in the stores. Each new price option needs store setup and sometimes review. | Set up 3 or 4 price options per plan in the stores now; admin picks which one the app shows (about 3 days). A truly free-form price from admin isn't possible. This is your open decision on store prices. |
| 2 | **Every text on every screen** | Means a full text editor for the whole app, in every language, with a risk of broken layouts | Only key texts (offers, announcements, reminders, Learn). Other text changes come with app updates. About 2 to 3 weeks if you want everything. |
| 3 | **Different values for different groups** (by city, new or old users, A/B tests) | Every setting would need rules on who gets it | After launch, if needed. About 2 weeks. |
| 4 | **Changing how the goal is worked out** (not just its numbers) | The formula is code, checked against the research. Changing it from admin risks wrong goals. | Keep the formula in the app; admin changes its numbers (already built). Any formula change is checked by the nutritionist and shipped in an update. |
| 5 | **Family and leaderboard reports** | Charts and exports are a small analytics product | Use PostHog (already planned) for reports; admin shows simple counts. Full reports in admin about 1 to 2 weeks. |
| 6 | **Shop products, photos and stock** | They live in Shopify | Keep them in Shopify. The app reads them from there. No admin work needed. |

## What we suggest for launch

- **Yes:** everything in Easy and Medium, plus heavy item 1 with fixed price options, and items 4 and 6 as suggested.
- **After launch, if needed:** heavy items 2, 3 and 5.

## Decisions we need from you

1. Store prices: are 3 or 4 fixed price options per plan, chosen from admin, enough?
2. Are you OK with heavy items 2, 3 and 5 coming after launch?
