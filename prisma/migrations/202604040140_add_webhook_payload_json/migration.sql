ALTER TABLE "WebhookDelivery"
ADD COLUMN IF NOT EXISTS "rawPayloadJson" JSONB;
