-- Update existing goals to have USD currency if they don't have one
UPDATE "deposit_schema"."goals"
SET "currency" = 'USD'
WHERE "currency" IS NULL;
