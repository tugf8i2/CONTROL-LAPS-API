import type { UserRole } from "./roles.js";
export interface AuthenticatedUser {
  id: string;
  email: string;
  rol: UserRole;
}
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
