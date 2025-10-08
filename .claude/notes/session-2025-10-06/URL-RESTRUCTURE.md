# URL Restructure - October 6, 2025

## Problem

URLs used percent-encoding for masechta names with spaces:
- `/masechet/Bava%20Kamma` (hard to read)
- `/amud/Bava%20Metzia/2/a` (ugly in browser URL bar)

## Solution

Use underscores instead of percent-encoding:
- `/masechet/Bava_Kamma` ✓
- `/amud/Bava_Metzia/2/a` ✓

## Implementation

### Frontend: Convert Spaces → Underscores

**MasechtotView.vue** (list page):
```javascript
const goToMasechet = (name) => {
  const urlName = name.replace(/ /g, '_');
  router.push(`/masechet/${urlName}`);
};
```

**MasechetView.vue** (grid page):
```javascript
// When fetching data
const name = route.params.name.replace(/_/g, ' ');
const response = await axios.get(`/api/masechtot/${name}`);

// When navigating to amud
const urlName = masechet.value.name_english.replace(/ /g, '_');
router.push(`/amud/${urlName}/${daf}/${side}`);
```

**AmudView.vue** (text page):
```javascript
// When fetching data
const name = masechetName.replace(/_/g, ' ');
const response = await axios.get(`/api/amudim/${name}/${daf}/${side}`);
```

### Backend: Convert Underscores → Spaces

**masechtot.js**:
```javascript
const { identifier } = req.params;
const isNumeric = /^\d+$/.test(identifier);
// Convert underscores to spaces for name lookups
const lookupValue = isNumeric ? identifier : identifier.replace(/_/g, ' ');

const masechet = await get(`
  SELECT * FROM masechtot
  WHERE ${isNumeric ? 'id = ?' : 'LOWER(name_english) = LOWER(?)'}
`, [lookupValue]);
```

**amudim.js**:
```javascript
const { masechetIdentifier, daf, side } = req.params;
const isNumeric = /^\d+$/.test(masechetIdentifier);
const lookupValue = isNumeric ? masechetIdentifier : masechetIdentifier.replace(/_/g, ' ');

const masechet = await get(`
  SELECT id FROM masechtot
  WHERE ${isNumeric ? 'id = ?' : 'LOWER(name_english) = LOWER(?)'}
`, [lookupValue]);
```

## Pattern

1. **Frontend generates URLs**: Replace spaces with underscores
2. **Frontend reads URLs**: Replace underscores with spaces
3. **Backend receives URLs**: Replace underscores with spaces
4. **Database stores**: Original names with spaces

## Backward Compatibility

✓ Numeric IDs still work:
- `/masechet/1` → Berachos
- `/amud/1/2/a` → Berachos 2a

✓ Names without spaces work:
- `/masechet/Berachos` → Works
- `/masechet/Shabbos` → Works

✓ Names with underscores work:
- `/masechet/Bava_Kamma` → Works
- `/amud/Rosh_Hashanah/2/a` → Works

## Masechtot with Spaces

| Masechta Name | URL Format |
|---------------|------------|
| Bava Kamma | `/masechet/Bava_Kamma` |
| Bava Metzia | `/masechet/Bava_Metzia` |
| Bava Basra | `/masechet/Bava_Basra` |
| Moed Katan | `/masechet/Moed_Katan` |
| Rosh Hashanah | `/masechet/Rosh_Hashanah` |
| Avodah Zarah | `/masechet/Avodah_Zarah` |

## Testing

Verified all masechet names work correctly:
```bash
curl http://localhost:3267/api/masechtot/Bava_Kamma
curl http://localhost:3267/api/amudim/Bava_Kamma/2/a
curl http://localhost:3267/api/masechtot/Rosh_Hashanah
```

All return correct data ✓

## Benefits

- ✓ Cleaner URLs
- ✓ Easier to read
- ✓ Better for bookmarking
- ✓ Still URL-safe (underscores don't need encoding)
- ✓ Backward compatible with numeric IDs
