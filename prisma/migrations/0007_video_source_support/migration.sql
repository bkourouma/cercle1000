CREATE TYPE "VideoSourceType" AS ENUM ('youtube', 'external', 'upload');

ALTER TABLE "Video"
  ALTER COLUMN "youtubeId" DROP NOT NULL,
  ADD COLUMN "sourceType" "VideoSourceType" NOT NULL DEFAULT 'youtube',
  ADD COLUMN "sourceUrl" TEXT;

UPDATE "Video"
SET
  "sourceType" = 'youtube',
  "sourceUrl" = CONCAT('https://www.youtube.com/watch?v=', "youtubeId")
WHERE "youtubeId" IS NOT NULL AND "sourceUrl" IS NULL;

CREATE UNIQUE INDEX "Video_sourceUrl_key" ON "Video"("sourceUrl");
