# Hydration Care by Boldstuff

Product documents and clickable mockups for the Hydration Care app. Open any `.html` file in a browser.

## Files

| File | What it is |
| --- | --- |
| `hydration-care-nfc-flow.html` | Tap-flow mockup: 21 screens, real bottle photos, fully clickable |
| `hydration-care-mockup.html` | Full app mockup: 50 screens, 3 themes, fully clickable |
| `first-tap-flowchart.html` | The bottle tap flowchart (needs internet once, to load the chart library) |
| `PRD-Single-NFC-Tag-v3.html` | PRD version 3, with the Tech and architecture tab |
| `boldstuff-subscription-growth-plan.html` | Subscription and growth plan |
| `Hydration Care by Boldstuff – Software Requirements Specification (SRS) v1.0 (1).pdf` | The original SRS |
| `PRD-Single-NFC-Tag.docx`, `PRD-Tech-and-Architecture.docx` | PRD version 2 exports (out of date) |

## Changing the PRD

The PRD page is generated. Do not edit `PRD-Single-NFC-Tag-v3.html` by hand.

1. Add the change to `prd-source/build_prd.py`.
2. Run `python3 prd-source/build_prd.py`.

It needs only Python 3, with no packages to install.

## Seeing what changed

```
git log --oneline
git diff
```
