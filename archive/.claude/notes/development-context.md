# Development Context & Session History

## Original Requirements from CLAUDE.md
- "Shas by Six" is a learning and review tool for studying the Gemara (Talmud Bavli)
- Each amud (page) divided into exactly 6 sections for easier review
- Node.js backend, Vue.js frontend, SQLite database
- Sefaria API integration for authentic Talmudic text
- User roles: Anonymous (view), Editor (manage sections), Admin (manage users)
- Mobile responsive with Hebrew text support (RTL)

## Key Constraints & Decisions Made
- **No file creation unless absolutely necessary** - prefer editing existing files
- **Never proactively create documentation** unless explicitly requested
- **Chrome browser testing environment** specified
- **Vanilla JavaScript** for backend (not TypeScript)
- **Vue 3 Composition API** for modern frontend patterns
- **JWT with server-side sessions** for security
- **SQLite** chosen for simplicity and embedded deployment

## Critical Implementation Choices
1. **Database Design**: 8-table schema with proper foreign keys and indexes
2. **Authentication**: JWT + session table hybrid for security and scalability  
3. **API Structure**: RESTful with role-based middleware
4. **Text Storage**: Store imported text in database, not live API calls for performance
5. **Section Boundaries**: Can span across amud pages (complex requirement)
6. **Progress Tracking**: Section-level granularity for detailed learning analytics

## Security Considerations Implemented
- Password hashing with bcryptjs (salt rounds: 10)
- Rate limiting (100 requests per 15 minutes)
- CORS protection with specific origins
- Helmet.js for security headers
- SQL injection prevention with parameterized queries
- Session expiration (7 days default)
- Role-based route protection

## Performance Optimizations
- Database indexes on foreign keys and frequently queried columns
- Lazy loading for Vue components (dynamic imports)
- Text caching in database vs live API calls
- Efficient SQL queries with JOINs to minimize database round trips
- Progress calculation at query level vs application level

## Deployment Readiness
- Environment variables for configuration
- Production build scripts configured
- Database initialization automation
- Seed data for immediate functionality
- Git ignore for sensitive files
- Health check endpoint for monitoring