# Deployment Guide

## Simple Managed Deployment

- Frontend: Vercel or Netlify
- API: Render, Fly.io, Railway, Heroku, or AWS Elastic Beanstalk
- Database: Neon, Supabase, Railway PostgreSQL, Render PostgreSQL, or AWS RDS
- Photos: AWS S3 or Cloudflare R2

## Environment Variables

API:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `WEB_ORIGIN`
- `PORT`

Web:

- `VITE_API_URL`

## Production Notes

1. Use a long random `JWT_SECRET`.
2. Run Prisma migrations during deploy.
3. Configure CORS to the exact frontend origin.
4. Enable database backups.
5. Put uploads in object storage, not the API filesystem.
6. Add monitoring for API errors, slow database queries, and moderation queue growth.

## AWS Reference Architecture

- CloudFront + S3 or Amplify for frontend hosting
- ECS Fargate or Elastic Beanstalk for the API
- RDS PostgreSQL with PostGIS enabled
- S3 for uploads
- Secrets Manager for environment secrets
- CloudWatch for logs and alarms
