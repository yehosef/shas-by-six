# Shas by Six - Build Plan

## Phase 1: Core Setup & Data
1. **Project Structure**
   - Set up Node.js/Express backend with Vue.js frontend
   - Create SQLite database schema
   - Set up basic routing and API endpoints

2. **Data Import**
   - Read existing Sefaria JSON files from `../project/data/` 
   - Import Gemara, Rashi, Tosfos text for Berachos
   - Store in SQLite with proper page divisions

## Phase 2: Basic Reading Interface
3. **Anonymous Reader**
   - Create masechet overview page
   - Build basic amud reader (3-column: Rashi, Gemara, Tosfos)
   - Add responsive mobile layout

## Phase 3: Section Editor (No Auth Yet)
4. **Section Management**
   - Interface to divide amud into 6 sections
   - Click-to-select text boundaries by character positions
   - Save section names and descriptions
   - Cross-page section boundaries support

## Phase 4: Polish & Deploy
5. **Complete Features**
   - Progress tracking
   - Mobile editing interface
   - Polish UI/UX

6. **Deploy**
   - Test in Chrome
   - Deploy for client review

## Database Schema Recommendation (Senior Architect View):

### Tables:
```sql
-- Core text data
texts (id, masechet, amud, text_type, content, metadata)

-- Section boundaries - store as character positions within text
sections (
  id, 
  masechet, 
  amud, 
  section_number, -- 1-6
  name, 
  description,
  start_text_id,  -- references texts.id
  start_char_pos, -- character position within that text
  end_text_id,    -- references texts.id  
  end_char_pos    -- character position within that text
)
```

**Why character positions?**
- Precise boundaries that can span across amudim
- Easy to highlight text segments
- Flexible for future editing
- Maps well to frontend text selection APIs

**Alternative considered:** Word-based indexing, but char positions are more granular and handle Hebrew text better.