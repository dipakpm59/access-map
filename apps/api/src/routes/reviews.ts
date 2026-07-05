import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

const reviewSchema = z.object({
  locationId: z.string().min(1),
  body: z.string().trim().min(10).max(3000),
  overallRating: z.number().int().min(1).max(5)
});

const photoSchema = z.object({
  locationId: z.string().min(1),
  reviewId: z.string().min(1).optional(),
  url: z.string().url(),
  altText: z.string().trim().max(250).optional()
});

router.post("/", requireAuth, validateBody(reviewSchema), async (req, res) => {
  const review = await prisma.review.create({
    data: { ...req.body, userId: req.user!.id }
  });

  res.status(201).json({ review });
});

router.patch("/:id", requireAuth, validateBody(reviewSchema.omit({ locationId: true }).partial()), async (req, res) => {
  const id = String(req.params.id);
  const review = await prisma.review.findUnique({ where: { id } });

  if (!review) {
    return res.status(404).json({ error: "Review not found" });
  }

  if (review.userId !== req.user!.id && req.user!.role === "USER") {
    return res.status(403).json({ error: "Only the owner or staff can edit this review" });
  }

  const updated = await prisma.review.update({
    where: { id },
    data: req.body
  });

  res.json({ review: updated });
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const review = await prisma.review.findUnique({ where: { id } });

  if (!review) {
    return res.status(404).json({ error: "Review not found" });
  }

  if (review.userId !== req.user!.id && req.user!.role === "USER") {
    return res.status(403).json({ error: "Only the owner or staff can delete this review" });
  }

  await prisma.review.update({
    where: { id },
    data: { status: "DELETED" }
  });

  res.status(204).send();
});

router.post("/:id/upvote", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const vote = await prisma.reviewVote.upsert({
    where: {
      reviewId_userId: {
        reviewId: id,
        userId: req.user!.id
      }
    },
    create: {
      reviewId: id,
      userId: req.user!.id
    },
    update: {}
  });

  res.status(201).json({ vote });
});

router.delete("/:id/upvote", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  await prisma.reviewVote.deleteMany({
    where: {
      reviewId: id,
      userId: req.user!.id
    }
  });

  res.status(204).send();
});

router.post("/photos", requireAuth, validateBody(photoSchema), async (req, res) => {
  const photo = await prisma.photo.create({
    data: { ...req.body, userId: req.user!.id }
  });

  res.status(201).json({ photo });
});

export default router;
