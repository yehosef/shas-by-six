# Shas by Six - Complete Project Documentation

## Project Summary

"Shas by Six" is a learning and review tool for studying the Gemara (Talmud Bavli). The application helps users break down each amud (page) of the Gemara into six sections for easier review and study.

## Project Specifications

### Core Data Model
- **Masechet**: Individual tractates of the Talmud (e.g., Berachos, Eruvin, Pesachim)
- **Amud**: Individual pages within each masechet (e.g., 2a, 2b, 3a, 3b)
- **Sections**: Each amud is divided into exactly 6 named sections with descriptions
- **Text Sources**: Gemara text, Rashi commentary, and Tosfos commentary from Sefaria API

### Technology Stack
- **Backend**: Node.js (2025, vanilla JavaScript) with SQLite database
- **Frontend**: Vue.js 3 with Composition API
- **Text Source**: Sefaria data model for Vilna Shas page divisions
- **Browser Support**: Tested against Chrome Browser

### User Roles and Permissions
- **Anonymous Users**: Can view masechtot and amudim (read-only access)
- **Editor Users**: Can create, edit, and remove sections within amudim
- **Admin Users**: Can create other editor users and manage all content

### Key Features
1. **Overview Page**: Select desired masechet with completion indicators
2. **Masechet View**: Grid layout showing all amudim with their six sections
3. **Amud Reader**: Display Gemara text with collapsible/expandable Rashi and Tosfos
4. **Section Editor**: Interface for defining and managing the six sections per amud
5. **Mobile Responsive**: Optimized layouts for both desktop and mobile viewing

## Architecture Implementation

### Database Schema (SQLite)
```sql
-- Core Tables
users (id, username, email, password_hash, role, timestamps)
masechtot (id, name_english, name_hebrew, seder, total_amudim)
amudim (id, masechet_id, daf_number, amud_side, short_name, texts)
sections (id, amud_id, section_number[1-6], name, description, boundaries)
user_progress (id, user_id, section_id, completed, completed_at)
sessions (id, user_id, token, expires_at)
```

### Backend API Structure
```
/api/auth/*          - Authentication endpoints (login/register/logout)
/api/masechtot/*     - Tractate management
/api/amudim/*        - Page-level content and management  
/api/sections/*      - Section CRUD operations
/api/progress/*      - User progress tracking
/api/sefaria/*       - Text import from Sefaria API
```

### Frontend Vue.js Structure
```
src/
├── components/      - Reusable UI components
├── views/          - Page-level components
├── stores/         - Pinia state management
├── router/         - Vue Router configuration
├── services/       - API communication
└── assets/         - Styles and static assets
```

## Detailed Implementation Plan

### Phase 1: Foundation (✅ COMPLETED)
1. **Project Structure Creation**
   - Backend and frontend directory setup
   - Package.json configuration for both environments
   - Development tooling (nodemon, Vite, etc.)

2. **Database Design & Implementation**
   - SQLite schema with proper relationships
   - Foreign key constraints and indexes
   - Database initialization and seeding scripts

3. **Authentication System**
   - JWT-based authentication with session management
   - Role-based access control (viewer/editor/admin)
   - Password hashing with bcryptjs
   - Middleware for route protection

4. **Core Backend APIs**
   - Express.js server with proper middleware stack
   - CORS, helmet, rate limiting for security
   - Error handling and validation
   - Database connection and query helpers

### Phase 2: Frontend Foundation (✅ COMPLETED)
1. **Vue.js Application Setup**
   - Vue 3 with Composition API
   - Vite build configuration
   - Router with protected routes
   - Pinia store for state management

2. **Authentication Frontend**
   - Login/Register components
   - Auth store with persistent sessions
   - Route guards for protected pages
   - User role-based UI rendering

3. **Core UI Components**
   - Responsive navigation bar
   - Progress indicators and cards
   - Hebrew text support with RTL layout
   - Mobile-responsive grid layouts

### Phase 3: Content Management (✅ COMPLETED)
1. **Sefaria Integration**
   - Service class for API communication
   - Text fetching for Gemara, Rashi, Tosfos
   - Import functionality for bulk content
   - Error handling for external API calls

