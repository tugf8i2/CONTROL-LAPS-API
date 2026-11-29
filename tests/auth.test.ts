import { test } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";
import { createAccessToken, verifyAccessToken } from "../src/auth/jwt.js";
import { AuthService } from "../src/services/auth.service.js";
import { isLoginPayload } from "../src/middlewares/validateAuth.middleware.js";

process.env.JWT_SECRET = randomBytes(32).toString("hex");
const identity = { id: "c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33", email: "instructor@example.test", rol: "INSTRUCTOR" as const };

test("JWT firmado identifica al usuario y vence en 900 segundos", () => {
  const token = createAccessToken(identity);
  assert.deepEqual(verifyAccessToken(token), identity);
  const decoded = jwt.decode(token);
  assert.ok(decoded && typeof decoded !== "string" && decoded.exp && decoded.iat);
  assert.equal(decoded.exp - decoded.iat, 900);
  assert.throws(() => verifyAccessToken(token.slice(0, -8) + "invalid!"));
});
test("rechaza tokens expirados y audiencia incorrecta", () => {
  const secret = process.env.JWT_SECRET!;
  const expired = jwt.sign({ email: identity.email, rol: identity.rol }, secret, {
    subject: identity.id, issuer: "controllabs-api", audience: "controllabs-client", expiresIn: -1
  });
  const wrongAudience = jwt.sign({ email: identity.email, rol: identity.rol }, secret, {
    subject: identity.id, issuer: "controllabs-api", audience: "other", expiresIn: 900
  });
  assert.throws(() => verifyAccessToken(expired));
  assert.throws(() => verifyAccessToken(wrongAudience));
});
test("login valida credenciales sin devolver hash", async () => {
  const password = randomBytes(18).toString("hex");
  const user = { ...identity, nombre: "Instructor", activo: true, createdAt: "", passwordHash: await bcrypt.hash(password, 4) };
  const service = new AuthService({ findAuthByEmail: async email => email === identity.email ? user : null });
  const result = await service.login(identity.email.toUpperCase(), password);
  assert.deepEqual(result.user, identity);
  assert.equal(result.expiresIn, 900);
  await assert.rejects(service.login(identity.email, "incorrecta"), { code: "UNAUTHORIZED" });
  user.activo = false;
  await assert.rejects(service.login(identity.email, password), { code: "UNAUTHORIZED" });
});
test("validacion de entrada de login", () => {
  assert.equal(isLoginPayload({ email: identity.email, password: "abc" }), true);
  assert.equal(isLoginPayload({ email: identity.email, password: "a".repeat(73) }), false);
  assert.equal(isLoginPayload({ email: identity.email, password: "abc", rol: "ADMIN" }), false);
});
