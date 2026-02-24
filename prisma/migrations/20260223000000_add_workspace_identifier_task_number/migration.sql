-- 1. Add nullable columns
ALTER TABLE "Workspace" ADD COLUMN "identifier" TEXT;
ALTER TABLE "Task" ADD COLUMN "workspaceId" TEXT;
ALTER TABLE "Task" ADD COLUMN "number" INTEGER;

-- 2. Populate workspace identifiers
-- For existing dev/seeded data, assign unique identifiers using a two-step approach:
-- First try natural 3-char prefix from name; for duplicates use a padded sequence number.
WITH base AS (
  SELECT id,
    UPPER(SUBSTRING(REGEXP_REPLACE(name, '[^A-Za-z0-9]', '', 'g') || 'XXX', 1, 3)) AS nat,
    ROW_NUMBER() OVER (ORDER BY "createdAt", id) AS global_rn
  FROM "Workspace"
),
grouped AS (
  SELECT id, nat, global_rn,
    ROW_NUMBER() OVER (PARTITION BY nat ORDER BY global_rn) AS grp_rn
  FROM base
)
UPDATE "Workspace" w SET "identifier" =
  CASE
    WHEN g.grp_rn = 1 THEN g.nat
    ELSE TO_CHAR(g.global_rn, 'FM000')
  END
FROM grouped g WHERE w.id = g.id;

-- 3. Fix any remaining collisions: if a workspace got a numeric id that happens to equal
--    another workspace's natural id, reassign it using a higher offset.
WITH conflicts AS (
  SELECT id,
    ROW_NUMBER() OVER (PARTITION BY identifier ORDER BY "createdAt", id) AS rn_dup,
    ROW_NUMBER() OVER (ORDER BY "createdAt", id) AS global_rn
  FROM "Workspace"
)
UPDATE "Workspace" w SET "identifier" = TO_CHAR(c.global_rn + 500, 'FM000')
FROM conflicts c
WHERE w.id = c.id AND c.rn_dup > 1;

-- 4. Populate task workspaceId from project
UPDATE "Task" t SET "workspaceId" = p."workspaceId"
FROM "Project" p WHERE t."projectId" = p.id;

-- 5. Populate task numbers (per-workspace sequential, ordered by createdAt)
UPDATE "Task" t SET "number" = sub.n
FROM (
  SELECT t.id,
    ROW_NUMBER() OVER (PARTITION BY p."workspaceId" ORDER BY t."createdAt", t.id) AS n
  FROM "Task" t
  JOIN "Project" p ON t."projectId" = p.id
) sub
WHERE t.id = sub.id;

-- 6. Add NOT NULL + constraints
ALTER TABLE "Workspace" ALTER COLUMN "identifier" SET NOT NULL;
ALTER TABLE "Task" ALTER COLUMN "workspaceId" SET NOT NULL;
ALTER TABLE "Task" ALTER COLUMN "number" SET NOT NULL;
ALTER TABLE "Workspace" ADD CONSTRAINT "Workspace_identifier_key" UNIQUE ("identifier");
ALTER TABLE "Task" ADD CONSTRAINT "Task_workspaceId_number_key" UNIQUE ("workspaceId", "number");
ALTER TABLE "Task" ADD CONSTRAINT "Task_workspaceId_fkey"
  FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
