import "dotenv/config";
import express from "express";
import cors from "cors";
import apiRouter from "./routes/index";
import { RedirectController } from "./controllers/redirectController";
import { errorHandler } from "./middleware/errorHandler";
import { NotFoundError } from "./utils/errors";

const app = express();

// Standard middleware
app.use(cors());
app.use(express.json());

// API base welcome route
app.get("/api", (req, res) => {
  res.json({
    message: "Welcome to the LinkNest API",
    version: "1.0.0",
  });
});

// Mount modular API routes under /api
app.use("/api", apiRouter);

// Root level redirect endpoint for shortCodes
app.get("/:shortCode", RedirectController.handleRedirect);

// Handle undefined routes
app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.originalUrl} not found`));
});

// Global central error handler middleware
app.use(errorHandler);

export default app;
