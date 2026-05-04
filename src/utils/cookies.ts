import type { CookieOptions } from "express";

import { env } from "../config/env.js";

export const REFRESH_TOKEN_COOKIE_NAME = "refreshToken";

export const getRefreshTokenCookieOptions = (
  expiresAt: Date
): CookieOptions => {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    expires: expiresAt,
    path: "/api/auth"
  };
};

export const getClearRefreshTokenCookieOptions = (): CookieOptions => {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/auth"
  };
};
