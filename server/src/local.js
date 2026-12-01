import app from "./app.js";
import env from "./config/env.js";

const PORT = env.port;

// only used for local dev, lambda uses lambda.js later:
app.listen(PORT, () => {
  console.log(`GetSponsoredUK server running on http://localhost:${PORT}`);
});
