import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import argon2 from "argon2";
import type { UserRole } from "@prisma/client";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("JWT_SECRET is required");
}

const signingSecret: jwt.Secret = jwtSecret;

export type AuthTokenPayload = {
  sub: string;
  role: UserRole;
};

export async function hashPassword(password: string) {
  return argon2.hash(password);
}

export async function verifyPassword(hash: string, password: string) {
  return argon2.verify(hash, password);
}

export function signAccessToken(payload: AuthTokenPayload) {
  const options: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? "15m") as SignOptions["expiresIn"]
  };

  return jwt.sign(payload, signingSecret, options);
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, signingSecret) as unknown as AuthTokenPayload;
}
