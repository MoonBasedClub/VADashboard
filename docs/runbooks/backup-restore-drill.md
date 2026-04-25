# Backup And Restore Drill Runbook

## Goal
Validate that production data can be backed up, restored into an isolated drill database, and verified within a controlled recovery window.

## Scope
- Source: production Postgres (Supabase-managed Postgres).
- Target: isolated temporary drill database (`va_restore_drill_YYYYMMDD`).
- Data safety: no writes to production schema during the drill.

## Preconditions
- Access to production database connection string (`PROD_DATABASE_URL`).
- Access to a separate restore target connection string with create/drop rights (`RESTORE_ADMIN_DATABASE_URL`).
- Local tools installed: `pg_dump`, `pg_restore`, `psql`, `sha256sum` (or `shasum -a 256` on macOS).
- Drill operator + observer assigned.

## Variables
```bash
export PROD_DATABASE_URL='postgres://...'
export RESTORE_ADMIN_DATABASE_URL='postgres://...'
export DRILL_TS="$(date +%Y%m%d_%H%M%S)"
export DRILL_DB_NAME="va_restore_drill_${DRILL_TS}"
export BACKUP_FILE="/tmp/va_prod_${DRILL_TS}.dump"
```

## Checklist
- [ ] Operator and observer assigned.
- [ ] Freeze window approved (no schema migrations during drill).
- [ ] Backup artifact path and retention window confirmed.
- [ ] Restore target is isolated from production traffic.
- [ ] Success criteria agreed before start.

## Drill Procedure

### 1) Capture backup from production
```bash
pg_dump \
  --format=custom \
  --compress=9 \
  --no-owner \
  --no-privileges \
  --file "$BACKUP_FILE" \
  "$PROD_DATABASE_URL"
```

### 2) Verify backup artifact integrity
```bash
# Linux
sha256sum "$BACKUP_FILE"

# macOS fallback
shasum -a 256 "$BACKUP_FILE"

ls -lh "$BACKUP_FILE"
```

Expected: file exists, non-zero size, checksum recorded in drill log.

### 3) Create isolated restore database
```bash
psql "$RESTORE_ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 <<SQL
CREATE DATABASE ${DRILL_DB_NAME};
SQL
```

### 4) Restore backup into isolated database
```bash
export DRILL_DB_URL="${RESTORE_ADMIN_DATABASE_URL%/*}/${DRILL_DB_NAME}"

pg_restore \
  --clean \
  --if-exists \
  --no-owner \
  --no-privileges \
  --dbname "$DRILL_DB_URL" \
  "$BACKUP_FILE"
```

### 5) Run post-restore verification queries
```bash
psql "$DRILL_DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
SELECT COUNT(*) AS organizations FROM "Organization";
SELECT COUNT(*) AS users FROM "UserProfile";
SELECT COUNT(*) AS memberships FROM "Membership";
SELECT COUNT(*) AS calls FROM "Call";
SELECT COUNT(*) AS leads FROM "Lead";
SELECT COUNT(*) AS webhook_deliveries FROM "WebhookDelivery";
SQL
```

Optional tenant-isolation sanity check:
```bash
psql "$DRILL_DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
SELECT organization_id, COUNT(*)
FROM "Call"
GROUP BY organization_id
ORDER BY COUNT(*) DESC
LIMIT 10;
SQL
```

### 6) Record duration and compare to target RTO
```bash
# Record start/end times in drill notes and compute elapsed minutes.
```

### 7) Clean up drill database
```bash
psql "$RESTORE_ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 <<SQL
DROP DATABASE IF EXISTS ${DRILL_DB_NAME};
SQL
```

## Success Criteria
- Backup completed without `pg_dump` errors.
- Backup checksum recorded and artifact size non-zero.
- Restore completed without `pg_restore` errors.
- Verification queries return valid row counts for core tables.
- Total drill duration meets target recovery time objective (RTO): `<= 60 minutes`.
- No production data corruption or production write side effects.

## Failure Diagnostics
- If backup fails:
  - Confirm `PROD_DATABASE_URL` credentials and network access.
  - Re-run with verbose output: `pg_dump --verbose ...`.
- If restore fails:
  - Re-run `pg_restore --verbose ...` and capture first failing object.
  - Confirm target DB is empty/isolation DB and role has create/drop rights.
- If validation fails:
  - Re-run row-count queries against production read replica for comparison.
  - Log discrepancies by table and block release if unexplained.

## Evidence To Capture
- Drill timestamp, operator, observer.
- Backup checksum + file size.
- Restore logs (start/end timestamps).
- Verification query output.
- Final pass/fail decision with remediation owner if failed.
