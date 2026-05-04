import { Router } from "express";

import { validate } from "../../middlewares/validate.middleware.js";
import { registerHandler } from "./auth.controller.js";
import { registerSchema } from "./auth.validation.js";

export const authRoutes = Router();

authRoutes.post("/register", validate(registerSchema), registerHandler);
