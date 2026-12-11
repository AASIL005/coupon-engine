# Beyoung Coupon Engine (Demonstration)

A small Node.js/Express coupon recommendation prototype with a plain HTML/CSS/JavaScript checkout interface.

> **Important:** This is an independent demonstration project, not affiliated with Beyoung or any other application. The sample offer rules are illustrative and based on publicly visible promotional examples. They are not verified internal business rules. Confirm current eligibility, stacking, thresholds and terms before treating them as accurate.


## Problem & Solution

**Problem:** Customers may struggle to identify which available coupon gives them the best discount on their cart.

**Solution:** Built an independent backend coupon recommendation engine that evaluates coupon eligibility, compares applicable discounts, and recommends the best offer through REST APIs.


## What it demonstrates

- Evaluates offers against cart value and payment method.
- Recommends the highest eligible direct monetary discount.
- Displays non-cash benefits such as gifts separately.
- Returns threshold nudges for currently ineligible offers.
- Uses integer paise for money calculations to avoid floating-point currency errors.
- Includes unit and HTTP API tests.

## Key Benefits
- Automated coupon selection.
- Validates coupon eligibility.
- Recommends the best applicable discount.
- Reduces manual coupon comparison.

*An independent project inspired by e-commerce coupon selection, not an official Beyoung system.*

## Frontend Preview

![Beyoung Coupon Engine Frontend](src/screenshot/frontend1.png)

## Requirements

- Node.js 18+
- npm

## Run locally

```bash
npm install
npm test
npm start
```

Open http://localhost:3000.

## API

`POST /offers/best`

Request:

```json
{
  "cartTotalPaise": 250000,
  "paymentMethod": "PREPAID"
}
```

Money is represented in paise: ₹2,500 = 250000 paise.

The API returns the recommended monetary offer, eligible and ineligible offers, final amount and threshold nudges.

## Design decisions

1. **Backend is authoritative.** The browser submits cart facts; the server validates and calculates the discount.
2. **Money uses integer paise.** Avoids common binary floating-point errors in currency calculations.
3. **Recommendation is separate from presentation.** The engine chooses the best direct monetary discount; the UI can show alternatives and gifts separately.
4. **Gifts are not cash discounts.** An advertised gift value is shown as a non-cash benefit and is not subtracted from the payable amount.
5. **No stacking in this version.** Only one monetary coupon is recommended. Stacking rules require explicit business configuration.

## Known limitations / next engineering steps

- The prototype accepts a cart total rather than deriving eligible subtotal from trusted product records.
- Offer definitions are static sample configuration, not persisted in a database.
- No customer-specific eligibility, usage limits, coupon inventory or redemption transaction is implemented.
- Production redemption needs atomic usage reservation, idempotency keys, audit logs and final server-side recalculation at order creation.
- The YES15 threshold is represented as ₹2,000 minimum based on the interpretation of "above ₹1,999"; verify the exact merchant terms.
- Shipping, taxes, gift inventory and product exclusions are not modeled.

## Suggested production evolution

Move offer definitions into a versioned database model, add a quote endpoint and a separate redemption endpoint, then atomically reserve coupon usage when the order is created. Keep the final order total immutable and auditable.
