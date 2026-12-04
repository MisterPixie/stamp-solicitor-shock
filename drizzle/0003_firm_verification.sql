ALTER TABLE "firm" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "regionsServed" text;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "companiesHouseNumber" text;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "regulatorType" text;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "regulatorNumber" text;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "workEmail" text;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "workEmailDomain" text;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "workEmailIsFreeMailer" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "verificationStatus" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "verificationNotes" text;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "appliedAt" timestamp;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "verifiedAt" timestamp;--> statement-breakpoint
ALTER TABLE "firm" ADD COLUMN "verifiedBy" text;--> statement-breakpoint
-- Grandfather firms that existed before verification-gated onboarding.
UPDATE "firm" SET "verificationStatus" = 'approved', "verifiedAt" = COALESCE("verifiedAt", now()), "verifiedBy" = COALESCE("verifiedBy", 'migration:0003');
