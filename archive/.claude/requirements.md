# Project Requirements

## Key Features
1. **Overview Page**: Select desired masechet with completion indicators
2. **Masechet View**: Grid layout showing all amudim with their six sections
3. **Amud Reader**: Display Gemara text with collapsible/expandable Rashi and Tosfos
4. **Section Editor**: Interface for defining and managing the six sections per amud
5. **Mobile Responsive**: Optimized layouts for both desktop and mobile viewing

## Text Integration Requirements
- Import Gemara, Rashi, and Tosfos text according to Sefaria data model breaks
- Maintain standard Vilna Shas page divisions
- Each amud gets an admin-assigned short name
- Section boundaries are editable and can span across amud boundaries

## UI/UX Requirements
- Progress indicators showing completion percentage for each masechet
- Collapsible commentary sections (Rashi/Tosfos)
- Cross-page section editing capabilities
- Responsive design for both desktop and mobile interfaces
- Hebrew text support with proper right-to-left layout

## Data Management Requirements
- Sections can include text from previous or next amudim
- Support for moving section boundaries across pages
- Admin interface for user management
- Anonymous access for viewing content

## Browser Support
- Tested against Chrome Browser

## Important Implementation Notes
- Technology changed from PHP to Node.js (2025, vanilla JavaScript)
- Project structure should be minimal but effective
- Only create specs when explicitly asked
- Follow existing patterns and conventions in codebase