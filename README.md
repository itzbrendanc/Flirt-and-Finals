# Flirt and Fianls

Flirt and Fianls is a full-stack Next.js app for verified college social discovery, friendship, matching, and real-time messaging. It is designed around trust and safety first: students sign up with email and password, complete ID verification, then unlock swiping, matches, chat, and premium features.

## Stack

- Next.js 16 App Router + React 19
- Tailwind CSS for futuristic neon UI
- Prisma ORM with PostgreSQL
- Argon2 password hashing
- JWT session cookies via `jose`
- Cloudinary for secure image and ID uploads
- Pusher for real-time chat, typing, and notifications
- Stripe Checkout + webhooks for premium subscriptions

## Features

- Email/password auth with hashed passwords and signed HTTP-only session cookies
- Rich student profiles with demographics, photos, interests, bio, and verified badge
- ID verification workflow with admin approval queue
- Verified-only swiping and automatic mutual matches
- Real-time direct chat with read receipts, typing signals, and heart reactions
- Friends, mutual connections, and optional social/study groups
- Premium subscription entry point for likes-you, boosts, and unlimited swipes
- Admin dashboard for verification review, abuse reports, and top-line analytics
- Mobile and desktop responsive visual system with neon gradients and heart-themed styling

## Project Structure

```text
app/
  api/                  Route handlers for auth, profiles, swipes, chat, uploads, admin, Stripe, and Pusher
  app/                  Authenticated product area
  sign-in/              Login page
  sign-up/              Registration page
components/             Reusable UI, dashboard shell, chat, swipe deck, forms
lib/                    Auth, Prisma, rate limiting, validation, integrations
prisma/                 PostgreSQL schema and seed script
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in real values:

```bash
cp .env.example .env.local
```

Required categories:

- Database: `DATABASE_URL`, `DIRECT_URL`
- Sessions: `SESSION_SECRET`, `SESSION_COOKIE_NAME`
- Uploads: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Realtime: `PUSHER_APP_ID`, `NEXT_PUBLIC_PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`
- Billing: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PREMIUM_PRICE_ID`
- App metadata: `NEXT_PUBLIC_APP_URL`, `APP_NAME`, `ADMIN_EMAILS`

## Local Setup

1. Install dependencies.

```bash
npm install
```

2. Start PostgreSQL and create a database named `flirtandfianls`.

3. Generate Prisma client and run migrations.

```bash
npm run prisma:generate
npm run prisma:migrate
```

4. Seed sample users.

```bash
npm run db:seed
```

5. Start the app.

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000).

## Production Notes

- Use a managed PostgreSQL provider such as Neon, Supabase Postgres, RDS, or Railway.
- Put Cloudinary behind signed uploads only. This repo already generates server-side signatures through `/api/uploads/signature`.
- Terminate TLS and set `NEXT_PUBLIC_APP_URL` to your production origin.
- Rotate `SESSION_SECRET`, Stripe, Cloudinary, and Pusher secrets through your deployment platform.
- Configure Stripe webhook delivery to `POST /api/stripe/webhook`.
- Set strict file validation and moderation rules in Cloudinary or your chosen object storage pipeline for profile and ID images.
- Add database backups, monitoring, and abuse-alerting before launch.

## Security Model

- Passwords are hashed with Argon2id.
- Sessions use signed HTTP-only cookies.
- Protected APIs call `requireUser()` or `requireAdmin()`.
- Swiping is blocked until `verificationStatus === APPROVED`.
- Real-time Pusher private channel subscriptions are authenticated on the backend.
- Basic DB-backed rate limiting is included through `RateLimitEvent`.

## Recommended Deployment

### Vercel

1. Import the repo into Vercel.
2. Add all environment variables from `.env.example`.
3. Provision PostgreSQL, Cloudinary, Pusher, and Stripe.
4. Run `prisma migrate deploy` during build or release.
5. Add a Stripe webhook pointing to your production deployment.

### Other Platforms

This app also fits Railway, Render, Fly.io, or a Docker-based Node.js deployment. The core requirements are:

- Node.js 20+
- PostgreSQL
- Environment variable support
- Outbound access to Cloudinary, Stripe, and Pusher

## Important Follow-Up Before Launch

- Add email verification and password reset flows.
- Add malware/content moderation scanning for uploads.
- Add stricter subscription entitlement handling for renewals, cancellations, and failed payments.
- Add end-to-end tests for auth, swipes, matching, and admin verification review.
- Add row-level audit logging for moderation actions if you expect scale.
