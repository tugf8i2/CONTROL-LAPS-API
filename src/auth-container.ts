import { prisma } from "./db/prisma.js";
import { PrismaUserRepository } from "./repositories/prisma-user.repository.js";
import { AuthService } from "./services/auth.service.js";
export const authService = new AuthService(new PrismaUserRepository(prisma));
