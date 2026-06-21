import { Router } from "express";
import authRoutes from "./authRoutes";
import linkRoutes from "./linkRoutes";
import analyticsRoutes from "./analyticsRoutes";

const apiRouter = Router();

// Mount individual sub-routers
apiRouter.use("/auth", authRoutes);
apiRouter.use("/links", linkRoutes);
apiRouter.use("/analytics", analyticsRoutes);

export default apiRouter;
