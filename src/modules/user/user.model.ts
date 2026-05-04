import mongoose, { Schema } from "mongoose";

import type { IUser, UserModel } from "./user.types.js";

const userSchema = new Schema<IUser, UserModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 80
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },

    passwordHash: {
      type: String,
      required: true,
      select: false
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      required: true
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
      required: true
    },

    emailVerificationTokenHash: {
      type: String,
      select: false
    },

    emailVerificationTokenExpiresAt: {
      type: Date,
      select: false
    },

    passwordResetTokenHash: {
      type: String,
      select: false
    },

    passwordResetTokenExpiresAt: {
      type: Date,
      select: false
    },

    passwordChangedAt: {
      type: Date
    },

    lastLoginAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

userSchema.static("isEmailTaken", async function (email: string) {
  const user = await this.findOne({ email });
  return Boolean(user);
});

export const User = mongoose.model<IUser, UserModel>("User", userSchema);
