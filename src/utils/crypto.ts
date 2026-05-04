import crypto from "crypto";

export const generateRandomToken = (): string => {
  return crypto.randomBytes(32).toString("hex");
};

export const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const addMinutes = (minutes: number): Date => {
  return new Date(Date.now() + minutes * 60 * 1000);
};

export const addDays = (days: number): Date => {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};
