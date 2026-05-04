import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { env } from "../../config/env.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { registerUser } from "./auth.service.js";
import type { RegisterInput } from "./auth.validation.js";

export const registerHandler = asyncHandler(
  async (req: Request<unknown, unknown, RegisterInput>, res: Response) => {
    const result = await registerUser(req.body);

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      data: {
        user: result.user,
        ...(env.NODE_ENV === "development" && {
          emailVerificationToken: result.emailVerificationToken
        })
      }
    });
  }
);
