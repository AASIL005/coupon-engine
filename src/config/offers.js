// Demonstration rules based on publicly visible promotional examples.
// These are NOT verified internal Beyoung rules. Confirm all terms before production use.
module.exports = [
  {
    code: "YES10",
    type: "PERCENT",
    percentage: 10,
    maxDiscountPaise: 10000,
    minCartPaise: 0,
    paymentMethods: ["PREPAID"],
    description: "10% off, up to ₹100"
  },
  {
    code: "YES15",
    type: "PERCENT",
    percentage: 15,
    maxDiscountPaise: 30000,
    minCartPaise: 200000,
    // Assumption for this prototype: "above ₹1,999" means >= ₹2,000.
    paymentMethods: ["PREPAID"],
    description: "15% off, up to ₹300, on eligible carts"
  },
  {
    code: "FREEGIFT",
    type: "GIFT",
    giftValuePaise: 27500,
    minCartPaise: 0,
    paymentMethods: ["PREPAID"],
    description: "Free gift with advertised value ₹275"
  }
];
