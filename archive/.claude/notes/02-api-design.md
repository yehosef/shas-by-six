# API Design Document

## Base URL Structure
```
/api/v1/
```

## Endpoints

### Masechtot (Tractates)

#### GET /api/v1/masechtot
Get all tractates with completion status
```json
Response:
[
  {
    "id": 1,
    "name_english": "Berachos",
    "name_hebrew": "ברכות",
    "seder": "Zeraim",
    "total_amudim": 128,
    "completed_amudim": 45,
    "completion_percentage": 35.2
  }
]
```

#### GET /api/v1/masechtot/:id
Get single masechet with all amudim
```json
Response:
{
  "id": 1,
  "name_english": "Berachos",
  "name_hebrew": "ברכות",
  "amudim": [
    {
      "id": 1,
      "daf_number": 2,
      "amud_side": "a",
      "short_name": "Opening Prayers",
      "has_sections": true,
      "sections_count": 6
    }
  ]
}
```

### Amudim (Pages)

#### GET /api/v1/amudim/:id
Get single amud with all text and sections
```json
Response:
{
  "id": 1,
  "masechet_id": 1,
  "masechet_name": "Berachos",
  "daf_number": 2,
  "amud_side": "a",
  "short_name": "Opening Prayers",
  "gemara_text": [
    {
      "segment_number": 1,
      "text_hebrew": "מאימתי קורין את שמע בערבית",
      "text_english": "From when do we read Shema in the evening?"
    }
  ],
  "rashi_text": [...],
  "tosfos_text": [...],
  "sections": [
    {
      "id": 1,
      "section_number": 1,
      "title": "When to Say Shema",
      "description": "Discussion of the proper time for evening Shema",
      "start_segment": 1,
      "end_segment": 5
    }
  ]
}
```

#### GET /api/v1/amudim/:id/text
Get just the text content (for faster loading)
```json
Response:
{
  "gemara": [...],
  "rashi": [...],
  "tosfos": [...]
}
```

#### PUT /api/v1/amudim/:id
Update amud metadata (short name)
```json
Request:
{
  "short_name": "New Name"
}
```

### Sections

#### GET /api/v1/amudim/:id/sections
Get all sections for an amud

#### POST /api/v1/amudim/:id/sections
Create all 6 sections for an amud (batch operation)
```json
Request:
{
  "sections": [
    {
      "section_number": 1,
      "title": "Section 1 Title",
      "description": "Description",
      "start_segment": 1,
      "end_segment": 5
    },
    // ... sections 2-6
  ]
}
```

#### PUT /api/v1/sections/:id
Update a single section
```json
Request:
{
  "title": "Updated Title",
  "description": "Updated Description",
  "start_segment": 1,
  "end_segment": 7,
  "spans_to_next_amud": false
}
```

#### DELETE /api/v1/amudim/:id/sections
Delete all sections for an amud (reset)

### Text Import (Admin)

#### POST /api/v1/import/sefaria
Trigger import from Sefaria API
```json
Request:
{
  "masechet": "Berachos",
  "start_daf": 2,
  "end_daf": 64
}
```

#### GET /api/v1/import/status
Check import job status

### Search and Navigation

#### GET /api/v1/search
Search across all text
```json
Request params:
?q=search_term&masechet=1&type=gemara
```

#### GET /api/v1/navigate/:masechet/:daf/:amud
Get amud by Talmudic reference (e.g., "Berachos 2a")

### Progress Tracking

#### GET /api/v1/progress
Get overall progress statistics
```json
Response:
{
  "total_amudim": 5422,
  "completed_amudim": 1250,
  "percentage": 23.1,
  "by_masechet": [...]
}
```

## Error Responses

### Standard Error Format
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid section boundaries",
    "details": {
      "field": "end_segment",
      "issue": "Cannot exceed total segments in amud"
    }
  }
}
```

### Error Codes
- `NOT_FOUND` - Resource not found
- `VALIDATION_ERROR` - Invalid input data
- `CONFLICT` - Resource already exists
- `SERVER_ERROR` - Internal server error
- `SEFARIA_ERROR` - Error fetching from Sefaria

## Request/Response Headers

### Required Headers
```
Content-Type: application/json
Accept: application/json
```

### CORS Headers (for frontend)
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

## Rate Limiting
- No rate limiting for MVP
- Consider adding for Sefaria API calls to respect their limits

## Caching Strategy
- Cache Sefaria responses for 24 hours
- Cache masechet lists indefinitely (static data)
- No caching for sections (always fresh)

## Pagination
For large result sets:
```
GET /api/v1/amudim?page=1&limit=20

Response headers:
X-Total-Count: 5422
X-Page-Count: 272
Link: <...?page=2>; rel="next", <...?page=272>; rel="last"
```

## Questions to Resolve
1. Should we version the API from the start?
2. Do we need bulk operations for sections?
3. Should we implement ETags for caching?
4. Do we need webhooks for section updates?
5. Should we add GraphQL alongside REST?