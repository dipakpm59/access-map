import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

const router = Router();

router.use(requireAuth, requireRole(["ADMIN", "MODERATOR"]));

const statusSchema = z.object({
  status: z.enum(["PENDING", "PUBLISHED", "HIDDEN", "DELETED"]),
  note: z.string().trim().max(1000).optional()
});

const reportSchema = z.object({
  status: z.enum(["OPEN", "REVIEWING", "RESOLVED", "DISMISSED"])
});

async function logAction(actorId: string, action: string, targetType: string, targetId: string, note?: string) {
  await prisma.adminAction.create({
    data: { actorId, action, targetType, targetId, note }
  });
}

router.get("/reports", async (_req, res) => {
  const reports = await prisma.moderationReport.findMany({
    include: { reporter: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100
  });

  res.json({ reports });
});

router.patch("/reports/:id", validateBody(reportSchema), async (req, res) => {
  const id = String(req.params.id);
  const report = await prisma.moderationReport.update({
    where: { id },
    data: { status: req.body.status }
  });

  await logAction(req.user!.id, "UPDATE_REPORT", "ModerationReport", report.id);
  res.json({ report });
});

router.patch("/locations/:id/status", validateBody(statusSchema), async (req, res) => {
  const id = String(req.params.id);
  const location = await prisma.location.update({
    where: { id },
    data: { status: req.body.status }
  });

  await logAction(req.user!.id, "UPDATE_LOCATION_STATUS", "Location", location.id, req.body.note);
  res.json({ location });
});

router.patch("/reviews/:id/status", validateBody(statusSchema), async (req, res) => {
  const id = String(req.params.id);
  const review = await prisma.review.update({
    where: { id },
    data: { status: req.body.status }
  });

  await logAction(req.user!.id, "UPDATE_REVIEW_STATUS", "Review", review.id, req.body.note);
  res.json({ review });
});

router.patch("/users/:id/suspension", validateBody(z.object({ isSuspended: z.boolean(), note: z.string().max(1000).optional() })), async (req, res) => {
  const id = String(req.params.id);
  const user = await prisma.user.update({
    where: { id },
    data: { isSuspended: req.body.isSuspended },
    select: { id: true, name: true, email: true, role: true, isSuspended: true }
  });

  await logAction(req.user!.id, "UPDATE_USER_SUSPENSION", "User", user.id, req.body.note);
  res.json({ user });
});

export default router;
