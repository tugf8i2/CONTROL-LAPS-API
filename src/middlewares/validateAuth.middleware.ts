import type { Request, Response, NextFunction } from "express";
import type { LoginDTO } from "../dtos/auth.dto.js";

export const isLoginPayload = (value: unknown): value is LoginDTO => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const data = value as Record<string, unknown>;
  return Object.keys(data).length === 2 &&
    Object.keys(data).every(key => key === "email" || key === "password") &&
    typeof data.email === "string" && data.email.length <= 255 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()) &&
    typeof data.password === "string" && Buffer.byteLength(data.password, "utf8") > 0 &&
    Buffer.byteLength(data.password, "utf8") <= 72;
};
export const validateLoginPayload = (req: Request, res: Response, next: NextFunction): void => {
  if (!isLoginPayload(req.body)) {
    res.status(400).json({ success: false, code: "VALIDATION_ERROR",
      error: "Debes enviar un correo válido y una contraseña de hasta 72 bytes." });
    return;
  }
  next();
};
