import mongoose from "mongoose";

import { env } from "./env.js";
import { logger } from "./logger.js";

export const connectDatabase = async (): Promise<void> => {
  try {
    if (env.NODE_ENV === "test" && !env.MONGODB_URI.includes("test")) {
      throw new Error("Test database URI must include 'test'");
    }

    await mongoose.connect(env.MONGODB_URI);

    logger.info("MongoDB connected successfully");
  } catch (error) {
    logger.error({ error }, "MongoDB connection failed");
    process.exit(1);
  }
};
