import { StatusCodes } from "http-status-codes";

import { AppError } from "../../utils/AppError.js";
import {
  addMinutes,
  generateRandomToken,
  hashToken
} from "../../utils/crypto.js";
import { hashPassword } from "../../utils/password.js";
import { User } from "../user/user.model.js";
import { toSafeUser } from "../user/user.utils.js";
import type { RegisterInput } from "./auth.validation.js";

const EMAIL_VERIFICATION_TOKEN_EXPIRES_IN_MINUTES = 30;

export const registerUser = async (input: RegisterInput) => {
  const isEmailTaken = await User.isEmailTaken(input.email);

  if (isEmailTaken) {
    throw new AppError(StatusCodes.CONFLICT, "Email is already registered");
  }

  const passwordHash = await hashPassword(input.password);

  const emailVerificationToken = generateRandomToken();
  const emailVerificationTokenHash = hashToken(emailVerificationToken);
  const emailVerificationTokenExpiresAt = addMinutes(
    EMAIL_VERIFICATION_TOKEN_EXPIRES_IN_MINUTES
  );

  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    emailVerificationTokenHash,
    emailVerificationTokenExpiresAt
  });

  return {
    user: toSafeUser(user),
    emailVerificationToken
  };
};

export const verifyEmail = async (token: string) => {
  const emailVerificationTokenHash = hashToken(token);

  const user = await User.findOne({
    emailVerificationTokenHash,
    emailVerificationTokenExpiresAt: {
      $gt: new Date()
    }
  }).select("+emailVerificationTokenHash +emailVerificationTokenExpiresAt");

  if (!user) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "Invalid or expired email verification token"
    );
  }

  if (user.isEmailVerified) {
    return {
      user: toSafeUser(user)
    };
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationTokenExpiresAt = undefined;

  await user.save();

  return {
    user: toSafeUser(user)
  };
};
