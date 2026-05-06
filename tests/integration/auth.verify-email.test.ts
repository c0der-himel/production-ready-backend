import { StatusCodes } from "http-status-codes";
import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../../src/app.js";
import { User } from "../../src/modules/user/user.model.js";
import { hashToken } from "../../src/utils/crypto.js";

describe("GET /api/auth/verify-email/:token", () => {
  it("verifies user email with a valid token", async () => {
    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Muhammad Shahadat",
        email: "shahadat@example.com",
        password: "Password@123"
      });

    const token = registerResponse.body.data.emailVerificationToken;

    const response = await request(app).get(`/api/auth/verify-email/${token}`);

    expect(response.status).toBe(StatusCodes.OK);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Email verified successfully.");
    expect(response.body.data.user.email).toBe("shahadat@example.com");
    expect(response.body.data.user.isEmailVerified).toBe(true);

    const user = await User.findOne({ email: "shahadat@example.com" }).select(
      "+emailVerificationTokenHash +emailVerificationTokenExpiresAt"
    );

    expect(user).toBeTruthy();
    expect(user?.isEmailVerified).toBe(true);
    expect(user?.emailVerificationTokenHash).toBeUndefined();
    expect(user?.emailVerificationTokenExpiresAt).toBeUndefined();
  });

  it("rejects an invalid token", async () => {
    const response = await request(app).get(
      "/api/auth/verify-email/invalid-token"
    );

    expect(response.status).toBe(StatusCodes.BAD_REQUEST);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Invalid or expired email verification token"
    );
  });

  it("rejects an expired token", async () => {
    const expiredToken = "expired-token";
    const expiredTokenHash = hashToken(expiredToken);

    await User.create({
      name: "Muhammad Shahadat",
      email: "expired@example.com",
      passwordHash: "fake-password-hash-for-test",
      emailVerificationTokenHash: expiredTokenHash,
      emailVerificationTokenExpiresAt: new Date(Date.now() - 60 * 1000)
    });

    const response = await request(app).get(
      `/api/auth/verify-email/${expiredToken}`
    );

    expect(response.status).toBe(StatusCodes.BAD_REQUEST);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Invalid or expired email verification token"
    );

    const user = await User.findOne({ email: "expired@example.com" });

    expect(user?.isEmailVerified).toBe(false);
  });

  it("does not expose sensitive user fields", async () => {
    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Muhammad Shahadat",
        email: "safe@example.com",
        password: "Password@123"
      });

    const token = registerResponse.body.data.emailVerificationToken;

    const response = await request(app).get(`/api/auth/verify-email/${token}`);

    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(response.body.data.user.emailVerificationTokenHash).toBeUndefined();
    expect(
      response.body.data.user.emailVerificationTokenExpiresAt
    ).toBeUndefined();
  });
});
