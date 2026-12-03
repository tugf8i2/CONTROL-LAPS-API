import { Router } from "express";
import { authorize } from "../middlewares/auth.middleware.js";
import { EquipoController } from "../controllers/equipo.controller.js";
import {
  validateEquipoPayload,
  validateEquipoUpdatePayload
} from "../middlewares/validateEquipo.middleware.js";

const router = Router();

router.get("/consulta", EquipoController.getAll);
router.post("/registro", authorize("ADMIN"), validateEquipoPayload, EquipoController.create);
router.get("/detalle/:id", EquipoController.getById);
router.patch("/actualiza/:id", authorize("ADMIN"), validateEquipoUpdatePayload, EquipoController.update);
router.patch("/traslada/:id", authorize("ADMIN"), validateEquipoUpdatePayload, EquipoController.move);

export default router;