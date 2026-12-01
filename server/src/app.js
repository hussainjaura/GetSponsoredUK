import express from "express";
import healthRoutes from "./routes/health.routes.js";

// builds the express app without starting it, so tests and lambda can reuse it:
const app = express();

app.use(express.json());

app.use("/api/health", healthRoutes);

export default app;
