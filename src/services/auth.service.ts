import bcrypt from "bcryptjs";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { createAccessToken, TOKEN_LIFETIME_SECONDS } from "../auth/jwt.js";
import { DomainError } from "../errors/domain.error.js";
import type { UserRepository } from "../repositories/user.repository.js";

export class AuthService {
  constructor(private readonly userRepository: Pick<UserRepository, "findAuthByEmail">) {}
  async login(email: string, password: string): Promise<{
    accessToken: string; expiresIn: number; user: AuthenticatedUser;
  }> {
    const user = await this.userRepository.findAuthByEmail(email.trim().toLowerCase());
    if (!user || !user.activo || !user.passwordHash ||
        !(await bcrypt.compare(password, user.passwordHash))) {
      throw new DomainError("UNAUTHORIZED", "Correo o contraseña incorrectos.");
    }
    const identity: AuthenticatedUser = { id: user.id, email: user.email, rol: user.rol };
    return { accessToken: createAccessToken(identity), expiresIn: TOKEN_LIFETIME_SECONDS, user: identity };
  }
}
