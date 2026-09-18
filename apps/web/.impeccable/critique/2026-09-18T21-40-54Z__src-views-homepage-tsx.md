---
target: home page (src/views/HomePage.tsx)
total_score: 22
max_score: 32
na_heuristics: 7,10
p0_count: 1
p1_count: 3
target_identity: "file:/Users/mehdiwafiq/Sviluppo/denqr/apps/web/src/views/HomePage.tsx"
target_fingerprint: "sha256:de12773ab3321bcfbdf90384fbda6c49e889c0a265a26fc9ab631f7326fe7d4b"
target_path: /Users/mehdiwafiq/Sviluppo/denqr/apps/web/src/views/HomePage.tsx
timestamp: 2026-09-18T21-40-54Z
slug: src-views-homepage-tsx
---
## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|---|---|---|
| 1 | Visibility of System Status | 3/4 | Live QR preview + step indicator + honest "Dati dimostrativi" label on the mock dashboard; the selected type in `QrTypeMenu` has no visible active state |
| 2 | Match Between System and Real World | 3/4 | Restaurant/shop-specific copy throughout; header nav says "Shop"/"About" in an otherwise all-Italian interface |
| 3 | User Control and Freedom | 3/4 | Type and mode are freely reversible; no "change type" control reachable from inside step 1 of the builder itself |
| 4 | Consistency and Standards | 3/4 | Consistent card/icon-tile system; indigo — documented as "stato selezionato, non brand" — also appears as a plain decorative accent on a feature-card icon and a chart segment |
| 5 | Error Prevention | 2/4 | Only a static hint under the URL field; no observable inline validation state |
| 6 | Recognition Rather Than Recall | 3/4 | Icons + labels always visible; live preview removes the need to remember input |
| 7 | Flexibility and Efficiency of Use | n/a | Persuade-mode marketing page, not a repeat-use workspace |
| 8 | Aesthetic and Minimalist Design | 3/4 | Restrained per section, but the hero fold alone stacks 2 CTAs + an 8-item type menu + a full form before the first scroll ends |
| 9 | Help Recognize/Diagnose/Recover from Errors | 2/4 | No error state observed in this pass; can't confirm real-time validation quality |
| 10 | Help and Documentation | n/a | Marketing surface; "Scopri come funziona" serves as lightweight help, full docs not expected here |
| **Total** | | **22/32** | **Acceptable (69%)** |

## Design Specificity Verdict

