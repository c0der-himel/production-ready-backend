import { Router } from "express";

import { validate } from "../../middlewares/validate.middleware.js";
import { registerHandler, verifyEmailHandler } from "./auth.controller.js";
import { registerSchema, verifyEmailParamsSchema } from "./auth.validation.js";

export const authRoutes = Router();

authRoutes.post("/register", validate(registerSchema), registerHandler);

authRoutes.get(
  "/verify-email/:token",
  validate(verifyEmailParamsSchema, "params"),
  verifyEmailHandler
);
