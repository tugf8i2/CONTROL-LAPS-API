import { Router } from "express";
import authRoutes from "./auth.routes.js";
import ambienteRoutes from "./ambiente.routes.js";
import equipoRoutes from "./equipo.routes.js";
import userRoutes from "./user.routes.js";
import loanRoutes from "./loan.routes.js";
import incidentRoutes from "./incident.routes.js";
import dashboardRoutes from "./dashboard.routes.js";

import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/ambientes", authenticate, ambienteRoutes);
router.use("/equipos", authenticate, equipoRoutes);
router.use("/users", authenticate, authorize("ADMIN"), userRoutes);
router.use("/loans", loanRoutes);
router.use("/incidents", authenticate, incidentRoutes);
router.use("/dashboard", authenticate, authorize("ADMIN"), dashboardRoutes);

export default router;

