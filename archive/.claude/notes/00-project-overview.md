# Shas by Six - Project Overview

## Vision
Create a web application that helps users study and review the Talmud Bavli (Gemara) by breaking down each amud (page) into six manageable sections for systematic review.

## Core Concept
- Each amud of Gemara is divided into 6 named sections
- Sections have descriptive titles and boundaries
- Users can systematically review the Talmud by studying one section at a time
- Progress tracking shows completion status for each masechet (tractate)

## MVP Scope (Version 1)
- **No authentication** - all users have full access
- **Open editing** - anyone can create and modify section divisions
- **No user accounts** - simplified architecture for initial release
- Focus on core functionality: viewing text and editing sections

## Key Features
1. **Masechet Overview**: Grid view of all tractates with completion indicators
2. **Amud Grid**: Visual representation of all pages in a masechet with their 6 sections
3. **Text Reader**: Display Gemara text with collapsible Rashi and Tosfos commentary
4. **Section Editor**: Tool for defining and adjusting section boundaries
5. **Progress Tracking**: Visual indicators showing which amudim have sections defined
6. **Mobile Support**: Responsive design for all devices

## Technical Stack
- **Backend**: Node.js with Express.js (vanilla JavaScript, 2025 standards)
- **Frontend**: Vue.js 3 with Composition API
- **Database**: SQLite for simplicity and portability
- **Text Source**: Sefaria API for Gemara, Rashi, and Tosfos text
- **Deployment**: Single server deployment (backend + frontend)

## Development Phases
1. **Phase 1**: Core backend setup and database schema
2. **Phase 2**: Sefaria integration and text import
3. **Phase 3**: API endpoints for CRUD operations
4. **Phase 4**: Frontend development and UI components
5. **Phase 5**: Section editing functionality
6. **Phase 6**: Mobile optimization and testing
7. **Phase 7**: Deployment and production setup

## Success Criteria
- Accurate text display matching Vilna Shas page divisions
- Smooth section editing across page boundaries
- Fast page load times even with large text content
- Intuitive UI for both viewing and editing
- Reliable progress tracking
- Mobile-friendly interface

## Future Enhancements (Post-MVP)
- User authentication and accounts
- Personal progress tracking
- Study groups and sharing
- Review scheduling
- Commentary and notes