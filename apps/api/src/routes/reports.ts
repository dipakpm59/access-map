import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

const router = Router();

const reportSchema = z.object({
  targetType: z.enum(["Location", "Review", "Photo", "User"]),
  targetId: z.string().min(1),
  reason: z.string().trim().min(10).max(1000)
});

router.post("/", requireAuth, validateBody(reportSchema), async (req, res) => {
  const report = await prisma.moderationReport.create({
    data: {
      ...req.body,
      reporterId: req.user!.id
    }
  });

  res.status(201).json({ report });
});

export default router;
