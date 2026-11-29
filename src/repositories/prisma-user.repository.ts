import type { PrismaClient } from "../generated/prisma/client.js";
import type { ICreateUserDTO, IUpdateUserDTO } from "../dtos/user.dto.js";
import { isUserRole } from "../auth/roles.js";
import type { AuthUser, User, UserFilters, UserRepository } from "./user.repository.js";

type UserRow = {
  id: string;
  nombre: string;
  email: string;
  rol: string;
  activo: boolean;
  createdAt: Date;
};

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly database: PrismaClient) {}

  async create(input: ICreateUserDTO): Promise<User> {
    const row = await this.database.user.create({ data: input });
    return this.toDomain(row);
  }

  async findAll(filters: UserFilters = {}): Promise<User[]> {
    const rows = await this.database.user.findMany({
      where: {
        ...(filters.rol ? { rol: filters.rol } : {}),
        ...(filters.activo === undefined ? {} : { activo: filters.activo })
      },
      orderBy: { nombre: "asc" }
    });
    return rows.map((row) => this.toDomain(row));
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.database.user.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.database.user.findUnique({ where: { email } });
    return row ? this.toDomain(row) : null;
  }

  async findAuthByEmail(email: string): Promise<AuthUser | null> {
    const row = await this.database.user.findUnique({ where: { email } });
    if (!row || !isUserRole(row.rol)) return null;
    return { ...this.toDomain(row), rol: row.rol, passwordHash: row.passwordHash };
  }

  async update(id: string, changes: IUpdateUserDTO): Promise<User | null> {
    const exists = await this.database.user.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return null;
    const row = await this.database.user.update({ where: { id }, data: changes });
    return this.toDomain(row);
  }

  async setActive(id: string, activo: boolean): Promise<User | null> {
    const exists = await this.database.user.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return null;
    const row = await this.database.user.update({ where: { id }, data: { activo } });
    return this.toDomain(row);
  }

  private toDomain(row: UserRow): User {
    return {
      id: row.id,
      nombre: row.nombre,
      email: row.email,
      rol: row.rol as User["rol"],
      activo: row.activo,
      createdAt: row.createdAt.toISOString()
    };
  }
}
