-- Add ml pack-size volume support to CartItem and OrderItem (non-destructive)
ALTER TABLE "CartItem" ADD COLUMN "volume" TEXT NOT NULL DEFAULT '100ml';
DROP INDEX IF EXISTS "CartItem_sessionId_productId_key";
CREATE UNIQUE INDEX IF NOT EXISTS "CartItem_sessionId_productId_volume_key" ON "CartItem"("sessionId", "productId", "volume");

ALTER TABLE "OrderItem" ADD COLUMN "volume" TEXT NOT NULL DEFAULT '100ml';
