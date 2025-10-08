# Shas by Six - Implementation Plan

## Project Overview
Learning and review tool for studying the Gemara (Talmud Bavli). Each amud (page) is divided into 6 sections for easier review and study.

## Technology Stack
- **Backend**: Node.js (2025, vanilla JavaScript) with Express.js and SQLite database
- **Frontend**: Vue.js 3 with Composition API, Pinia state management, Vue Router
- **Build Tools**: Vite for frontend development, Nodemon for backend hot reload
- **Authentication**: JWT tokens with server-side session management

## Implementation Plan - 6 Major Sections

### 1. PROJECT SETUP
- 1.1 Create package.json and basic server structure
- 1.2 Set up Vue.js frontend build configuration  
- 1.3 Configure SQLite database connection

### 2. DATABASE DESIGN
- 2.1 Design tables for masechtot, amudim, sections
- 2.2 Design user authentication and roles tables
- 2.3 Create database migration/initialization scripts

### 3. API LAYER
- 3.1 Implement CRUD endpoints for masechtot/amudim/sections
- 3.2 Add authentication and authorization middleware
- 3.3 Integrate Sefaria API for text import

### 4. FRONTEND COMPONENTS
- 4.1 Build Overview page (masechet selection with progress)
- 4.2 Build Masechet view (amudim grid with sections)
- 4.3 Build Amud Reader (text display with collapsible commentary)
- 4.4 Build Section Editor (admin interface for defining sections)

### 5. ADVANCED FEATURES
- 5.1 Implement cross-amud section boundary editing
- 5.2 Add responsive design with Hebrew/RTL text support
- 5.3 Implement progress tracking and completion indicators

### 6. TESTING AND DEPLOYMENT
- 6.1 Test in Chrome browser across desktop and mobile
- 6.2 Validate user roles and permissions

## Core Data Model
- **Masechet**: Individual tractates of the Talmud (e.g., Berachos, Eruvin, Pesachim)
- **Amud**: Individual pages within each masechet (e.g., 2a, 2b, 3a, 3b)
- **Sections**: Each amud is divided into exactly 6 named sections with descriptions
- **Text Sources**: Gemara text, Rashi commentary, and Tosfos commentary from Sefaria API

## User Roles and Permissions
- **Anonymous Users**: Can view masechtot and amudim (read-only access)
- **Editor Users**: Can create, edit, and remove sections within amudim
- **Admin Users**: Can create other editor users and manage all content