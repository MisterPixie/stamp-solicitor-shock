ALTER TABLE "lead" ADD COLUMN "buyerEmailHash" text;--> statement-breakpoint
CREATE INDEX "lead_buyer_email_hash_idx" ON "lead" USING btree ("buyerEmailHash");
