# Design Decisions and Trade-offs

## Key Decisions Made

### 1. No Authentication (MVP)
**Decision**: Launch without user accounts or authentication
**Rationale**: 
- Faster time to market
- Simpler architecture
- Community-driven content (Wikipedia model)
- Focus on core functionality first

**Trade-offs**:
- ✅ Simpler deployment and maintenance
- ✅ No user data to protect
- ✅ Lower barrier to entry for users
- ❌ No personal progress tracking
- ❌ Risk of vandalism/bad edits
- ❌ No attribution for contributions

**Mitigation**: Add revision history in v2

### 2. SQLite vs PostgreSQL
**Decision**: Use SQLite for database
**Rationale**:
- Single server deployment
- Simpler backup strategy
- No separate database server needed
- Sufficient for expected traffic

**Trade-offs**:
- ✅ Zero configuration
- ✅ Easy backups (single file)
- ✅ Fast for read-heavy workload
- ❌ Limited concurrent writes
- ❌ Harder to scale horizontally
- ❌ No built-in replication

**Mitigation**: Can migrate to PostgreSQL if needed

### 3. Monolithic vs Microservices
**Decision**: Single Node.js application
**Rationale**:
- Simpler deployment
- Easier debugging
- Lower operational complexity
- Appropriate for team size

**Trade-offs**:
- ✅ Single codebase to maintain
- ✅ Simpler local development
- ✅ Lower hosting costs
- ❌ Harder to scale specific components
- ❌ Single point of failure
- ❌ Can't use different languages for different parts

### 4. Vue 3 vs React
**Decision**: Vue 3 with Composition API
**Rationale**:
- Gentler learning curve
- Excellent documentation
- Built-in state management (Pinia)
- Template-based approach good for Hebrew text

**Trade-offs**:
- ✅ Faster development for this use case
- ✅ Better official tooling
- ✅ Smaller bundle size
- ❌ Smaller ecosystem than React
- ❌ Fewer developers familiar with it
- ❌ Less third-party component libraries

### 5. REST API vs GraphQL
**Decision**: RESTful API
**Rationale**:
- Simpler to implement
- Better caching story
- Sufficient for our data needs
- Standard HTTP semantics

**Trade-offs**:
- ✅ Simpler server implementation
- ✅ Better browser caching
- ✅ Easier to debug
- ❌ Potential over-fetching
- ❌ Multiple requests for related data
- ❌ No real-time subscriptions

**Mitigation**: Add GraphQL later if needed

### 6. Text Storage Strategy
**Decision**: Store text segments in separate rows
**Rationale**:
- Precise section boundaries
- Flexibility for future features
- Easier text searching
- Better for incremental updates

**Trade-offs**:
- ✅ Granular control over sections
- ✅ Can highlight specific segments
- ✅ Easier to implement search
- ❌ More database rows
- ❌ More complex queries
- ❌ Potential performance impact

**Mitigation**: Add database indexes, consider caching

### 7. Section Editing Model
**Decision**: Always exactly 6 sections per amud
**Rationale**:
- Consistent user experience
- Matches "Shas by Six" concept
- Simpler data model
- Easier progress tracking

**Trade-offs**:
- ✅ Predictable UI
- ✅ Clear mental model
- ✅ Simpler validation
- ❌ Some sections might be artificial
- ❌ Can't have more granular divisions
- ❌ Might not fit all content equally well

### 8. Mobile-First vs Desktop-First
**Decision**: Responsive design, desktop-first development
**Rationale**:
- Editors likely using desktop
- Text study better on larger screens
- Mobile as secondary use case
- Progressive enhancement approach

**Trade-offs**:
- ✅ Better editing experience
- ✅ More screen space for text
- ✅ Easier to implement complex UI
- ❌ Mobile might feel like afterthought
- ❌ Potential performance issues on mobile
- ❌ Touch interactions added later

**Mitigation**: Test mobile throughout development

## Open Questions

### 1. Text Caching Strategy
**Options**:
- Cache everything in memory
- Cache on demand with LRU
- No caching, always hit database
- Redis for distributed cache

**Recommendation**: Start with no caching, add LRU if needed

### 2. Import Frequency
**Options**:
- One-time import
- Daily sync from Sefaria
- On-demand updates
- Webhook-based updates

**Recommendation**: One-time import for MVP, daily sync later

### 3. Search Implementation
**Options**:
- SQL LIKE queries
- Full-text search in SQLite
- Elasticsearch
- Client-side search

**Recommendation**: SQLite FTS5 for Hebrew text search

### 4. Deployment Platform
**Options**:
- VPS (DigitalOcean, Linode)
- Platform-as-a-Service (Heroku, Railway)
- AWS/GCP/Azure
- Bare metal server

**Recommendation**: Start with DigitalOcean droplet

### 5. Backup Strategy
**Options**:
- Daily SQLite file backup
- Continuous replication
- Point-in-time recovery
- Snapshot backups

**Recommendation**: Daily automated backups to S3

### 6. Hebrew Font Choice
**Options**:
- System fonts
- Google Fonts (Frank Ruhl Libre)
- Custom web font
- Multiple font options

**Recommendation**: Frank Ruhl Libre with system fallback

### 7. Progress Persistence
**Options**:
- LocalStorage
- Cookies
- Server-side (requires auth)
- URL parameters

**Recommendation**: LocalStorage for anonymous progress

### 8. Error Tracking
**Options**:
- Console logging only
- Sentry
- LogRocket
- Custom error tracking

**Recommendation**: Sentry for production errors

## Performance Targets

### Page Load Times
- Homepage: < 1 second
- Masechet view: < 1.5 seconds
- Amud with text: < 2 seconds
- Section editor: < 1.5 seconds

### API Response Times
- List endpoints: < 100ms
- Single resource: < 200ms
- Text retrieval: < 300ms
- Section save: < 500ms

### Bundle Sizes
- Initial JS: < 200KB
- Initial CSS: < 50KB
- Lazy-loaded chunks: < 100KB each
- Total transfer: < 500KB

### Database Performance
- Masechet list: < 50ms
- Amud with text: < 100ms
- Section update: < 100ms
- Full-text search: < 500ms

## Security Considerations

### Without Authentication
- Rate limiting on API
- Input validation on sections
- SQL injection prevention
- XSS protection for Hebrew text
- CORS properly configured

### Data Integrity
- Validate section boundaries
- Prevent overlapping sections
- Ensure exactly 6 sections
- Validate Hebrew text encoding
- Backup before bulk operations

## Accessibility Requirements

### WCAG 2.1 Level AA
- Keyboard navigation
- Screen reader support
- Color contrast for text
- Focus indicators
- Alt text for images
- ARIA labels for interactions

### Hebrew-Specific
- RTL layout support
- Proper font sizing
- Mixed direction text
- Appropriate line height
- Clear section boundaries