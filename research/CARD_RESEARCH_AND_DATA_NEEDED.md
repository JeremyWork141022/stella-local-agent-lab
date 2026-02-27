# CARD_RESEARCH_AND_DATA_NEEDED.md

Last updated: 2026-02-27
Purpose: research baseline + required inputs for spending optimization.

## 1) Bilt Mastercard (Jeremy) — researched first

### What matters most (critical rule)
- You generally need **at least 5 transactions in a statement period** to unlock full points earning structure, including earning points on rent.
- If this threshold is missed, the value of using Bilt for rent can drop materially.

### Known earning structure (needs final in-app statement verification)
- Rent: typically 1x on rent, capped at 100,000 rent points/year.
- Dining: typically 3x.
- Travel: typically 2x.
- Other spend: typically 1x.
- Rent Day promo mechanics may add complexity (usually bonus opportunities on the 1st).

### Bilt optimization risks to avoid
- Missing the 5-transaction requirement in any statement cycle.
- Statement-cycle timing mismatch (rent posting near cycle close can create edge cases).
- Using Bilt for low-value non-rent spend that would earn better elsewhere (unless needed for the 5-transaction threshold).

### Data needed from Jeremy for Bilt optimization
1. Statement close date + due date for Bilt.
2. Typical rent amount and date rent posts.
3. Current way you hit the 5-transaction threshold (if any).
4. Whether you can put 4 tiny recurring charges on Bilt monthly (safe autopilot method).
5. Whether you care more about cash-back simplicity or transfer-point upside.

---

## 2) Amex Gold (Helena primary, Jeremy AU)

### High-value categories (to verify in account terms)
- Strong earn on dining and U.S. supermarkets.
- Annual fee is meaningful; value depends on actually using monthly/semiannual credits.

### Optimization logic focus
- Use for high-multiplier categories only.
- Track credits you naturally use vs credits that force extra spending.

### Data needed
1. Exact annual fee on your account and renewal month.
2. Which Amex Gold credits you actually use today (Uber/Uber Eats, dining partners, other current credits).
3. Monthly spend in dining + U.S. grocery.
4. Whether points are redeemed for travel transfers or simple cash-like value.

---

## 3) Chase Amazon Prime card

### Known baseline
- Strong for Amazon / Whole Foods spend (with eligible Prime membership).
- Solid for selected everyday categories; baseline elsewhere is lower.

### Optimization logic focus
- Keep this as default for Amazon ecosystem purchases.
- Check whether any overlapping category should move to Amex Gold or Freedom Unlimited.

### Data needed
1. Whether Prime membership is always active.
2. Monthly Amazon + Whole Foods spend.
3. Gas / transit / dining allocation currently on this card.

---

## 4) Chase Freedom Unlimited (Helena)

### Known baseline
- Useful no-fee general-use card with elevated rates in certain categories.
- Good as fallback for uncategorized spend when better multipliers are not available.

### Optimization logic focus
- Use as catch-all where it beats 1x alternatives.
- Combine with Amazon/Amex category logic to avoid overlap mistakes.

### Data needed
1. Whether this card is currently used as daily default.
2. Any active intro APR / promo period that changes priorities.
3. Current monthly spend by category on this card.

---

## Cross-card optimization data needed (from Jeremy + Helena)

To produce a real optimized rule-set, we need:
1. Last 2-3 months spending by category and by card.
2. Which subscriptions/recurring bills can be reassigned.
3. Any merchants where Amex is not accepted.
4. Foreign spend frequency.
5. Whether optimization target is:
   - max net dollar value,
   - lowest complexity,
   - or balanced.

---

## Proposed implementation order
1. Lock Bilt autopilot so rent points are never missed (highest priority).
2. Assign fixed category owners (Amex Gold vs Amazon Prime vs CFU).
3. Build a one-page "use this card for X" cheat sheet.
4. Add monthly check for missed credits and leakage.

---

## Source notes (research snapshot)
- Chase Freedom Unlimited offer/terms page (Chase official) — fetched 2026-02-27.
- Chase Amazon Prime card page (Chase official) — fetched 2026-02-27.
- Bilt details and 5-transaction rule references (The Points Guy summary of Bilt terms/behavior) — fetched 2026-02-27.
- Amex Gold details were partially blocked on official pages in this environment; provisional baseline recorded and flagged for in-account verification.
