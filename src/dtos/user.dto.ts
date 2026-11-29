import type { UserRole } from "../auth/roles.js";
export type { UserRole } from "../auth/roles.js";

export interface ICreateUserDTO {
  nombre: string;
  email: string;
  rol: UserRole;
}

export interface IUpdateUserDTO {
  nombre?: string;
  email?: string;
  rol?: UserRole;
}
