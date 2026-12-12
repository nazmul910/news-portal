BEGIN;

-- Seeded stories have both published HTML and an editable document.
UPDATE "Article"
SET "body" = replace(replace("body", 'DEMU NEWS', 'DEMO NEWS'), 'ডেমু নিউজ', 'ডেমো নিউজ'),
    "contentJson" = replace(replace("contentJson"::text, 'DEMU NEWS', 'DEMO NEWS'), 'ডেমু নিউজ', 'ডেমো নিউজ')::jsonb,
    "source" = replace("source", 'ডেমু নিউজ ডেস্ক', 'ডেমো নিউজ ডেস্ক')
WHERE "body" LIKE ANY (ARRAY['%DEMU NEWS%', '%ডেমু নিউজ%'])
   OR "contentJson"::text LIKE ANY (ARRAY['%DEMU NEWS%', '%ডেমু নিউজ%'])
   OR "source" = 'ডেমু নিউজ ডেস্ক';

UPDATE "Block"
SET "body" = replace(replace("body", 'DEMU NEWS', 'DEMO NEWS'), 'ডেমু নিউজ', 'ডেমো নিউজ')
WHERE "kind" IN ('pages', 'settings')
  AND "body" LIKE ANY (ARRAY['%DEMU NEWS%', '%ডেমু নিউজ%']);

UPDATE "Media" SET "copyright" = 'DEMO NEWS' WHERE "copyright" = 'DEMU NEWS';
UPDATE "User" SET "name" = 'ডেমো নিউজ ডেস্ক' WHERE "name" = 'ডেমু নিউজ ডেস্ক';
UPDATE "User" SET "name" = 'DEMO সম্পাদক' WHERE "name" = 'DEMU সম্পাদক';

COMMIT;
