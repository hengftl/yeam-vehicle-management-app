/*
# Create Better Auth tables and vehicle records table

1. Context
- The app uses Better Auth for email/password sign-in, storing its own tables
  in this database and connecting directly over Postgres (not through the
  Data API). It also stores vehicle gate records, one row per vehicle
  entry/exit, scoped to the signed-in user.

2. New Tables
- `user`: Better Auth users (id, name, email unique, emailVerified, image, timestamps).
- `session`: Better Auth sessions (token unique, expiry, ip/user agent, user reference).
- `account`: Better Auth credentials (provider, passwords/tokens, user reference).
- `verification`: Better Auth verification values (identifier, value, expiry).
- `vehicle_record`: one row per vehicle gate event (direction "in"/"out",
  plate number, vehicle details, confidence, image url, matched IN record).

3. Security
- Row Level Security is ENABLED on every table.
- NO policies and NO grants to anon/authenticated are added on purpose:
  the app never uses the Data API for these tables. The anon key gets
  nothing (deny by default). The app connects directly as the privileged
  Postgres role, which is the intended access path, with per-user
  filtering enforced in the server code by the signed-in user id.
*/

CREATE TABLE IF NOT EXISTS "user" (
  "id" text PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL DEFAULT false,
  "image" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "session" (
  "id" text PRIMARY KEY,
  "expiresAt" timestamp NOT NULL,
  "token" text NOT NULL UNIQUE,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "account" (
  "id" text PRIMARY KEY,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamp,
  "refreshTokenExpiresAt" timestamp,
  "scope" text,
  "password" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "verification" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expiresAt" timestamp NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "vehicle_record" (
  "id" serial PRIMARY KEY,
  "userId" text NOT NULL,
  "direction" text NOT NULL,
  "plateNumber" text,
  "vehicleType" text,
  "make" text,
  "model" text,
  "color" text,
  "description" text,
  "confidence" text,
  "imageUrl" text,
  "matchedRecordId" integer,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "vehicle_record_user_created_idx" ON "vehicle_record" ("userId", "createdAt" DESC);

ALTER TABLE "user" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "verification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "vehicle_record" ENABLE ROW LEVEL SECURITY;
