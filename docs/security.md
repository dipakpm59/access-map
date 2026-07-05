# Security Checklist

## Implemented In The Starter

- Password hashing with Argon2
- JWT access tokens
- Request body validation with Zod
- Helmet security headers
- CORS restricted by environment variable
- Rate limiting
- Ownership checks for user edits/deletes
- Role-based admin routes
- Soft deletion for user-generated content
- Admin action audit log

## Required Before Production

- Add refresh token rotation and token revocation
- Store refresh tokens in HttpOnly, Secure, SameSite cookies
- Add CSRF protection if using cookie auth
- Enforce HTTPS at the load balancer and app platform
- Add file upload scanning and strict image MIME validation
- Use signed upload URLs for S3/R2
- Add structured audit logs
- Add centralized error monitoring
- Add CAPTCHA or bot protection to signup and login
- Add email verification and password reset flow
- Add database backups and restore drills
- Add privacy controls for profile information

## API Rules

- Never trust ownership from the client
- Validate every body, query string, and route param
- Keep admin endpoints separate and role-protected
- Avoid returning password hashes, tokens, or private moderation notes
- Rate-limit auth, reports, uploads, and vote endpoints separately
