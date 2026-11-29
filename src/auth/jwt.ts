import jwt from "jsonwebtoken";
import type { AuthenticatedUser } from "./authenticated-user.js";
import { isUserRole } from "./roles.js";

const ISSUER = "controllabs-api";
const AUDIENCE = "controllabs-client";
export const TOKEN_LIFETIME_SECONDS = 900;
export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET debe estar configurado con al menos 32 bytes.");
  }
  return secret;
};
export const createAccessToken = (user: AuthenticatedUser): string =>
  jwt.sign({ email: user.email, rol: user.rol }, getJwtSecret(), {
    algorithm: "HS256", audience: AUDIENCE, issuer: ISSUER,
    subject: user.id, expiresIn: TOKEN_LIFETIME_SECONDS
  });

export const verifyAccessToken = (token: string): AuthenticatedUser | null => {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"], audience: AUDIENCE, issuer: ISSUER
  });
  if (typeof payload === "string" || typeof payload.sub !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.sub) ||
      typeof payload.email !== "string" || !isUserRole(payload.rol) ||
      typeof payload.exp !== "number") return null;
  return { id: payload.sub, email: payload.email, rol: payload.rol };
};