2. **Masechet and Amud Views**
   - Browse all tractates with progress
   - Individual tractate view with amud grid
   - Amud reader with collapsible commentary
   - Section display and management

3. **Progress Tracking**
   - Mark sections as completed
   - Visual progress indicators
   - Personal progress dashboard
   - Statistics and completion percentages

### Phase 4: Administration (🔄 FOUNDATION READY)
1. **Section Editor (Planned)**
   - Create/edit section boundaries
   - Cross-amud section support
   - Rich text descriptions
   - Preview functionality

2. **Admin Dashboard (Planned)**
   - User management interface
   - Content import controls
   - System monitoring
   - Database maintenance tools

## Current Project Status

### ✅ Completed Components

**Backend (Node.js/Express)**
- Complete SQLite database with 8 tables
- JWT authentication with role-based access
- 6 REST API route modules (auth, masechtot, amudim, sections, progress, sefaria)
- Sefaria API integration service
- Comprehensive error handling and validation
- Database seeding with all 38 Talmudic tractates

**Frontend (Vue.js)**
- 8 complete view components (Home, Login, Register, Masechtot, Masechet, Amud, Progress, placeholders for Editor/Admin)
- Pinia authentication store with persistence
- Vue Router with protected routes
- Responsive CSS framework with Hebrew text support
- Progress tracking interface

**Development Infrastructure**
- Root package.json with convenience scripts
- Vite configuration with proxy to backend
- Environment configuration
- Git ignore setup
- Comprehensive documentation

### 🔄 Ready for Development
- Section editor interface (backend API complete, frontend placeholder ready)
- Admin dashboard (backend API complete, frontend placeholder ready)
- Advanced text search and filtering
- Study scheduling features
- Social learning features

### 📁 Project File Structure
```
shas-by-six/
├── backend/
│   ├── db/
│   │   ├── schema.sql
│   │   ├── init.js
│   │   └── seed.js
│   ├── src/
│   │   ├── config/database.js
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── index.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── views/
│   │   ├── stores/
│   │   ├── router/
│   │   ├── assets/
│   │   ├── App.vue
│   │   └── main.js
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
├── package.json (root)
├── README.md
├── .gitignore
└── CLAUDE.md
```

## Development Commands

### Setup
```bash
npm run install:all    # Install all dependencies
npm run db:init        # Initialize SQLite database
npm run db:seed        # Seed with tractates and admin user
```

### Development
```bash
npm run dev            # Start both backend and frontend
npm run dev:backend    # Backend only (port 3000)
npm run dev:frontend   # Frontend only (port 5173)
```

### Production
```bash
npm run build          # Build frontend for production
npm run start          # Start backend in production mode
```

## Key Implementation Details

### Text Integration
- Sefaria.org API integration for authentic Talmudic text
- Support for Vilna Shas page divisions
- Hebrew text with proper RTL display
- Collapsible commentary sections (Rashi/Tosfos)

### Data Management
- Sections can span across amud boundaries
- Admin-assignable short names for amudim
- Cross-page section editing capabilities
- Granular progress tracking per section

### Security Features
- JWT tokens with server-side session validation
- Password hashing with bcryptjs
- Rate limiting and CORS protection
- Role-based API access control
- SQL injection prevention with parameterized queries

### UI/UX Design
- Mobile-first responsive design
- Hebrew font support with fallbacks
- Progress visualization with animated bars
- Intuitive navigation with breadcrumbs
- Touch-friendly interface elements

## Default Credentials
- **Admin User**: username `admin`, password `admin123`
- **Database**: SQLite file created at `backend/db/shas_by_six.db`
- **JWT Secret**: Configured in `.env` file (change for production)

## Next Development Priorities

1. **Section Editor Enhancement**
   - Visual text selection for boundaries
   - Rich text editing for descriptions
   - Bulk operations for section management

2. **Advanced Progress Features**
   - Study streaks and goals
   - Detailed learning analytics
   - Export progress data

3. **Text Enhancement**
   - Full-text search across content
   - Bookmark and note-taking
   - Text highlighting and annotations

4. **Social Features**
   - Study group creation
   - Progress sharing
   - Community discussions

This foundation provides a solid, scalable base for developing a comprehensive Gemara learning platform.