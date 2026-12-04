ALTER TABLE "user" ADD COLUMN "deletionRequestedAt" timestamp;--> statement-breakpoint
ALTER TABLE "lead" ADD COLUMN "deletionRequestedAt" timestamp;--> statement-breakpoint
ALTER TABLE "lead" ADD COLUMN "deletionStatus" text DEFAULT 'none' NOT NULL;--> statement-breakpoint
CREATE TABLE "data_subject_request" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text,
	"email" text NOT NULL,
	"type" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"notes" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"processedAt" timestamp
);--> statement-breakpoint
ALTER TABLE "data_subject_request" ADD CONSTRAINT "data_subject_request_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dsr_user_idx" ON "data_subject_request" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "dsr_email_idx" ON "data_subject_request" USING btree ("email");
