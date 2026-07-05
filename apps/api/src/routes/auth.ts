import { Router } from "express";
import { z } from "zod";
import { hashPassword, signAccessToken, verifyPassword } from "../lib/auth.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(128)
});

const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1)
});

router.post("/register", validateBody(registerSchema), async (req, res) => {
  const existing = await prisma.user.findUnique({ where: { email: req.body.email } });

  if (existing) {
    return res.status(409).json({ error: "Email is already registered" });
  }

  const user = await prisma.user.create({
    data: {
      name: req.body.name,
      email: req.body.email,
      passwordHash: await hashPassword(req.body.password)
    },
    select: { id: true, name: true, email: true, role: true }
  });

  const token = signAccessToken({ sub: user.id, role: user.role });
  res.status(201).json({ user, token });
});

router.post("/login", validateBody(loginSchema), async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });

  if (!user || user.isSuspended || !(await verifyPassword(user.passwordHash, req.body.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = signAccessToken({ sub: user.id, role: user.role });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });

  res.json({ user });
});

export default router;
