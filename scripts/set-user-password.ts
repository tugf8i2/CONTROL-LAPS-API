import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/db/prisma.js";

async function main(): Promise<void> {
  const email = process.argv[2]?.trim().toLowerCase();
  const password = process.env.INITIAL_PASSWORD;
  if (!email || !password || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Indica el correo y configura INITIAL_PASSWORD (1 a 72 bytes).");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await prisma.user.updateMany({
    where: { email, activo: true }, data: { passwordHash }
  });
  if (result.count !== 1) throw new Error("No se encontró exactamente una cuenta activa.");
  console.log("Contraseña asignada correctamente.");
}
main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "No fue posible asignar la contraseña.");
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
