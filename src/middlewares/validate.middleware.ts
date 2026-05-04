import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { ZodType } from "zod";

import { AppError } from "../utils/AppError.js";

type ValidationTarget = "body" | "params" | "query";

export const validate =
  (schema: ZodType, target: ValidationTarget = "body") =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message
      }));

      next(
        new AppError(
          StatusCodes.BAD_REQUEST,
          errors[0]?.message || "Invalid request data"
        )
      );

      return;
    }

    req[target] = result.data;
    next();
  };
