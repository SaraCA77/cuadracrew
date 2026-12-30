ALTER TABLE "Crew" ADD COLUMN "trip" JSONB;
CREATE TABLE "LoginGrant" ("digest" TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "expiresAt" TIMESTAMP(3) NOT NULL);
CREATE INDEX "LoginGrant_expiresAt_idx" ON "LoginGrant"("expiresAt");
