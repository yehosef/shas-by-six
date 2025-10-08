# Quick Reference & Emergency Recovery

## Project Identity
**Name**: Shas by Six  
**Purpose**: Gemara learning tool - divide each amud into 6 sections for easier study  
**Location**: `/Volumes/code/shasbysix/new/`  
**Status**: Foundation complete, ready for feature development

## Critical Setup Commands (In Order)
```bash
cd /Volumes/code/shasbysix/new/
npm run install:all
npm run db:init
npm run db:seed
npm run dev
```

## URLs After Setup
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3000
- **Health Check**: http://localhost:3000/api/health

## Default Credentials
- **Username**: admin
- **Password**: admin123
- **Role**: admin (full access)

## Key File Locations
- **Database**: `backend/db/shas_by_six.db`
- **Environment**: `backend/.env`
- **Main Config**: `package.json` (root)
- **Project Docs**: `CLAUDE.md`, `README.md`

## Database Schema (8 tables)
1. `users` - Authentication and roles
2. `masechtot` - Talmudic tractates (38 pre-loaded)  
3. `amudim` - Individual pages within tractates
4. `sections` - 6 divisions per amud (core feature)
5. `user_progress` - Section completion tracking
6. `sessions` - JWT session management

## API Endpoints Summary
```
POST /api/auth/login         - User authentication
GET  /api/masechtot         - List all tractates
GET  /api/masechtot/:id     - Specific tractate details
GET  /api/amudim/:m/:d/:s   - Amud content (masechet/daf/side)
POST /api/progress/section/:id/toggle - Mark section complete
GET  /api/sefaria/text/:m/:d/:s - Import from Sefaria API
```

## User Roles & Permissions
- **viewer** (default): Browse content, track personal progress
- **editor**: Create/edit sections, all viewer permissions  
- **admin**: User management, content import, all permissions

## Technology Stack
- **Backend**: Node.js + Express.js + SQLite3 + JWT
- **Frontend**: Vue.js 3 + Pinia + Vue Router + Vite
- **External**: Sefaria.org API for Talmudic text
- **Styling**: Custom CSS with Hebrew RTL support

## Project Structure
```
shas-by-six/
├── backend/src/          - API server code
├── frontend/src/         - Vue.js application  
├── backend/db/           - Database schema & seeding
├── package.json          - Root commands
└── .claude/notes/        - This documentation
```

## Common Issues & Solutions

### "Database not found"
```bash
cd backend && npm run db:init
```

### "No masechtot showing"
```bash  
cd backend && npm run db:seed
```

### "Connection refused"
Check both servers running:
```bash
npm run dev
```

### "Authentication failed"
Use default admin credentials or check database seeded

## Development Workflow
1. **Start Session**: `npm run dev` 
2. **Backend Changes**: Server restarts automatically (nodemon)
3. **Frontend Changes**: Hot reload in browser (Vite)
4. **Database Changes**: Restart required after schema changes

## Next Immediate Tasks
1. **Section Editor**: Frontend implementation (backend ready)
2. **Admin Panel**: User management interface (backend ready)  
3. **Text Search**: Add search capabilities
4. **Mobile Polish**: Optimize responsive experience

## Emergency Full Reset
```bash
rm -rf node_modules backend/node_modules frontend/node_modules
rm backend/db/*.db
npm run install:all
npm run db:init  
npm run db:seed
```

## Key Dependencies
- **Backend**: express, sqlite3, bcryptjs, jsonwebtoken, axios
- **Frontend**: vue, vue-router, pinia, axios, vite
- **Dev Tools**: nodemon, concurrently, @vitejs/plugin-vue

## Security Notes
- JWT secret in `.env` file (change for production)
- Passwords hashed with bcryptjs (10 salt rounds)
- Rate limiting: 100 requests per 15 minutes
- CORS enabled for development, configure for production
- Session expiration: 7 days default

## Performance Notes  
- Database indexes on all foreign keys
- Lazy loading for Vue components
- Text stored in database (not live Sefaria calls)
- Progress calculated in SQL queries, not application layer

This reference provides everything needed to restart development from any point or recover from issues.