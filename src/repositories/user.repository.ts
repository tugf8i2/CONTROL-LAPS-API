import type { ICreateUserDTO, IUpdateUserDTO, UserRole } from "../dtos/user.dto.js";

export interface User {
  id: string;
  nombre: string;
  email: string;
  rol: UserRole;
  activo: boolean;
  createdAt: string;
}

// The password hash is only available through the authentication lookup.
export interface AuthUser extends User {
  passwordHash: string | null;
}

export interface UserFilters {
  rol?: UserRole;
  activo?: boolean;
}

export interface UserRepository {
  create(input: ICreateUserDTO): Promise<User>;
  findAll(filters?: UserFilters): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAuthByEmail(email: string): Promise<AuthUser | null>;
  update(id: string, changes: IUpdateUserDTO): Promise<User | null>;
  setActive(id: string, activo: boolean): Promise<User | null>;
}
