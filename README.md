# Shas by Six

A Gemara learning tool that breaks down each amud (page) of the Talmud into six manageable sections for easier review and study.

## Project Structure

```
shas-by-six/
├── backend/          # Node.js API server
├── frontend/         # Vue.js client application
├── package.json      # Root package with convenience scripts
└── CLAUDE.md        # Development guidelines
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm

### Installation

1. Install all dependencies:
```bash
npm run install:all
```

2. Initialize the database:
```bash
npm run db:init
```

3. Seed the database with sample data:
```bash
npm run db:seed
```

4. Import all Talmud text (Gemara, Rashi, Tosfos):
```bash
npm run import:data
```
**Note**: This imports all 38 tractates from included JSON files (~100MB of text data)

### Development

Start both backend and frontend in development mode:
```bash
npm run dev
```

This will start:
- Backend API server on http://localhost:3000
- Frontend development server on http://localhost:5173

### Default Admin Account

After seeding the database locally, you can login with:
- Username: `admin`
- Password: `admin123` (**local development only** — set `ADMIN_PASSWORD` when seeding for any deployed environment; the production admin password is rotated and never committed)

## Architecture

### Backend (Node.js)
- **Framework**: Express.js
- **Database**: SQLite3
- **Authentication**: JWT with sessions
- **External API**: Sefaria.org for Talmud text

### Frontend (Vue.js)
- **Framework**: Vue 3 with Composition API
- **State Management**: Pinia
- **Routing**: Vue Router
- **Build Tool**: Vite
- **Styling**: Custom CSS with CSS variables

### Database Schema

- **Users**: Authentication and role management (viewer/editor/admin)
- **Masechtot**: Talmudic tractates
- **Amudim**: Individual pages within each tractate
- **Sections**: Six divisions per amud with names/descriptions
- **User Progress**: Track completion of sections

### User Roles

- **Viewer**: Can browse content and track personal progress
- **Editor**: Can create and modify section definitions
- **Admin**: Can manage users and import content from Sefaria

## Key Features

1. **Masechet Overview**: Browse all tractates with progress indicators
2. **Amud Reader**: View Gemara text with collapsible Rashi/Tosfos
3. **Section Management**: Define and edit six sections per amud
4. **Progress Tracking**: Mark sections complete and monitor learning
5. **Responsive Design**: Optimized for desktop and mobile

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Content
- `GET /api/masechtot` - List all tractates
- `GET /api/masechtot/:id` - Get specific tractate with amudim
- `GET /api/amudim/:masechetId/:daf/:side` - Get amud details
- `GET /api/sections/amud/:amudId` - Get sections for amud

### Progress
- `GET /api/progress` - Get user's overall progress
- `POST /api/progress/section/:sectionId/toggle` - Toggle section completion

### Sefaria Integration
- `GET /api/sefaria/text/:masechet/:daf/:side` - Fetch text from Sefaria
- `POST /api/sefaria/import/:masechetId` - Import masechet content (admin only)

## Development Notes

### Text Sources
All Gemara, Rashi, and Tosfos text is sourced from the Sefaria.org API, following standard Vilna Shas page divisions.

### Hebrew Text Support
The application includes proper right-to-left text support and uses appropriate Hebrew fonts.

### Mobile Responsive
All interfaces are optimized for mobile devices with collapsible navigation and touch-friendly controls.

## Future Enhancements

- Advanced search functionality
- Study scheduling and reminders
- Social features and study groups
- Offline text caching
- Advanced progress analytics