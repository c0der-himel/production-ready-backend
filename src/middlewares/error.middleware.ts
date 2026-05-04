import type { ErrorRequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { AppError } from "../utils/AppError.js";

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  const isAppError = error instanceof AppError;

  const statusCode = isAppError
    ? error.statusCode
    : StatusCodes.INTERNAL_SERVER_ERROR;

  const message = isAppError ? error.message : "Internal server error";

  if (!isAppError) {
    logger.error({ error }, "Unexpected error");
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV === "development" && {
      stack: error instanceof Error ? error.stack : undefined
    })
  });
};
