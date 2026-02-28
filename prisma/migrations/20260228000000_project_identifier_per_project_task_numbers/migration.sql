-- Add nullable identifier to Project
ALTER TABLE "Project" ADD COLUMN "identifier" TEXT;

-- Backfill: natural prefix from name; collisions within workspace get numeric fallback
WITH base AS (
  SELECT id, "workspaceId",
    UPPER(SUBSTRING(REGEXP_REPLACE(name,'[^A-Za-z0-9]','','g')||'XXX',1,6)) AS nat,
    ROW_NUMBER() OVER (PARTITION BY "workspaceId" ORDER BY "createdAt", id) AS ws_rn
  FROM "Project"
),
grouped AS (
  SELECT id, "workspaceId", nat, ws_rn,
    ROW_NUMBER() OVER (PARTITION BY "workspaceId", nat ORDER BY ws_rn) AS grp_rn
  FROM base
)
UPDATE "Project" p SET "identifier" =
  CASE WHEN g.grp_rn = 1 THEN g.nat ELSE TO_CHAR(g.ws_rn, 'FM000') END
FROM grouped g WHERE p.id = g.id;

-- Make NOT NULL + add composite unique
ALTER TABLE "Project" ALTER COLUMN "identifier" SET NOT NULL;
ALTER TABLE "Project" ADD CONSTRAINT "Project_workspaceId_identifier_key" UNIQUE ("workspaceId","identifier");

-- Drop old workspace-scoped task number constraint
ALTER TABLE "Task" DROP CONSTRAINT "Task_workspaceId_number_key";

-- Renumber tasks per-project (preserve relative order)
UPDATE "Task" t SET "number" = sub.n
FROM (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY "projectId" ORDER BY "number","createdAt",id) AS n
  FROM "Task"
) sub WHERE t.id = sub.id;

-- Add project-scoped task number constraint
ALTER TABLE "Task" ADD CONSTRAINT "Task_projectId_number_key" UNIQUE ("projectId","number");

-- Drop identifier from Workspace
ALTER TABLE "Workspace" DROP CONSTRAINT "Workspace_identifier_key";
ALTER TABLE "Workspace" DROP COLUMN "identifier";
