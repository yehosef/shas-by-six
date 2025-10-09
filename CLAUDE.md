# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"Shas by Six" is a Torah learning tool for studying Gemara (Talmud Bavli). The application helps users break down each amud (page) of the Gemara into six sections for easier review and study, using authentic text from Sefaria.org.

## Project Structure

```
shasbysix/
├── backend/               # Node.js API server (Express + SQLite)
├── frontend/              # Vue.js 3 client application
├── package.json           # Root commands & dependencies
├── README.md             # Detailed project documentation
├── CLAUDE.md             # Development guidelines
└── archive/              # Historical code and documents
    ├── legacy-php/       # Original PHP implementation
    ├── experiments/      # Development experiments (aicode, gemini)
    ├── export-tools/     # Data export utilities
    └── design-docs/      # PDFs, mockups, proposals
```

## Development Commands

### Essential Setup (First Time)
```bash
npm run install:all    # Install backend + frontend dependencies
npm run db:init        # Initialize SQLite database with schema
npm run db:seed        # Seed database with 38 masechtot + admin user
npm run import:data     # Import all Talmud text (~100MB from JSON files)
```

### Development Workflow
```bash
npm run dev            # Start both servers (backend:3000 + frontend:5173)
npm run dev:backend    # Backend only (for API-focused work)
npm run dev:frontend   # Frontend only (for UI-focused work)
```

### Production & Testing
```bash
npm run build          # Build frontend for production
npm run start          # Start backend in production mode
npm run lint           # Run ESLint on frontend code (from frontend/)
```

### Database Operations
```bash
npm run db:init        # Reset database schema (destructive)
npm run db:seed        # Add sample data and admin user (admin/admin123)
```

## Architecture & Technology Stack

### Backend (`backend/src/`)
- **Framework**: Express.js with ES modules (`"type": "module"`)
- **Database**: SQLite3 with foreign key constraints
- **Authentication**: JWT tokens with bcryptjs password hashing
- **Security**: Helmet, CORS, rate limiting, input validation
- **Key Routes**: `/api/auth`, `/api/masechtot`, `/api/amudim`, `/api/sections`, `/api/progress`, `/api/sefaria`

### Frontend (`frontend/src/`)
- **Framework**: Vue 3 with Composition API
- **State Management**: Pinia stores (auth, progress tracking)
- **Routing**: Vue Router with authentication guards
- **Build Tool**: Vite with proxy to backend API
- **Styling**: Custom CSS with CSS variables, Hebrew RTL support
- **Linting**: ESLint with Vue plugin and Standard config

### Database Schema (8 tables)
- **Users**: Role-based permissions (viewer/editor/admin)
- **Masechtot**: 38 pre-loaded Talmudic tractates
- **Amudim**: Individual pages within each tractate
- **Sections**: Six divisions per amud with editable boundaries
- **User Progress**: Section-level completion tracking
- **Text Sources**: Gemara, Rashi, Tosfos from Sefaria API

## Key Development Patterns

### File Structure Conventions
- Backend routes in `backend/src/routes/` follow REST patterns
- Frontend components in `frontend/src/components/` are Vue SFC
- Database operations use prepared statements via `sqlite3`
- Authentication middleware validates JWT on protected routes

### Data Flow Architecture
1. **Frontend** → API calls via axios to Express backend
2. **Backend** → SQLite database queries with proper error handling
3. **Sefaria Integration** → External API for authentic Talmudic text
4. **State Management** → Pinia stores sync with backend data

### Text Handling Requirements
- Support Hebrew text with proper RTL layout
- Maintain Vilna Shas page divisions (standard in Jewish learning)
- Allow section boundaries to span across amud pages
- Collapsible Rashi and Tosfos commentary sections

## URLs & Access

- **Frontend Dev**: http://localhost:5173
- **Backend API**: http://localhost:3267 (configured in backend/.env)
- **Health Check**: http://localhost:3267/api/health
- **Default Admin**: username `admin`, password `admin123`

## User Roles & Permissions

- **Anonymous**: Read-only access to browse masechtot and amudim
- **Viewer**: Track personal progress, mark sections complete
- **Editor**: Create/edit section definitions, manage content boundaries
- **Admin**: User management, import content from Sefaria

## Database Management Notes

- Database file: `backend/db/shas_by_six.db` (~920KB, committed to repo)
- Schema: `backend/db/schema.sql` with foreign key constraints
- Seed data includes all 38 standard masechtot
- **Text is NOT stored in database** - served dynamically from JSON files via `textService.js`
- Use `npm run db:init` carefully - it's destructive

### CRITICAL: Text Loading Architecture

**Sefaria JSON Structure**: The JSON files use sequential numbering where each key represents ONE amud side, not a full daf.

- JSON key "2" = physical daf 2a
- JSON key "3" = physical daf 2b
- JSON key "4" = physical daf 3a
- Formula: `sefariaKey = (dafNumber - 2) * 2 + 2 + (amudSide === 'b' ? 1 : 0)`
- The `textService.js` converts physical daf+side to Sefaria key
- Sections (with start_segment/end_segment indices) determine what displays for each section
- **DO NOT** split daf segments in half - each Sefaria key already represents one amud side!

## Sefaria API Integration

- Text sourced from Sefaria.org following their data model
- Endpoints in `backend/src/routes/sefaria.js`
- Maintains standard Vilna Shas page numbering (2a, 2b, 3a, 3b, etc.)
- Supports Gemara, Rashi, and Tosfos commentary layers

## Mobile & Responsive Design

- CSS Grid layouts adapt to mobile screens
- Touch-friendly controls for section navigation
- Collapsible sidebars and commentary sections
- Hebrew text rendering optimized for smaller screens

## Implementation Status

### ✅ Completed & Working
- Full-stack authentication with role management
- Complete database schema with 38 pre-loaded masechtot
- RESTful API with proper error handling and validation
- Modern Vue.js frontend with responsive design
- Sefaria integration for authentic Talmudic text
- Progress tracking with visual completion indicators
- Development and production build processes

### 🔄 Ready for Development
- Section editor (backend complete, frontend needs implementation)
- Admin dashboard (backend complete, frontend placeholder exists)
- Advanced search functionality (infrastructure ready)
- Study scheduling and reminder features