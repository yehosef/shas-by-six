# Current State - Shas by Six Application

**Last Updated:** October 6, 2025
**Status:** ✅ Stable - No known issues

## System Overview

Shas by Six is a full-stack Torah learning application for studying Gemara (Talmud Bavli). The app breaks down each amud (page) into six sections for easier review and study using authentic text from Sefaria.org.

## Architecture

### Technology Stack

**Backend:**
- Node.js with Express
- SQLite3 database
- JWT authentication
- ES modules (`"type": "module"`)

**Frontend:**
- Vue 3 with Composition API
- Vite build tool
- Pinia state management
- Vue Router

**Database:**
- File: `backend/db/shas_by_six.db` (167MB)
- 38 masechtot (Talmudic tractates)
- 10,698 amudim (pages)
- Full text for Gemara, Rashi, and Tosafos

### Server Configuration

```bash
Backend:  http://localhost:3267 (API)
Frontend: http://localhost:5173 (UI)
```

**Start Servers:**
```bash
npm run dev              # Both servers
npm run dev:backend      # Backend only
npm run dev:frontend     # Frontend only
```

## Database Schema

### Core Tables

**masechtot** (38 records):
- Talmudic tractates organized by seder
- Includes English/Hebrew names, total amudim count

**amudim** (10,698 records):
- Individual pages within each tractate
- Contains full text (Gemara, Rashi, Tosafos)
- JSON-encoded text segments for highlighting

**sections** (6 per amud):
- Divisions of each amud for learning tracking
- Includes name, description, segment boundaries
- Optional cross-amud spanning

**users**:
- Role-based permissions (viewer/editor/admin)
- Default admin: `admin` / `admin123`

**user_progress**:
- Tracks completion of individual sections
- Per-user, per-section granularity

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Get JWT token
- `POST /api/auth/logout` - Clear session
- `GET /api/auth/user` - Get current user

### Masechtot
- `GET /api/masechtot` - List all masechtot with progress
- `GET /api/masechtot/:identifier` - Get masechet with amudim and sections
  - Accepts numeric ID or name (e.g., `1` or `Bava_Kamma`)

### Amudim
- `GET /api/amudim/masechet/:identifier` - List amudim for masechet
- `GET /api/amudim/:identifier/:daf/:side` - Get specific amud with text
  - Example: `/api/amudim/Berachos/2/a`

### Sections
- `GET /api/sections/amud/:amudId` - Get sections for amud
- `POST /api/sections` - Create new section (editor/admin)
- `PUT /api/sections/:id` - Update section (editor/admin)
- `DELETE /api/sections/:id` - Delete section (editor/admin)

### Progress
- `GET /api/progress/masechet/:masechetId` - User progress for masechet
- `POST /api/progress/section/:sectionId/toggle` - Toggle section completion

### Sefaria
- `GET /api/sefaria/text/:masechet/:daf/:side` - Fetch text from Sefaria API

## Frontend Routes

### Public Routes
- `/` - Homepage
- `/login` - Login page
- `/register` - Registration page
- `/masechtot` - List of all masechtot
- `/masechet/:name` - Masechet grid (amudim table)
  - Example: `/masechet/Bava_Kamma`
- `/amud/:masechetName/:daf/:side` - Full amud text view
  - Example: `/amud/Berachos/2/a`

### Authenticated Routes
- `/progress` - User progress tracking (viewer+)
- `/editor` - Section editor (editor/admin)
- `/admin` - User management (admin only)

## URL Structure

Uses underscores for masechta names with spaces:
- `/masechet/Bava_Kamma` (not `Bava%20Kamma`)
- `/amud/Rosh_Hashanah/2/a`

Backend automatically converts:
- Underscores → spaces for database lookups
- Supports both numeric IDs and names

## Key Features

### ✅ Working Features

1. **User Authentication**
   - JWT-based login/logout
   - Role-based access control
   - Admin, editor, and viewer roles

2. **Masechet Browsing**
   - All 38 masechtot listed
   - Organized by seder
   - Progress indicators

