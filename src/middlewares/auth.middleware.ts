import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { verifyAccessToken } from "../auth/jwt.js";
import type { UserRole } from "../auth/roles.js";
import { DomainError } from "../errors/domain.error.js";

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const match = /^Bearer\s+([^\s]+)$/i.exec(req.header("authorization") ?? "");
  if (!match) {
    next(new DomainError("UNAUTHORIZED", "Se requiere un token Bearer válido."));
    return;
  }
  try {
    const identity = verifyAccessToken(match[1]);
    if (!identity) {
      next(new DomainError("UNAUTHORIZED", "El token no es válido."));
      return;
    }
    req.user = identity;
    next();
  } catch (error) {
    next(error instanceof jwt.JsonWebTokenError
      ? new DomainError("UNAUTHORIZED", "El token no es válido o ha expirado.")
      : error);
  }
};
export const authorize = (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new DomainError("UNAUTHORIZED", "Debes iniciar sesión para continuar."));
      return;
    }
    if (!roles.includes(req.user.rol)) {
      next(new DomainError("FORBIDDEN", "No tienes permiso para realizar esta acción."));
      return;
    }
    next();
  };
