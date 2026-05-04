import type { HydratedDocument, Model } from "mongoose";

export type UserRole = "user" | "admin";

export interface IUser {
  name: string;
  email: string;
  passwordHash: string;

  role: UserRole;

  isEmailVerified: boolean;

  emailVerificationTokenHash?: string;
  emailVerificationTokenExpiresAt?: Date;

  passwordResetTokenHash?: string;
  passwordResetTokenExpiresAt?: Date;

  passwordChangedAt?: Date;
  lastLoginAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;

export interface UserModel extends Model<IUser> {
  isEmailTaken(email: string): Promise<boolean>;
}
