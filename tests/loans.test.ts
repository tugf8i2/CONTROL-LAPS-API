import { test } from "node:test";
import assert from "node:assert/strict";
import { LoanService } from "../src/services/loan.service.js";
import type { Loan, LoanRepository } from "../src/repositories/loan.repository.js";

const input = { roomId: "room", instructorId: "instructor", guardaId: "guard", numeroPc: 12 };
function fixture() {
  let loan: Loan = { ...input, id: "1", estado: "PENDIENTE_APROBACION", createdAt: "", acceptedAt: null };
  let activeInstructor = true;
  const repo: LoanRepository = {
    isActiveInstructor: async () => activeInstructor,
    create: async () => loan,
    findById: async id => id === loan.id ? loan : null,
    findAll: async (filters = {}) => Object.entries(filters).every(([key,value]) => value === undefined || loan[key as keyof Loan] === value) ? [loan] : [],
    updateStatus: async (id, expected, status, instructorId) => {
      if (id !== loan.id || expected !== loan.estado || instructorId !== loan.instructorId) return null;
      loan = { ...loan, estado: status, acceptedAt: new Date().toISOString() };
      return loan;
    }
  };
  return { service: new LoanService(repo), deactivate: () => { activeInstructor = false; } };
}
test("solo se consulta un prestamo dentro del alcance del usuario", async () => {
  const { service } = fixture();
  assert.equal((await service.getLoans({ guardaId: "guard" })).length, 1);
  assert.equal((await service.getLoans({ instructorId: "otro" })).length, 0);
  await assert.rejects(service.getLoanDetail("1", { guardaId: "otro" }), { code: "FORBIDDEN" });
  await assert.rejects(service.getLoanDetail("999"), { code: "NOT_FOUND" });
});
test("solo instructor asignado acepta y no puede repetir", async () => {
  const { service } = fixture();
  await assert.rejects(service.acceptLoan("1", "otro"), { code: "FORBIDDEN" });
  assert.equal((await service.acceptLoan("1", "instructor")).estado, "APROBADO_Y_FIRMADO");
  await assert.rejects(service.acceptLoan("1", "instructor"), { code: "CONFLICT" });
});
test("no se crea un prestamo para instructor inactivo", async () => {
  const { service, deactivate } = fixture();
  deactivate();
  await assert.rejects(service.createLoan(input), { code: "VALIDATION_ERROR" });
});
