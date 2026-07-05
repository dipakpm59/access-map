# Accessibility Map Platform

A crowdsourced accessibility map for rating public places on real-world access features such as step-free entry, ramps, elevators, braille signage, accessible restrooms, parking, and sensory accommodations.

## Stack

- Frontend: React, TypeScript, Vite, Leaflet
- Backend: Node.js, Express, TypeScript, Prisma
- Database: PostgreSQL with PostGIS
- Storage: S3-compatible object storage for uploaded photos
- Deployment: Docker-ready, suitable for Render/Fly.io/AWS/Heroku-style platforms

## Local Setup

1. Copy environment files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

2. Start PostgreSQL:

```bash
docker compose up -d db
```

3. Install dependencies:

```bash
pnpm install
```

4. Run database migrations:

```bash
pnpm --filter @access-map/api prisma:migrate
```

5. Start the API and web app:

```bash
pnpm dev
```

The API defaults to `http://localhost:4000`; the frontend defaults to `http://localhost:5173`.

## MVP Features

- Secure user registration and login with hashed passwords
- JWT-protected API routes
- Role-based access for users and admins
- Location creation, editing, deletion, and map filtering
- Accessibility feature ratings
- Reviews, comments, photo metadata, and helpful upvotes
- User ownership checks for editing/deleting submissions
- Admin moderation endpoints for locations, reviews, photos, and reports

## Important Docs

- [Architecture](docs/architecture.md)
- [Security Checklist](docs/security.md)
- [Deployment Guide](docs/deployment.md)
