const request = require("supertest");
const app = require("../src/server");
const { evaluateOffers } = require("../src/services/offerEngine");

describe("offer engine calculations", () => {
  test("recommends YES15 for a prepaid cart of ₹2,500", () => {
    const result = evaluateOffers({ cartTotalPaise: 250000, paymentMethod: "PREPAID" });
    expect(result.recommendedOffer.code).toBe("YES15");
    expect(result.recommendedOffer.discountPaise).toBe(30000);
    expect(result.finalAmountPaise).toBe(220000);
  });

  test("caps YES10 at ₹100", () => {
    const result = evaluateOffers({ cartTotalPaise: 250000, paymentMethod: "PREPAID" });
    const yes10 = result.eligibleOffers.find((offer) => offer.code === "YES10");
    expect(yes10.discountPaise).toBe(10000);
  });

  test("keeps gift value separate from cash discount", () => {
    const result = evaluateOffers({ cartTotalPaise: 99800, paymentMethod: "PREPAID" });
    const gift = result.eligibleOffers.find((offer) => offer.code === "FREEGIFT");
    expect(gift.isNonCashBenefit).toBe(true);
    expect(gift.discountPaise).toBe(0);
    expect(result.recommendedOffer.discountPaise).toBe(9980);
  });

  test("does not return prepaid offers for COD", () => {
    const result = evaluateOffers({ cartTotalPaise: 250000, paymentMethod: "COD" });
    expect(result.recommendedOffer).toBeNull();
    expect(result.eligibleOffers).toHaveLength(0);
  });

  test("rejects invalid request values", () => {
    expect(() => evaluateOffers({ cartTotalPaise: -1, paymentMethod: "PREPAID" })).toThrow();
    expect(() => evaluateOffers({ cartTotalPaise: 10000, paymentMethod: "UPI" })).toThrow();
  });
});

describe("HTTP API", () => {
  test("POST /offers/best returns a recommendation", async () => {
    const response = await request(app)
      .post("/offers/best")
      .send({ cartTotalPaise: 250000, paymentMethod: "PREPAID" });
    expect(response.status).toBe(200);
    expect(response.body.recommendedOffer.code).toBe("YES15");
  });

  test("POST /offers/best rejects malformed input", async () => {
    const response = await request(app)
      .post("/offers/best")
      .send({ cartTotalPaise: "2500", paymentMethod: "PREPAID" });
    expect(response.status).toBe(400);
  });
});
