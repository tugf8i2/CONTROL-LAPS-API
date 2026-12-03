import { Router } from "express";
import { authorize } from "../middlewares/auth.middleware.js";
import { AmbienteController } from "../controllers/ambiente.controller.js";
import {
  validateAmbientePayload,
  validateAmbienteUpdatePayload
} from "../middlewares/validateAmbiente.middleware.js";

const router = Router();

router.get("/consulta", AmbienteController.getAll);
router.post("/registro", authorize("ADMIN"), validateAmbientePayload, AmbienteController.create);
router.get("/detalle/:id", AmbienteController.getById);
router.patch("/actualiza/:id", authorize("ADMIN"), validateAmbienteUpdatePayload, AmbienteController.update);
router.patch("/estado/:id", validateAmbienteUpdatePayload, AmbienteController.setStatus);

export default router;