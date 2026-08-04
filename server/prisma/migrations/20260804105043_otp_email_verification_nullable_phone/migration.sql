-- AlterTable
ALTER TABLE "otp_codes" ALTER COLUMN "phone" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "otp_codes_email_idx" ON "otp_codes"("email");
