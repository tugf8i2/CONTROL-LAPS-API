import type { NextFunction, Request, Response } from "express";
import type { ICreateLoanRequestDTO } from "../dtos/loan.dto.js";
import { DomainError } from "../errors/domain.error.js";
import { loanService } from "../container.js";
import { getRouteParam } from "../utils/route-param.js";

const requireUser = (req: Request) => {
  if (!req.user) throw new DomainError("UNAUTHORIZED", "Debes iniciar sesión para continuar.");
  return req.user;
};
const scope = (req: Request) => {
  const user = requireUser(req);
  return user.rol === "INSTRUCTOR" ? { instructorId: user.id } :
    user.rol === "GUARDA" ? { guardaId: user.id } : {};
};

export class LoanController {
  static createLoan = async (
    req: Request<Record<string, string>, unknown, ICreateLoanRequestDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const loan = await loanService.createLoan({ ...req.body, guardaId: requireUser(req).id });
      res.status(201).json({ success: true, data: loan });
    } catch (error) {
      next(error);
    }
  };

  static getLoansByFilter = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const roomId = typeof req.query.roomId === "string" ? req.query.roomId : undefined;
      const loans = await loanService.getLoans({ roomId, ...scope(req) });
      res.status(200).json({ success: true, data: loans });
    } catch (error) {
      next(error);
    }
  };

  static getLoanById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = getRouteParam(req.params.id, "id");
      const loan = await loanService.getLoanDetail(id, scope(req));
      res.status(200).json({ success: true, data: loan });
    } catch (error) {
      next(error);
    }
  };

  static acceptLoanInventory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = getRouteParam(req.params.id, "id");
      const loan = await loanService.acceptLoan(id, requireUser(req).id);
      res.status(200).json({ success: true, data: loan });
    } catch (error) {
      next(error);
    }
  };
}
