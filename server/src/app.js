import express from "express";
import helmet from "helmet";
import cors from "cors";
import env from "./config/env.js";
import healthRoutes from "./routes/health.routes.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

// builds the express app without starting it, so tests and lambda can reuse it:
const app = express();

app.use(helmet());
// only lets our own frontend call the api from a browser:
app.use(cors({ origin: env.corsOrigins }));
app.use(express.json({ limit: "100kb" }));

app.use("/api/health", healthRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
