# Technical Decisions & Architecture Rationale

## Backend Technology Choices

### Node.js + Express.js
**Why chosen**: 
- Specified in CLAUDE.md requirements (vanilla JavaScript, not TypeScript)
- Fast development with extensive middleware ecosystem
- Good performance for I/O intensive operations (database queries)
- Easy integration with external APIs (Sefaria)

### SQLite Database
**Why chosen**:
- Embedded database - no separate server process needed
- File-based storage for easy deployment and backups
- ACID compliance for data integrity
- Full SQL support for complex queries with JOINs
- Perfect for read-heavy workloads (text content)

**Schema Design Decisions**:
- Separate `sessions` table instead of stateless JWT for security
- `user_progress` with granular section-level tracking
- Flexible `sections` table supporting cross-amud boundaries
- Indexes on foreign keys for query performance

### Authentication Strategy
**JWT + Session Hybrid**:
- JWT for stateless claims and role information  
- Server-side sessions for revocation and security
- 7-day expiration with automatic cleanup
- Bcrypt with 10 salt rounds for password hashing

## Frontend Technology Choices

### Vue.js 3 + Composition API
**Why chosen**:
- Modern reactive framework with excellent performance
- Composition API for better code organization and TypeScript future compatibility
- Excellent mobile responsiveness capabilities
- Strong ecosystem (Router, Pinia, Vite)

### Pinia State Management
**Why chosen over Vuex**:
- Official recommendation for Vue 3
- Better TypeScript support (future-ready)
- Simpler API with less boilerplate
- Automatic persistence for authentication state

### Vite Build Tool
**Why chosen**:
- Fast development server with HMR
- Optimized production builds
- Built-in proxy for API calls during development
- Native ES modules support

## API Design Patterns

### RESTful Endpoints
```
GET /api/masechtot - List all tractates
GET /api/masechtot/:id - Get specific tractate
GET /api/amudim/:masechetId/:daf/:side - Get amud content
POST /api/progress/section/:id/toggle - Toggle completion
```

### Middleware Stack Order
1. Helmet (security headers)
2. CORS (cross-origin protection) 
3. Rate limiting (abuse prevention)
4. JSON parsing
5. Authentication (when required)
6. Authorization (role-based)
7. Route handlers
8. Error handling

## Database Query Patterns

### Progress Calculation
```sql
-- Efficient progress calculation in single query
SELECT m.*, 
       COUNT(DISTINCT s.id) as total_sections,
       COUNT(DISTINCT up.section_id) as completed_sections
FROM masechtot m
LEFT JOIN amudim a ON m.id = a.masechet_id
LEFT JOIN sections s ON a.id = s.amud_id
LEFT JOIN user_progress up ON s.id = up.section_id AND up.completed = 1
WHERE up.user_id = ?
GROUP BY m.id
```

### Performance Considerations
- Use `LEFT JOIN` for optional relationships
- Calculate percentages in application layer (not SQL)
- Index foreign keys for join performance
- Use `DISTINCT` to prevent duplicate counting

## Security Implementation

### Input Validation
- Express-validator for request validation
- SQL parameterized queries (no string concatenation)
- Password strength requirements (min 6 characters)
- Email format validation

### Authentication Flow
1. User submits credentials
2. Server validates against hashed password
3. Generate JWT token with user claims
4. Store session in database with expiration
5. Return token to client
6. Client includes token in Authorization header
7. Middleware validates token and checks session existence

### Authorization Levels
- **Viewer**: Read-only access to content
- **Editor**: Can create/modify sections
- **Admin**: Full system access including user management

## Text Processing & Display

### Hebrew Text Handling
- CSS `direction: rtl` for proper Hebrew display
- Font stack: 'David Libre', 'Times New Roman', serif
- Proper line height (1.8) for readability
- White-space preservation for formatted text

### Sefaria API Integration
- Async/await pattern for API calls
- Error handling with fallback to cached content
- Bulk import functionality for admin users
- Text normalization (join arrays, handle nulls)

## Mobile Responsiveness Strategy

### CSS Grid Approach
```css
.grid-3 { 
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
}
```
- Auto-fitting columns based on container width
- Minimum column widths to prevent text cramping
- Single column layout on mobile via media queries

### Touch-Friendly Interface
- Minimum 44px touch targets
- Card-based layouts for easy tapping
- Collapsible sections for content management
- Optimized form inputs for mobile keyboards

## Error Handling Strategy

### Backend Error Types
```javascript
error.type = 'validation' | 'unauthorized' | 'forbidden' | 'notfound'
```
- Consistent error object structure
- HTTP status code mapping
- Development vs production error messages
- Centralized error handler middleware

### Frontend Error Handling
- Try-catch blocks around API calls  
- User-friendly error messages
- Loading states for better UX
- Fallback content for failed requests

## Development Workflow Optimizations

### Concurrent Development
```json
"dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\""
```
- Single command to start both servers
- Backend on port 3000, frontend on port 5173
- Vite proxy configuration for seamless API calls

### Database Management
- Initialization script for fresh setups
- Seeding script with production-like data
- All 38 Talmudic tractates pre-loaded
- Default admin account for immediate access

This technical foundation ensures scalable, maintainable, and secure development as the project grows.