# Database Cleanup - October 6, 2025

## Issue

Database contained duplicate masechtot entries:
- **Total records**: 76
- **Expected**: 38 (all Talmud Bavli masechtot)
- **Problem**: Each masechta existed twice

## Investigation

```sql
SELECT COUNT(*) FROM masechtot;
-- Result: 76

SELECT name_english, COUNT(*) as count
FROM masechtot
GROUP BY name_english
HAVING count > 1;
-- Result: All 38 masechtot appeared twice
```

## Duplicate Pattern

- **IDs 1-38**: Original masechtot (correct data)
- **IDs 39-76**: Exact duplicates

Example:
- ID 1: Berachos, 128 amudim
- ID 39: Berachos, 128 amudim (duplicate)

## Breakdown by Seder

| Seder | Records | Expected |
|-------|---------|----------|
| Zeraim | 2 | 1 |
| Moed | 24 | 12 |
| Nashim | 14 | 7 |
| Nezikin | 16 | 8 |
| Kodshim | 18 | 9 |
| Taharos | 2 | 1 |
| **Total** | **76** | **38** |

## Root Cause

Likely the seed script (`npm run db:seed`) was run twice, duplicating all masechtot.

## Solution

Deleted duplicate entries:

```sql
DELETE FROM masechtot WHERE id >= 39;
```

## Verification

```sql
SELECT COUNT(*) FROM masechtot;
-- Result: 38 ✓

SELECT COUNT(DISTINCT name_english) FROM masechtot;
-- Result: 38 ✓
```

## Impact

- ✓ Frontend API calls now return 38 masechtot (not 76)
- ✓ No foreign key constraint violations (duplicates had no amudim references)
- ✓ All masechtot accessible via name or ID
- ✓ No data loss (kept original IDs 1-38)

## Database State After Cleanup

- Total masechtot: **38**
- Total amudim: **10,698**
- Database size: **167 MB**
- All sections and progress data: **Intact**
