# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"Shas by Six" is a learning and review tool for studying the Gemara (Talmud Bavli). The application helps users break down each amud (page) of the Gemara into six sections for easier review and study.

## Architecture and Components

### Core Data Model
- **Masechet**: Individual tractates of the Talmud (e.g., Berachos, Eruvin, Pesachim)
- **Amud**: Individual pages within each masechet (e.g., 2a, 2b, 3a, 3b)
- **Sections**: Each amud is divided into exactly 6 named sections with descriptions
- **Text Sources**: Gemara text, Rashi commentary, and Tosfos commentary from Sefaria API

### Technology Stack
- **Backend**: Node.js (2025, vanilla JavaScript) with Express.js and SQLite database
- **Frontend**: Vue.js 3 with Composition API, Pinia state management, Vue Router
- **Build Tools**: Vite for frontend development, Nodemon for backend hot reload
- **Text Source**: Sefaria data model for Vilna Shas page divisions
- **Authentication**: JWT tokens with server-side session management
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

## Development Commands

The application is now fully implemented and functional. Use these commands:

### Setup (First Time Only)
```bash
npm run install:all    # Install all dependencies for backend and frontend
npm run db:init        # Initialize SQLite database with schema
npm run db:seed        # Seed database with 38 masechtot and admin user
```

### Development
```bash
npm run dev            # Start both backend (port 3000) and frontend (port 5173)
npm run dev:backend    # Start backend API server only
npm run dev:frontend   # Start frontend development server only
```

### Production
```bash
npm run build          # Build frontend for production
npm run start          # Start backend in production mode
```

### Database Management
```bash
npm run db:init        # Initialize/reset database schema
npm run db:seed        # Add sample data and admin user (admin/admin123)
```

### Application URLs
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/api/health

## Important Implementation Notes

### Text Integration
- Import Gemara, Rashi, and Tosfos text according to Sefaria data model breaks
- Maintain standard Vilna Shas page divisions
- Each amud gets an admin-assigned short name
- Section boundaries are editable and can span across amud boundaries

### UI/UX Requirements
- Progress indicators showing completion percentage for each masechet
- Collapsible commentary sections (Rashi/Tosfos)
- Cross-page section editing capabilities
- Responsive design for both desktop and mobile interfaces
- Hebrew text support with proper right-to-left layout

### Data Management
- Sections can include text from previous or next amudim
- Support for moving section boundaries across pages
- Admin interface for user management
- Anonymous access for viewing content

## Current Implementation Status

### ✅ Completed Features
- **Authentication System**: JWT-based login/register with role management
- **Database Schema**: Complete 8-table SQLite schema with proper relationships
- **REST API**: Full backend API with authentication, content, and progress endpoints
- **Vue.js Frontend**: Modern reactive UI with responsive design and Hebrew text support
- **Sefaria Integration**: Service for importing authentic Talmudic text
- **Progress Tracking**: Section-level completion tracking with visual indicators
- **User Roles**: Viewer/Editor/Admin permissions system

### 🔄 Ready for Development
- **Section Editor**: Backend complete, frontend placeholder ready
- **Admin Dashboard**: Backend complete, frontend placeholder ready  
- **Text Search**: Infrastructure ready for implementation
- **Advanced Features**: Foundation supports future enhancements

### 📋 Technical Architecture
- **Database**: SQLite with 38 pre-loaded masechtot, foreign key constraints
- **API**: RESTful endpoints with middleware for auth, validation, error handling
- **Frontend**: Vue 3 Composition API, Pinia stores, Vue Router with guards
- **Security**: Pniassword hashing, rate limiting, CORS protection, session management