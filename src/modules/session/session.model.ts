import mongoose, { Schema } from "mongoose";

import type { ISession } from "./session.types.js";

const sessionSchema = new Schema<ISession>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    refreshTokenHash: {
      type: String,
      required: true,
      select: false
    },

    userAgent: {
      type: String
    },

    ipAddress: {
      type: String
    },

    rememberMe: {
      type: Boolean,
      default: false,
      required: true
    },

    trusted: {
      type: Boolean,
      default: false,
      required: true
    },

    trustedAt: {
      type: Date
    },

    expiresAt: {
      type: Date,
      required: true,
      index: true
    },

    revokedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

sessionSchema.index({ user: 1, revokedAt: 1 });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Session = mongoose.model<ISession>("Session", sessionSchema);
