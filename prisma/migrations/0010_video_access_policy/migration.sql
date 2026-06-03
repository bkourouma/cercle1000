ALTER TABLE "Video" ADD COLUMN "accessPolicy" TEXT NOT NULL DEFAULT 'free';

UPDATE "Video"
SET "accessPolicy" = CASE WHEN "isMembersOnly" THEN 'member' ELSE 'free' END;

