import { Router } from "express";
import authRoutes from "./auth.routes.js";
import ambienteRoutes from "./ambiente.routes.js";
import equipoRoutes from "./equipo.routes.js";
import userRoutes from "./user.routes.js";
import loanRoutes from "./loan.routes.js";
import incidentRoutes from "./incident.routes.js";
import dashboardRoutes from "./dashboard.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/ambientes", ambienteRoutes);
router.use("/equipos", equipoRoutes);
router.use("/users", userRoutes);
router.use("/loans", loanRoutes);
router.use("/incidents", incidentRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
