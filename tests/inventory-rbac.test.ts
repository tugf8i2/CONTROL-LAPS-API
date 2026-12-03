import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { createAccessToken } from "../src/auth/jwt.js";

const id = "c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33";
const room = { id, nombre: "Ambiente de prueba", bloque: "A", capacidadPcs: 10, estado: "OPERATIVO" } as const;
const equipment = { id, placaSena: "Demo-1", codigoActivo: "Demo-A", tipo: "COMPUTADOR", roomId: id, estado: "OPERATIVO" } as const;
const roles = ["ADMIN", "GUARDA", "INSTRUCTOR"] as const;

test("la matriz controla las operaciones de inventario por HTTP", async (t) => {
  Object.assign(process.env, {
    JWT_SECRET: randomBytes(32).toString("hex"),
    PGHOST: "127.0.0.1", PGPORT: "5432", PGDATABASE: "rbac_test",
    PGUSER: "rbac_test", PGPASSWORD: "local-rbac-test", PGSCHEMA: "public", PGSSLMODE: "disable"
  });

  // Keep the real app, JWT middleware, validators and controllers; stub persistence-facing services.
  const { roomService, equipmentService } = await import("../src/container.js");
  t.mock.method(roomService, "list", async () => [room]);
  t.mock.method(roomService, "getById", async () => room);
  t.mock.method(roomService, "create", async () => room);
  t.mock.method(roomService, "update", async () => room);
  t.mock.method(roomService, "setStatus", async () => room);
  t.mock.method(equipmentService, "list", async () => [equipment]);
  t.mock.method(equipmentService, "getById", async () => equipment);
  t.mock.method(equipmentService, "create", async () => equipment);
  t.mock.method(equipmentService, "update", async () => equipment);

  const { default: app } = await import("../src/app.js");
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/v1`;
    const routes = [
      { method: "POST", path: "/ambientes/registro", body: { nombre: room.nombre, bloque: room.bloque, capacidadPcs: room.capacidadPcs }, adminOnly: true },
      { method: "PATCH", path: `/ambientes/actualiza/${id}`, body: { nombre: room.nombre }, adminOnly: true },
      { method: "POST", path: "/equipos/registro", body: { placaSena: equipment.placaSena, codigoActivo: equipment.codigoActivo, tipo: equipment.tipo, roomId: id }, adminOnly: true },
      { method: "PATCH", path: `/equipos/actualiza/${id}`, body: { placaSena: equipment.placaSena }, adminOnly: true },
      { method: "PATCH", path: `/equipos/traslada/${id}`, body: { roomId: id }, adminOnly: true },
      { method: "GET", path: "/ambientes/consulta", adminOnly: false },
      { method: "GET", path: `/ambientes/detalle/${id}`, adminOnly: false },
      { method: "PATCH", path: `/ambientes/estado/${id}`, body: { estado: "OPERATIVO" }, adminOnly: false },
      { method: "GET", path: "/equipos/consulta", adminOnly: false },
      { method: "GET", path: `/equipos/detalle/${id}`, adminOnly: false }
    ];
    for (const { method, path, body, adminOnly } of routes) {
      await t.test(`${method} ${path}`, async () => {
        for (const rol of [undefined, ...roles]) {
          const headers = new Headers();
          if (body) headers.set("Content-Type", "application/json");
          if (rol) headers.set("Authorization", `Bearer ${createAccessToken({ id, email: "persona@example.test", rol })}`);
          const response = await fetch(base + path, { method, headers, body: body && JSON.stringify(body) });
          const expected = !rol ? 401 : (adminOnly && rol !== "ADMIN") ? 403 : method === "POST" ? 201 : 200;
          const result = await response.json();
          assert.equal(response.status, expected, `${rol ?? "sin token"}: ${JSON.stringify(result)}`);
          if (expected === 403) assert.equal(result.code, "FORBIDDEN");
        }
      });
    }
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
