# Sefaria API Integration

## Overview
Integration with Sefaria's API to fetch Talmud text (Gemara, Rashi, Tosfos) according to Vilna Shas page divisions.

## Sefaria API Endpoints

### Base URL
```
https://www.sefaria.org/api/
```

### Key Endpoints We'll Use

#### 1. Text API
```
GET /api/texts/{ref}
Example: /api/texts/Berakhot.2a
```

#### 2. Text with Commentary
```
GET /api/texts/{ref}?commentary=1
Returns text with all available commentaries
```

#### 3. Index API (Metadata)
```
GET /api/index/{title}
Example: /api/index/Berakhot
Returns structure and metadata about the text
```

## Data Mapping

### Sefaria Text Structure
```json
{
  "ref": "Berakhot 2a",
  "text": ["Hebrew text segment 1", "Hebrew text segment 2"],
  "he": ["Hebrew text segment 1", "Hebrew text segment 2"],
  "sections": [2, 1],  // Daf 2, Amud a
  "commentary": [
    {
      "category": "Commentary",
      "title": "Rashi on Berakhot",
      "he": ["Rashi text 1", "Rashi text 2"]
    },
    {
      "title": "Tosafot on Berakhot",
      "he": ["Tosafot text 1", "Tosafot text 2"]
    }
  ]
}
```

### Our Database Mapping
1. Each element in `text` array → `gemara_text` row
2. Array index → `segment_number`
3. Commentary arrays → `rashi_text` and `tosfos_text` tables

## Import Strategy

### Initial Data Load
```javascript
async function importMasechet(masechetName) {
  // 1. Get index for page count
  const index = await fetchIndex(masechetName);
  const totalDapim = extractPageCount(index);
  
  // 2. Iterate through each daf
  for (let daf = 2; daf <= totalDapim; daf++) {
    // Import both amudim
    await importAmud(masechetName, daf, 'a');
    await importAmud(masechetName, daf, 'b');
  }
}

async function importAmud(masechet, daf, amud) {
  const ref = `${masechet}.${daf}${amud}`;
  const data = await fetchTextWithCommentary(ref);
  
  // Store Gemara text
  for (let i = 0; i < data.he.length; i++) {
    await saveGemaraSegment({
      amud_id: amudId,
      text_hebrew: data.he[i],
      text_english: data.text[i],
      segment_number: i + 1
    });
  }
  
  // Store Rashi
  const rashi = data.commentary.find(c => c.title.includes('Rashi'));
  if (rashi) {
    for (let i = 0; i < rashi.he.length; i++) {
      await saveRashiSegment({
        amud_id: amudId,
        text_hebrew: rashi.he[i],
        segment_number: i + 1
      });
    }
  }
  
  // Store Tosafot
  const tosafot = data.commentary.find(c => c.title.includes('Tosafot'));
  // Similar process...
}
```

## Rate Limiting and Caching

### Sefaria Rate Limits
- No official rate limit documented
- Best practice: 1-2 requests per second
- Implement exponential backoff on errors

### Caching Strategy
```javascript
const cache = new Map();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

async function fetchWithCache(url) {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  
  const data = await fetch(url);
  cache.set(url, {
    data,
    timestamp: Date.now()
  });
  
  return data;
}
```

## Error Handling

### Common Sefaria Errors
1. **404**: Text not found (some masechtos may be incomplete)
2. **500**: Server error (implement retry logic)
3. **Malformed response**: Validate data structure

### Error Recovery
```javascript
async function fetchWithRetry(url, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
      
      if (response.status === 404) {
        console.log(`Text not found: ${url}`);
        return null;
      }
      
      throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      // Exponential backoff
      await sleep(Math.pow(2, i) * 1000);
    }
  }
}
```

## Text Processing

### Hebrew Text Considerations
1. **Encoding**: UTF-8 throughout
2. **RTL Markers**: May need to strip or preserve
3. **Punctuation**: Preserve nikud and te'amim
4. **HTML**: Sefaria may include HTML tags - strip or preserve?

### Text Normalization
```javascript
function normalizeHebrewText(text) {
  return text
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[\u200E\u200F]/g, '') // Remove RTL/LTR marks
    .trim();
}
```

## Masechet List

