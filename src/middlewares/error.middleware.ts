import type { ErrorRequestHandler } from "express";
import { StatusCodes } from "http-status-codes";

import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { AppError } from "../utils/AppError.js";

type MongoDuplicateKeyError = Error & {
  code?: number;
  keyPattern?: Record<string, number>;
};

const isMongoDuplicateKeyError = (
  error: unknown
): error is MongoDuplicateKeyError => {
  return (
    error instanceof Error &&
    "code" in error &&
    (error as MongoDuplicateKeyError).code === 11000
  );
};

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  let statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
  let message = "Internal server error";

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (isMongoDuplicateKeyError(error)) {
    statusCode = StatusCodes.CONFLICT;
    message = "Duplicate field value entered";
  } else {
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
