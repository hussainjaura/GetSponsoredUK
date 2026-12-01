const express = require("express");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Health check so we can confirm the backend is running
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "GetSponsoredUK" });
});

app.listen(PORT, () => {
  console.log(`GetSponsoredUK server running on http://localhost:${PORT}`);
});
