import { Router } from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validateLoginPayload } from "../middlewares/validateAuth.middleware.js";

const router = Router();
router.post("/login", validateLoginPayload, AuthController.login);
router.get("/me", authenticate, AuthController.me);
export default router;
