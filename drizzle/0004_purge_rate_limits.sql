CREATE TABLE "rate_limit_counter" (
	"id" text PRIMARY KEY NOT NULL,
	"bucketKey" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"windowStart" timestamp NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "rate_limit_counter_bucketKey_unique" UNIQUE("bucketKey")
);--> statement-breakpoint
CREATE INDEX "rate_limit_window_idx" ON "rate_limit_counter" USING btree ("windowStart");