3. **Amud Grid View**
   - 6-column section layout
   - Visual completion status
   - Clickable page numbers
   - Show all amudim (no pagination)

4. **Text Reader**
   - Three-column layout (Tosafot, Gemara, Rashi)
   - Toggle commentary per segment
   - Section highlighting
   - Dibur hamatchil bold formatting

5. **Section Management** (Editor/Admin)
   - Create/edit/delete sections
   - Visual text editor
   - Cross-amud boundaries support

6. **Progress Tracking**
   - Mark sections as completed
   - Visual progress indicators
   - Per-masechet statistics

7. **Sefaria Integration**
   - Import text from Sefaria API
   - Standard Vilna Shas numbering
   - Gemara, Rashi, Tosafos layers

## Recent Changes (October 6, 2025)

1. **Database Cleanup**
   - Removed 38 duplicate masechtot entries
   - Now exactly 38 unique masechtot

2. **URL Structure**
   - Changed from percent-encoding to underscores
   - `/masechet/Bava_Kamma` instead of `/masechet/Bava%20Kamma`

3. **UI Improvements**
   - Fixed table header (changed "מאימתי" to "דף")
   - Made amud cells clickable
   - Made section cells conditionally clickable
   - Commentary buttons now 25% opacity (was hidden)
   - Removed pagination (show all amudim)

See `.claude/notes/session-2025-10-06/WORK-LOG.md` for details.

## Development Workflow

### First Time Setup
```bash
npm run install:all    # Install dependencies
npm run db:init        # Initialize database
npm run db:seed        # Seed with 38 masechtot
npm run import:data    # Import text from JSON files
```

### Daily Development
```bash
npm run dev            # Start both servers
npm run lint           # Lint frontend code
```

### Database Operations
```bash
npm run db:init        # Reset schema (destructive!)
npm run db:seed        # Add sample data
```

## File Structure

```
shasbysix/
├── backend/
│   ├── db/
│   │   ├── shas_by_six.db (167MB)
│   │   └── schema.sql
│   └── src/
│       ├── routes/         # API endpoints
│       ├── middleware/     # Auth, validation
│       └── config/         # Database config
├── frontend/
│   └── src/
│       ├── views/          # Page components
│       ├── components/     # Reusable components
│       ├── stores/         # Pinia state
│       └── router/         # Vue Router config
├── .claude/
│   ├── CURRENT-STATE.md    # This file
│   ├── resume.md           # Session resume instructions
│   ├── README.md           # Overview
│   ├── notes/              # Session work logs
│   └── archive/            # Historical documents
└── CLAUDE.md               # Project instructions
```

## Known Issues

None at this time. System is stable.

## Future Enhancements (Not Currently Planned)

- Virtual scrolling for very large masechtot
- Offline mode with service workers
- Advanced search functionality
- Study scheduling and reminders
- Social features (study groups, shared progress)

## How to Resume Development

1. **Start Servers:**
   ```bash
   npm run dev
   ```

2. **Login:**
   - Navigate to http://localhost:5173/login
   - Username: `admin`
   - Password: `admin123`

3. **Access Key Pages:**
   - Masechtot list: http://localhost:5173/masechtot
   - Masechet grid: http://localhost:5173/masechet/Berachos
   - Amud view: http://localhost:5173/amud/Berachos/2/a
   - Editor: http://localhost:5173/editor
   - Admin: http://localhost:5173/admin

4. **Review Recent Changes:**
   - Read `.claude/notes/session-2025-10-06/WORK-LOG.md`
   - Check `.claude/resume.md` for session continuity

5. **Check Database State:**
   ```bash
   sqlite3 backend/db/shas_by_six.db "SELECT COUNT(*) FROM masechtot;"
   # Should return: 38
   ```

## Support & Documentation

- **Project README**: `/README.md`
- **Claude Instructions**: `/CLAUDE.md`
- **Session Notes**: `/.claude/notes/`
- **API Health Check**: http://localhost:3267/api/health

---

**Status:** ✅ Production-ready
**Last Verified:** October 6, 2025
