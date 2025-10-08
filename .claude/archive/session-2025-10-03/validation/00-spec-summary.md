# Shas by Six - Specification Summary

**Date**: October 3, 2025
**Source**: `archive/design-docs/ShasBySix Proposal.pdf` and `ShasBySix UX.pdf`

## Core Requirements

### Section Structure
- Each amud MUST have exactly **6 sections**
- Each section has:
  - Name (Hebrew text, short title)
  - Description (optional longer text)
  - Start boundary (can be in previous amud)
  - End boundary (defined by start of next section or end of amud)

### Section Editor (CRITICAL FEATURE)
Interface for adding, changing, or removing sections:

1. **Enter Edit Mode**: Click "Edit this amud" button
2. **Create First Section**:
   - Click edit icon before first text
   - Enter section name and description
   - Save
3. **Set Section Boundaries**:
   - Click edit icon at desired boundary point
   - Choose "Set beginning of Section 2" (or 3, 4, 5, 6)
   - Section title/description moves automatically
4. **Move Sections**:
   - Can reposition section boundaries
   - Text highlighting shows which section owns each line
5. **Cross-Amud Boundaries**:
   - Sections can include lines from previous/next amudim
   - "+ Show previous line" button to extend section backward
   - Similar for extending forward

### User Roles
- **Anonymous**: View masechtot and amudim (read-only)
- **Viewer**: Track personal progress
- **Editor**: Create/edit section definitions
- **Admin**: User management, import content

### UI Views per Wireframes
1. Main view: Grid of all masechtot with progress indicators
2. Tractate view: Grid of all amudim in masechet (2a, 2b, 3a, etc.)
3. Amud reader: Shows text with 6 sections, collapsible Rashi/Tosfos
4. Section editor: Inline editing interface per wireframes

## Test Focus Areas

### ✅ Must Work
1. Section editor interface (add/edit/delete/move)
2. Exactly 6 sections per amud
3. Section boundaries across amudim
4. Admin can create/manage sections

### 📋 Should Work
1. Progress tracking for logged-in users
2. Masechta/amud navigation
3. Hebrew RTL text display
4. Rashi/Tosfos commentary display

## Expected Workflow (from UX wireframes)
See pages 7-14 of `ShasBySix UX.pdf` for detailed step-by-step editing flow.
