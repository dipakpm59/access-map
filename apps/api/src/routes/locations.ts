import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

const locationSchema = z.object({
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80),
  address: z.string().trim().min(4).max(255),
  city: z.string().trim().min(2).max(120),
  country: z.string().trim().min(2).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180)
});

const ratingSchema = z.object({
  featureId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  notes: z.string().trim().max(1000).optional()
});

router.get("/", async (req, res) => {
  const query = z.object({
    city: z.string().optional(),
    category: z.string().optional(),
    north: z.coerce.number().min(-90).max(90).optional(),
    south: z.coerce.number().min(-90).max(90).optional(),
    east: z.coerce.number().min(-180).max(180).optional(),
    west: z.coerce.number().min(-180).max(180).optional(),
    feature: z.string().optional()
  }).parse(req.query);

  const locations = await prisma.location.findMany({
    where: {
      status: "PUBLISHED",
      city: query.city ? { equals: query.city, mode: "insensitive" } : undefined,
      category: query.category ? { equals: query.category, mode: "insensitive" } : undefined,
      latitude: query.north && query.south ? { lte: query.north, gte: query.south } : undefined,
      longitude: query.east && query.west ? { lte: query.east, gte: query.west } : undefined,
      ratings: query.feature ? {
        some: {
          feature: { key: query.feature },
          rating: { gte: 4 }
        }
      } : undefined
    },
    include: {
      ratings: { include: { feature: true } },
      reviews: { where: { status: "PUBLISHED" }, select: { overallRating: true } }
    },
    take: 250,
    orderBy: { updatedAt: "desc" }
  });

  res.json({ locations });
});

router.post("/", requireAuth, validateBody(locationSchema), async (req, res) => {
  const location = await prisma.location.create({
    data: { ...req.body, createdById: req.user!.id }
  });

  res.status(201).json({ location });
});

router.get("/:id", async (req, res) => {
  const id = String(req.params.id);
  const location = await prisma.location.findUnique({
    where: { id },
    include: {
      ratings: { include: { feature: true, user: { select: { id: true, name: true } } } },
      reviews: {
        where: { status: "PUBLISHED" },
        include: {
          user: { select: { id: true, name: true } },
          photos: true,
          votes: true
        },
        orderBy: { createdAt: "desc" }
      },
      photos: { where: { status: "PUBLISHED" } }
    }
  });

  if (!location || location.status !== "PUBLISHED") {
    return res.status(404).json({ error: "Location not found" });
  }

  res.json({ location });
});

router.patch("/:id", requireAuth, validateBody(locationSchema.partial()), async (req, res) => {
  const id = String(req.params.id);
  const location = await prisma.location.findUnique({ where: { id } });

  if (!location) {
    return res.status(404).json({ error: "Location not found" });
  }

  if (location.createdById !== req.user!.id && req.user!.role === "USER") {
    return res.status(403).json({ error: "Only the owner or staff can edit this location" });
  }

  const updated = await prisma.location.update({
    where: { id },
    data: req.body
  });

  res.json({ location: updated });
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const location = await prisma.location.findUnique({ where: { id } });

  if (!location) {
    return res.status(404).json({ error: "Location not found" });
  }

  if (location.createdById !== req.user!.id && req.user!.role === "USER") {
    return res.status(403).json({ error: "Only the owner or staff can delete this location" });
  }

  await prisma.location.update({
    where: { id },
    data: { status: "DELETED" }
  });

  res.status(204).send();
});

router.put("/:id/ratings", requireAuth, validateBody(ratingSchema), async (req, res) => {
  const id = String(req.params.id);
  const rating = await prisma.locationFeatureRating.upsert({
    where: {
      locationId_featureId_userId: {
        locationId: id,
        featureId: req.body.featureId,
        userId: req.user!.id
      }
    },
    create: {
      locationId: id,
      featureId: req.body.featureId,
      userId: req.user!.id,
      rating: req.body.rating,
      notes: req.body.notes
    },
    update: {
      rating: req.body.rating,
      notes: req.body.notes
    }
  });

  res.json({ rating });
});

export default router;
