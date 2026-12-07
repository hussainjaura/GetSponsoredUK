import express from "express";
import helmet from "helmet";
import cors from "cors";
import env from "./config/env.js";
import healthRoutes from "./routes/health.routes.js";
import sponsorRoutes from "./routes/sponsors.routes.js";
import occupationRoutes from "./routes/occupations.routes.js";
import checkRoutes from "./routes/check.routes.js";
import metaRoutes from "./routes/meta.routes.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

// builds the express app without starting it, so tests and lambda can reuse it:
const app = express();

// trusts the one proxy in front of us (api gateway, or vite in dev) so rate limits see the real ip:
app.set("trust proxy", 1);

app.use(helmet());
// only lets our own frontend call the api from a browser:
app.use(cors({ origin: env.corsOrigins }));
app.use(express.json({ limit: "100kb" }));

app.use("/api/health", healthRoutes);
app.use("/api/sponsors", sponsorRoutes);
app.use("/api/occupations", occupationRoutes);
app.use("/api/check", checkRoutes);
app.use("/api/meta", metaRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
