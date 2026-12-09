const express = require("express");
const path = require("path");
const { evaluateOffers } = require("./services/offerEngine");

const app = express();
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "../public")));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/offers/best", (req, res) => {
  try {
    const result = evaluateOffers(req.body);
    res.json(result);
  } catch (error) {
    res.status(400).json({
      error: "INVALID_REQUEST",
      message: error.message
    });
  }
});

app.use((error, _req, res, _next) => {
  res.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
    message: "An unexpected error occurred."
  });
});

const port = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Coupon engine running at http://localhost:${port}`);
  });
}

module.exports = app;