### Standard Bavli Masechtos
```javascript
const MASECHTOS = [
  // Seder Zeraim
  { english: 'Berakhot', hebrew: 'ברכות', dapim: 64 },
  
  // Seder Moed
  { english: 'Shabbat', hebrew: 'שבת', dapim: 157 },
  { english: 'Eruvin', hebrew: 'עירובין', dapim: 105 },
  { english: 'Pesachim', hebrew: 'פסחים', dapim: 121 },
  { english: 'Rosh Hashanah', hebrew: 'ראש השנה', dapim: 35 },
  { english: 'Yoma', hebrew: 'יומא', dapim: 88 },
  { english: 'Sukkah', hebrew: 'סוכה', dapim: 56 },
  { english: 'Beitzah', hebrew: 'ביצה', dapim: 40 },
  { english: 'Taanit', hebrew: 'תענית', dapim: 31 },
  { english: 'Megillah', hebrew: 'מגילה', dapim: 32 },
  { english: 'Moed Katan', hebrew: 'מועד קטן', dapim: 29 },
  { english: 'Chagigah', hebrew: 'חגיגה', dapim: 27 },
  
  // Seder Nashim
  { english: 'Yevamot', hebrew: 'יבמות', dapim: 122 },
  { english: 'Ketubot', hebrew: 'כתובות', dapim: 112 },
  { english: 'Nedarim', hebrew: 'נדרים', dapim: 91 },
  { english: 'Nazir', hebrew: 'נזיר', dapim: 66 },
  { english: 'Sotah', hebrew: 'סוטה', dapim: 49 },
  { english: 'Gittin', hebrew: 'גיטין', dapim: 90 },
  { english: 'Kiddushin', hebrew: 'קידושין', dapim: 82 },
  
  // Seder Nezikin
  { english: 'Bava Kamma', hebrew: 'בבא קמא', dapim: 119 },
  { english: 'Bava Metzia', hebrew: 'בבא מציעא', dapim: 119 },
  { english: 'Bava Batra', hebrew: 'בבא בתרא', dapim: 176 },
  { english: 'Sanhedrin', hebrew: 'סנהדרין', dapim: 113 },
  { english: 'Makkot', hebrew: 'מכות', dapim: 24 },
  { english: 'Shevuot', hebrew: 'שבועות', dapim: 49 },
  { english: 'Avodah Zarah', hebrew: 'עבודה זרה', dapim: 76 },
  { english: 'Horayot', hebrew: 'הוריות', dapim: 14 },
  
  // Seder Kodashim
  { english: 'Zevachim', hebrew: 'זבחים', dapim: 120 },
  { english: 'Menachot', hebrew: 'מנחות', dapim: 110 },
  { english: 'Chullin', hebrew: 'חולין', dapim: 142 },
  { english: 'Bekhorot', hebrew: 'בכורות', dapim: 61 },
  { english: 'Arakhin', hebrew: 'ערכין', dapim: 34 },
  { english: 'Temurah', hebrew: 'תמורה', dapim: 34 },
  { english: 'Keritot', hebrew: 'כריתות', dapim: 28 },
  { english: 'Meilah', hebrew: 'מעילה', dapim: 22 },
  { english: 'Tamid', hebrew: 'תמיד', dapim: 10 },
  
  // Seder Taharot
  { english: 'Niddah', hebrew: 'נדה', dapim: 73 }
];
```

## Import Script

### CLI Import Tool
```javascript
// scripts/import-sefaria.js
const commander = require('commander');

commander
  .option('-m, --masechet <name>', 'Import specific masechet')
  .option('-a, --all', 'Import all masechtos')
  .option('-d, --daf <range>', 'Daf range (e.g., "2-10")')
  .option('--dry-run', 'Test without saving to database')
  .parse(process.argv);

async function main() {
  if (commander.all) {
    await importAllMasechtos();
  } else if (commander.masechet) {
    await importMasechet(commander.masechet, commander.daf);
  }
}
```

## Questions to Resolve

1. Should we import English translations?
2. How often should we sync with Sefaria for updates?
3. Should we preserve HTML formatting from Sefaria?
4. Do we need to handle other commentaries besides Rashi/Tosafot?
5. Should we implement a webhook for Sefaria updates?
6. How do we handle missing or incomplete texts?