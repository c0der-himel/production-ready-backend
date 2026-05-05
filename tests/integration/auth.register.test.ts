import { StatusCodes } from "http-status-codes";
import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../../src/app.js";
import { User } from "../../src/modules/user/user.model.js";

describe("POST /api/auth/register", () => {
  it("registers a new user with valid input", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Muhammad Shahadat",
      email: "shahadat@example.com",
      password: "Password@123"
    });

    expect(response.status).toBe(StatusCodes.CREATED);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user).toMatchObject({
      name: "Muhammad Shahadat",
      email: "shahadat@example.com",
      role: "user",
      isEmailVerified: false
    });

    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(response.body.data.emailVerificationToken).toBeDefined();

    const user = await User.findOne({ email: "shahadat@example.com" }).select(
      "+passwordHash +emailVerificationTokenHash"
    );

    expect(user).toBeTruthy();
    expect(user?.passwordHash).toBeDefined();
    expect(user?.passwordHash).not.toBe("Password@123");
    expect(user?.emailVerificationTokenHash).toBeDefined();
  });

  it("rejects invalid input", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "A",
      email: "invalid-email",
      password: "123"
    });

    expect(response.status).toBe(StatusCodes.BAD_REQUEST);
    expect(response.body.success).toBe(false);
  });

  it("rejects duplicate email registration", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Muhammad Shahadat",
      email: "shahadat@example.com",
      password: "Password@123"
    });

    const response = await request(app).post("/api/auth/register").send({
      name: "Another User",
      email: "shahadat@example.com",
      password: "Password@123"
    });

    expect(response.status).toBe(StatusCodes.CONFLICT);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Email is already registered");
  });

  it("normalizes email to lowercase", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Muhammad Shahadat",
      email: "SHAHADAT@EXAMPLE.COM",
      password: "Password@123"
    });

    expect(response.status).toBe(StatusCodes.CREATED);
    expect(response.body.data.user.email).toBe("shahadat@example.com");
  });
});
