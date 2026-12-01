import app from "./app.js";

const PORT = process.env.PORT || 5000;

// only used for local dev, lambda uses lambda.js later:
app.listen(PORT, () => {
  console.log(`GetSponsoredUK server running on http://localhost:${PORT}`);
});