**LLM assessment**: The page is authored with real specificity for its stated audience, not a generic QR-SaaS template. The solutions section literally shows a restaurant table standee with "Scansiona il menu," the four use-cases are ristoranti/negozi/professionisti/eventi, and every QR on the page (hero phone, standee, final CTA) is rendered by the same engine that produces the download — a "what you see is what you get" detail almost no competitor bothers with. The stats band explicitly refuses invented business metrics; code comments confirm this was a deliberate anti-fabrication decision. That specificity is undermined by two pieces of unfinished placeholder content that read as generic-SaaS: the testimonials section (a "CEO, Fashion Brand" quote that doesn't match the stated audience at all) and the header nav's English "Shop"/"About" labels.

**Deterministic scan**: CLI static scan (`impeccable detect --json` over `HomePage.tsx` + `components/home/`) returned 0 findings — it doesn't evaluate rendered/computed styles. The live browser-injected detector found **39 anti-patterns**: `text-overflow` (14), `nested-cards` (7), `tiny-text` (5), `undersized-ui-text` (4), `low-contrast` (2), `cramped-padding` (2), `icon-tile-stack` (3), `gpt-thin-border-wide-shadow` (1).

I independently re-verified the two largest buckets against the live page rather than relay them as-is:

- **The 14 `text-overflow` findings are false positives.** They all fire on `<span className="truncate">` elements (QR-type grid descriptions, country-list labels) where `scrollWidth > clientWidth` is the *expected* signature of a correctly working `text-overflow: ellipsis` truncation, not visual spillage. Screenshot confirms clean ellipsis rendering with no overflow. The detector's overflow heuristic doesn't account for `overflow:hidden` + `text-overflow:ellipsis`.
- **The `low-contrast` findings are real** — I confirmed a third instance beyond the detector's two: the helper text under the builder's URL field (`text-ink-subtle`, `#94a3b8` on white) measures **2.56:1**, and PRODUCT.md sets the project's own bar at ≥4.5:1. This is folded into Priority Issue #4 below.
- **`nested-cards` (7)** is mostly the `AnalyticsSection` dashboard mockup, which is deliberately built from the same nested card/box components the real `/dashboard` uses — defensible there, not a fix-now item, but worth a second look if it recurs elsewhere.
- **`icon-tile-stack` (3)** lands on all three `FeatureCards` — icon tile directly above an h3 heading. This is worth taking seriously here specifically because PRODUCT.md's own anti-reference names this exact pattern ("icone bootstrap-like intercambiabili... badge e bordi ovunque senza motivo") as what the product must *not* look like.

**Visual overlays**: Browser injection succeeded; the live-server used for the scan has been stopped (confirmed via failed `curl` after kill). No persistent overlay is left running — this was a one-time evidence pass, not a standing tool.

## Overall Impression

This home page clears the bar for "authored for DenQr," not "assembled from a QR-SaaS template" — the real, scannable QR codes everywhere and the refusal to fabricate stats are the tell. What holds it back from Good (28+) is unfinished/placeholder content that contradicts the page's own honesty pattern (fake testimonials next to an honestly-labeled "Dati dimostrativi" mockup), one shipped mobile layout bug, and a trust gap at the exact moment the builder asks the visitor to choose Dinamico.

## What's Working

- **Real, scannable QR everywhere.** The hero phone, the solutions-section standee, and the final CTA all render through the same engine that produces the downloadable file — this directly demonstrates the product's core promise ("l'anteprima è la verità") instead of just claiming it.
- **Refusal to fabricate metrics.** `StatsBand` and `AnalyticsSection` stick to verifiable product facts (26 tipi, 3 formati, an honestly-labeled "Dati dimostrativi" mock) instead of the fake-growth-number pattern (`+320%` with no source) that's standard on generic SaaS landing pages.
- **Audience-specific solutions section.** Four use-cases (ristoranti/negozi/professionisti/eventi) paired with a restaurant-table photograph and menu-standee copy speak directly to the stated small-business audience rather than "for every business" filler.

## Priority Issues

**[P0] Mobile hero card overlaps the phone's CTA replica**
- **What**: At ~390px width, the "Traccia i risultati" floating card (`HomeHero.tsx`, `HOME_HERO.cards`, positioned `bottom-[26%] -left-3`) visually collides with the "SCANSIONA" pill inside the phone-screen mockup, covering its icon.
- **Why it matters**: This is the first visual a mobile visitor sees, and mobile is where this audience (piccole imprese, spesso senza competenze di design) most likely lands. It reads as broken on first impression, directly undercutting the stated "precisa e affidabile" brand personality.
- **Fix**: The code already hides odd-indexed cards below `sm` (`i % 2 === 1 && 'hidden sm:flex'`), but this card is at index 2 (even), so it stays visible and collides. Either fold it into the hidden set below `sm`, or reposition it clear of the phone glass.
- **Suggested command**: `/impeccable adapt`

**[P1] Fake testimonials shipped without disclosure**
- **What**: `HOME_TESTIMONIALS`, rendered in `HomePage.tsx`'s "Cosa dicono i nostri clienti" section, are explicitly commented in code as placeholders ("non sono recensioni reali") but render with realistic names/roles ("Martina R., CEO, Fashion Brand") and no visible "esempio" label.
- **Why it matters**: Real integrity/legal exposure if this ships as-is, and it breaks the audience specificity that's otherwise a strength — a Fashion Brand CEO doesn't represent ristoratori/negozianti/freelance. It also sits right before the FAQ/final-CTA trust moment.
- **Fix**: Apply the same pattern already used for `SocialProof` — gate the section to render nothing until real, authorized quotes exist — rather than shipping fabricated ones.
- **Suggested command**: `/impeccable harden`

**[P1] Unexplained premium gate contradicts the hero's own trust claim**
- **What**: The Dinamico option in the inline builder shows a crown icon with no inline price/limit text, directly below a hero trust-bullet reading "Nessuna carta di credito."
- **Why it matters**: For a non-design-savvy audience, an unexplained crown at the exact decision point creates doubt about whether continuing will demand payment — undermining the reassurance the hero just gave, at a high-stakes moment (PRODUCT.md's own principle: "gerarchia leggibile a colpo d'occhio... senza dover leggere il testo").
- **Fix**: Add a one-line inline note near the crown (e.g. "incluso nel piano gratuito fino a X scansioni") instead of the generic feature-benefit tip currently shown.
- **Suggested command**: `/impeccable clarify`

**[P1] Muted/helper text fails the project's own contrast bar**
- **What**: Confirmed by both the detector and independent measurement: `text-ink-subtle` (`#94a3b8`) on white — used for the builder's URL-field helper text — measures **2.56:1**; a second instance the detector flagged (`#d9950a` on `#fff6e0`) measures **2.4:1**. PRODUCT.md sets ≥4.5:1 as this project's own accessibility floor.
- **Why it matters**: This isn't a generic best-practice nitpick — it's a documented project requirement that these two instances don't meet, on body/helper text a first-time user needs to read to avoid a mistake.
- **Fix**: Darken `text-ink-subtle` for this use, or move critical helper copy to `text-ink-muted`/`text-ink` where it carries instruction rather than decoration.
- **Suggested command**: `/impeccable audit`

**[P2] `QrTypeMenu` exceeds the ≤4-choice guideline with no scroll affordance**
- **What**: `QrTypeMenu` renders 7 type shortcuts + "E molto altro" (8 total) in a `no-scrollbar overflow-x-auto` row with no visual hint (fade, gradient, chevron) that more items exist off-screen; on mobile, "Musica" is cut mid-label at the fold edge.
- **Why it matters**: A first-timer may reasonably conclude the visible items are the only QR types DenQr offers, undercutting the 26-type catalog the stats band just advertised.
- **Fix**: Add a right-edge gradient mask, or ensure a partial next-item peek, to signal scrollability.
- **Suggested command**: `/impeccable layout`

## Persona Red Flags

**Jordan (First-Timer)**
- Sees the Dinamico crown icon immediately after the hero's "Nessuna carta di credito" promise, with no inline explanation — genuinely unsure whether choosing it will ask for payment.
- The `QrTypeMenu` row cuts off after ~5 visible items with no scroll cue; Jordan may assume those are the only QR types DenQr supports and never discover the rest of the catalog.

**Casey (Distracted Mobile User)**
- The "Traccia i risultati" floating card overlaps the "SCANSIONA" button graphic in the hero phone mockup — visual noise exactly where the core value proposition (a working QR) is being demonstrated.
- Between the hero and the next primary CTA (`AnalyticsSection`'s "Inizia a monitorare"), Casey scrolls through the full builder, `StatsBand`, and `SolutionsSection` with no persistent CTA — easy to lose momentum one-handed on a phone.

**Riley (Deliberate Stress Tester)**
- Finds the testimonials are unverifiable placeholders ("Martina R., CEO, Fashion Brand") with no company to check, unlike the analytics mockup which is honestly labeled "Dati dimostrativi" — the inconsistency itself is a tell that this is unfinished content, not a deliberate choice.
- Notices indigo — documented in PRODUCT.md as reserved for "selected/active state" — also used as a plain decorative accent on the "QR Code dinamici" feature-card icon and the analytics donut chart, a direct drift from the project's own stated color rule.

## Minor Observations

- Header nav uses English "Shop"/"About" in an otherwise all-Italian interface — small, but breaks the "diretta, poche parole" voice PRODUCT.md sets. Fix: rename to "Prezzi"/"Chi siamo."
- All three `FeatureCards` use the icon-tile-above-heading pattern PRODUCT.md's own anti-reference names as generic-SaaS-builder ("icone bootstrap-like intercambiabili"). Worth a second look even though the detector flagging it (`icon-tile-stack` ×3) is mechanical, not aesthetic judgment.
- `nested-cards` (×7, detector) is mostly the `AnalyticsSection` dashboard mockup deliberately reusing real dashboard components — acceptable there; flag only if the pattern spreads elsewhere.
- `SocialProof` correctly renders nothing until real logos exist — but that currently leaves zero third-party trust signal on the page until the (fake) testimonials are fixed. Worth at least one authentic client quote before launch.
- No visible price anywhere on the home page itself; both the builder's crown and the final CTA's "Vedi i piani" require leaving the page to learn cost.
- Detector also flagged `tiny-text` (×5, 10.5–11px body text) and `undersized-ui-text` (×4, 10.5px functional labels like "Menu digitale", "Dati dimostrativi") — none individually severe, but worth a pass if `/impeccable typeset` runs.

## Questions to Consider

1. If the testimonials are admittedly fabricated placeholders in the code comments, why doesn't this section self-gate the way `SocialProof` already does?
2. The hero promises "Nessuna carta di credito," but the very first choice in the builder (Dinamico) is marked with a crown — is the product actually free end-to-end, or does "free" only cover Statico, and should the hero say so if it doesn't?
3. PRODUCT.md states indigo is reserved for selected/active states, not brand decoration — why does it appear as a plain accent on a feature-card icon and a chart segment on this same page?
