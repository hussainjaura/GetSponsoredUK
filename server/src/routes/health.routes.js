import { Router } from "express";

const router = Router();

// lets us confirm the backend is up:
router.get("/", (req, res) => {
  res.json({ status: "ok", app: "GetSponsoredUK" });
});

export default router;
