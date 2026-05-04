import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { AppError } from "../utils/AppError.js";

export const notFoundMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  next(
    new AppError(StatusCodes.NOT_FOUND, `Route ${req.originalUrl} not found`)
  );
};
