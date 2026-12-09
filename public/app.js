const form = document.querySelector("#cart-form");
const result = document.querySelector("#result");

const money = (paise) => `₹${(paise / 100).toFixed(2)}`;

function render(data) {
  const recommended = data.recommendedOffer;
  const eligible = data.eligibleOffers || [];
  const alternatives = eligible.filter((offer) => offer.code !== recommended?.code);

  result.innerHTML = `
    ${recommended ? `
      <div class="recommended">
        <div class="tag">Recommended · best monetary saving</div>
        <div class="offer-title">${recommended.code}</div>
        <div class="amount">${money(recommended.discountPaise)} OFF</div>
        <div class="muted">${recommended.description}</div>
      </div>` : `<p>No eligible monetary coupon for this cart and payment method.</p>`}
    <div class="row"><span>Cart total</span><strong>${money(data.cartTotalPaise)}</strong></div>
    <div class="row"><span>Coupon discount</span><strong>−${money(recommended?.discountPaise || 0)}</strong></div>
    <div class="row"><strong>Payable amount</strong><strong>${money(data.finalAmountPaise)}</strong></div>
    <div class="offer-list">
      <h3>Other eligible offers</h3>
      ${alternatives.length ? alternatives.map((offer) => `
        <div class="row">
          <span><strong>${offer.code}</strong><br><small>${offer.description}</small></span>
          <strong>${offer.type === "GIFT" ? `Gift worth ${money(offer.giftValuePaise)}` : money(offer.discountPaise) + " off"}</strong>
        </div>`).join("") : `<p class="muted">No other eligible offers.</p>`}
    </div>
    ${(data.nudges || []).map((nudge) => `<div class="nudge">${nudge.code}: ${nudge.message}</div>`).join("")}
    <p class="muted"><small>${data.selectionPolicy}</small></p>
  `;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const rupees = Number(document.querySelector("#cart-total").value);
  if (!Number.isFinite(rupees) || rupees < 0) {
    result.innerHTML = `<p class="error">Enter a valid non-negative cart total.</p>`;
    return;
  }

  const cartTotalPaise = Math.round(rupees * 100);
  result.textContent = "Calculating eligible offers…";

  try {
    const response = await fetch("/offers/best", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cartTotalPaise,
        paymentMethod: document.querySelector("#payment-method").value
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Unable to calculate offers.");
    render(data);
  } catch (error) {
    result.innerHTML = `<p class="error">${error.message}</p>`;
  }
});

form.requestSubmit();
