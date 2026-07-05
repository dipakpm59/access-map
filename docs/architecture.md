# Architecture

## System Overview

The platform uses a React frontend, an Express API, and PostgreSQL/PostGIS. The API owns all authorization and moderation decisions. The frontend never decides whether a user is allowed to edit, delete, publish, hide, or moderate content.

```mermaid
flowchart LR
  Web[React Web App] --> API[Express API]
  API --> DB[(PostgreSQL + PostGIS)]
  API --> S3[S3 or Cloudflare R2]
  API --> Cache[Redis Optional]
  Admin[Admin Panel] --> API
```

## Main Domains

- Identity: accounts, roles, sessions, suspended users
- Places: public locations with searchable geospatial metadata
- Accessibility ratings: structured feature ratings attached to locations
- Reviews: written comments and overall scores
- Photos: uploaded evidence, pending moderation by default
- Moderation: reports, content status changes, admin audit logs

## Map Query Strategy

The first implementation supports latitude/longitude bounding-box filters. For larger scale, add PostGIS geography columns and use `ST_MakeEnvelope`, `ST_Intersects`, and distance indexes. Keep map queries paginated or bounded by viewport so dense cities do not overload the client.

## Trust Signals

Recommended next additions:

- Last verified date per feature
- Contributor reputation score
- Duplicate-place detection
- Photo evidence prompts for disputed features
- Moderation queues for new or frequently edited places
