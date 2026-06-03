ALTER TABLE "Resource"
ADD COLUMN "description" TEXT,
ADD COLUMN "thumbnailUrl" TEXT,
ADD COLUMN "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "durationSeconds" INTEGER,
ADD COLUMN "isFormation" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "isMembersOnly" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "Resource_resourceType_publishedAt_idx"
ON "Resource"("resourceType", "publishedAt");

CREATE INDEX "Resource_isFormation_isMembersOnly_idx"
ON "Resource"("isFormation", "isMembersOnly");
