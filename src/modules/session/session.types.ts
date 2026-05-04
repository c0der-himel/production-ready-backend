import type { HydratedDocument, Types } from "mongoose";

export interface ISession {
  user: Types.ObjectId;

  refreshTokenHash: string;

  userAgent?: string;
  ipAddress?: string;

  rememberMe: boolean;

  trusted: boolean;
  trustedAt?: Date;

  expiresAt: Date;
  revokedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export type SessionDocument = HydratedDocument<ISession>;
