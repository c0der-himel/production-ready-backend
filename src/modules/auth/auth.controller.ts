import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { env } from "../../config/env.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { registerUser, verifyEmail } from "./auth.service.js";
import type { RegisterInput } from "./auth.validation.js";

const shouldExposeSensitiveDevData = env.NODE_ENV !== "production";

export const registerHandler = asyncHandler(
  async (req: Request<unknown, unknown, RegisterInput>, res: Response) => {
    const result = await registerUser(req.body);

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      data: {
        user: result.user,
        ...(shouldExposeSensitiveDevData && {
          emailVerificationToken: result.emailVerificationToken
        })
      }
    });
  }
);

export const verifyEmailHandler = asyncHandler(
  async (req: Request<{ token: string }>, res: Response) => {
    const result = await verifyEmail(req.params.token);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Email verified successfully.",
      data: {
        user: result.user
      }
    });
  }
);
