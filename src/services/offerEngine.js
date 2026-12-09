const offers = require("../config/offers");

function assertRequest(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Request body must be a JSON object.");
  }
  if (!Number.isSafeInteger(input.cartTotalPaise) || input.cartTotalPaise < 0) {
    throw new Error("cartTotalPaise must be a non-negative safe integer.");
  }
  if (!["PREPAID", "COD"].includes(input.paymentMethod)) {
    throw new Error("paymentMethod must be PREPAID or COD.");
  }
}

function evaluateOne(offer, cartTotalPaise, paymentMethod) {
  const reasons = [];
  if (!offer.paymentMethods.includes(paymentMethod)) {
    reasons.push(`Requires ${offer.paymentMethods.join(" or ")} payment`);
  }
  if (cartTotalPaise < offer.minCartPaise) {
    reasons.push(`Add ₹${((offer.minCartPaise - cartTotalPaise) / 100).toFixed(2)} more`);
  }

  if (reasons.length) {
    return { ...offer, eligible: false, reasons };
  }

  if (offer.type === "PERCENT") {
    const rawDiscount = Math.round((cartTotalPaise * offer.percentage) / 100);
    const discountPaise = Math.min(rawDiscount, offer.maxDiscountPaise, cartTotalPaise);
    return {
      code: offer.code,
      type: offer.type,
      description: offer.description,
      eligible: true,
      discountPaise,
      savingsLabel: `Save ₹${(discountPaise / 100).toFixed(2)}`
    };
  }

  return {
    code: offer.code,
    type: offer.type,
    description: offer.description,
    eligible: true,
    discountPaise: 0,
    giftValuePaise: offer.giftValuePaise,
    savingsLabel: `Gift worth ₹${(offer.giftValuePaise / 100).toFixed(2)}`,
    isNonCashBenefit: true
  };
}

function evaluateOffers(input) {
  assertRequest(input);

  const evaluated = offers.map((offer) =>
    evaluateOne(offer, input.cartTotalPaise, input.paymentMethod)
  );
  const eligible = evaluated.filter((offer) => offer.eligible);
  const monetaryOffers = eligible
    .filter((offer) => offer.type === "PERCENT")
    .sort((a, b) => b.discountPaise - a.discountPaise);

  const recommendedOffer = monetaryOffers[0] || null;
  const appliedDiscountPaise = recommendedOffer ? recommendedOffer.discountPaise : 0;

  const nudges = evaluated
    .filter((offer) => !offer.eligible && offer.reasons?.some((r) => r.startsWith("Add ₹")))
    .map((offer) => ({
      code: offer.code,
      message: offer.reasons.find((r) => r.startsWith("Add ₹"))
    }));

  return {
    currency: "INR",
    cartTotalPaise: input.cartTotalPaise,
    paymentMethod: input.paymentMethod,
    recommendedOffer: recommendedOffer
      ? {
          code: recommendedOffer.code,
          discountPaise: recommendedOffer.discountPaise,
          description: recommendedOffer.description
        }
      : null,
    finalAmountPaise: input.cartTotalPaise - appliedDiscountPaise,
    eligibleOffers: eligible,
    ineligibleOffers: evaluated.filter((offer) => !offer.eligible),
    nudges,
    selectionPolicy: "Highest eligible direct monetary discount; non-cash benefits are displayed separately."
  };
}

module.exports = { evaluateOffers };
