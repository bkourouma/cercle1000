ALTER TABLE "Resource"
ADD COLUMN "contentBody" TEXT,
ADD COLUMN "deliveryMode" TEXT NOT NULL DEFAULT 'link';
