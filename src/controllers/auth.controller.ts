import type { Request, Response, NextFunction } from "express";
import type { LoginDTO } from "../dtos/auth.dto.js";
import { authService } from "../auth-container.js";
import { DomainError } from "../errors/domain.error.js";

export class AuthController {
  static login = async (req: Request<Record<string, string>, unknown, LoginDTO>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await authService.login(req.body.email, req.body.password);
      res.status(200).json({ success: true, data });
    } catch (error) { next(error); }
  };
  static me = (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new DomainError("UNAUTHORIZED", "Debes iniciar sesión para continuar."));
      return;
    }
    res.status(200).json({ success: true, data: req.user });
  };
}
