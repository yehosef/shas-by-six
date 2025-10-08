# Section Editor Implementation Plan

## Current State Analysis

### Backend APIs Available ✅
- `GET /api/sections/amud/:amudId` - Get sections for an amud
- `POST /api/sections/` - Create new section (requires: amudId, sectionNumber, name, description)
- `PUT /api/sections/:id` - Update existing section
- `DELETE /api/sections/:id` - Delete section
- `GET /api/masechtot` - List all tractates
- `GET /api/masechtot/:id` - Get tractate with amudim list
- `GET /api/amudim/:masechetId/:daf/:side` - Get amud with text content

### Current Frontend State
- Placeholder EditorView.vue exists
- Authentication system working (editor/admin role required)
- All supporting components exist (nav, routing, etc.)

## Key Requirements Clarified
1. **6 Sections Per Amud**: STRICT REQUIREMENT - Every amud must have exactly 6 sections
2. **No Section Overlap**: Sections cannot overlap in text
3. **Cross-Amud Boundaries**: YES - Sections can include text from previous/next amudim
4. **Edit History**: Not required
5. **Naming Convention**: No specific convention required

## Section Editor UI Requirements

### 1. **Amud Selection Interface**
**Purpose**: Choose which amud to edit sections for

**Components Needed**:
- Masechet dropdown (from /api/masechtot)
- Daf number input (2-200+ range)
- Side selection (a/b radio buttons)
- "Load Amud" button
- Current selection display

**User Flow**:
1. Select masechet from dropdown
2. Enter daf number and side
3. Click "Load Amud" 
4. System fetches amud and existing sections

### 2. **Text Display Panel**
**Purpose**: Show the actual Gemara text being divided into sections

**Components Needed**:
- Gemara text display (Hebrew, RTL)
- Text should be selectable for boundary marking
- Collapsible Rashi/Tosfos (for reference)
- Text line numbering or paragraph indicators

**Features**:
- Read-only text display
- Proper Hebrew formatting
- Visual indicators where sections begin/end
- Scroll synchronization with section editor

### 3. **Section Management Interface**
**Purpose**: Create/edit the 6 sections for the selected amud

**Components Needed**:
- Section cards (1-6) with forms
- Each section card contains:
  - Section number (fixed 1-6)
  - Name input field
  - Description textarea
  - Start text marker (optional)
  - End text marker (optional)
  - Cross-amud checkboxes
  - Save/Cancel buttons
  - Delete button (if exists)

**Validation Rules**:
- Must have exactly 6 sections
- Section names required
- Section numbers 1-6 unique per amud
- Descriptions optional but recommended

### 4. **Section Form Details**
**Each section form needs**:
```
Section [N]: [Name Input - Required]
Description: [Textarea - Optional]
□ Includes text from previous amud
□ Includes text from next amud
Start marker: [Text snippet - Optional]
End marker: [Text snippet - Optional]
[Save] [Cancel] [Delete]
```

### 5. **Bulk Operations**
**Features needed**:
- "Save All Sections" button
- "Reset All Changes" button
- "Delete All Sections" (with confirmation)
- "Copy from Template" (future enhancement)

## Technical Implementation Plan

### A. **State Management**
```javascript
const editorStore = {
  selectedMasechet: null,
  selectedDaf: null,
  selectedSide: null,
  currentAmud: null,
  sections: [], // 6 sections array
  isDirty: false, // unsaved changes
  isLoading: false
}
```

### B. **Component Structure**
```
EditorView.vue (main container)
├── AmudSelector.vue (masechet/daf/side selection)
├── TextDisplay.vue (Gemara text panel)
└── SectionManager.vue (section editing forms)
    └── SectionForm.vue (individual section form)
```

### C. **API Integration**
**Data Loading Flow**:
1. Load masechtot list on component mount
2. When amud selected → fetch amud data + existing sections
3. Merge existing sections with empty template (fill gaps)
4. Enable editing interface

**Save Flow**:
1. Validate all 6 sections have names
2. For each section:
   - If new → POST /api/sections/
   - If modified → PUT /api/sections/:id
   - If deleted → DELETE /api/sections/:id
3. Show success/error feedback
4. Refresh sections list

### D. **User Experience Features**
- **Auto-save**: Save changes every 30 seconds
- **Unsaved changes warning**: Prevent navigation with unsaved work
- **Keyboard shortcuts**: Ctrl+S to save, Tab navigation
- **Form validation**: Real-time validation feedback
- **Success feedback**: Toast messages for save/delete operations

## UI Layout Design

### Desktop Layout (1200px+)
```
[Masechet Dropdown] [Daf Input] [Side Radio] [Load Button]
─────────────────────────────────────────────────────────────
│ Gemara Text Panel          │ Section Editor Panel        │
│ (Hebrew text display)      │ Section 1: [Name]          │
│                           │ [Description textarea]      │
│ גמרא text here...          │ □ Previous □ Next           │
│                           │ [Save] [Cancel] [Delete]    │
│                           │                             │
│                           │ Section 2: [Name]          │
│                           │ [Description textarea]      │
│                           │ □ Previous □ Next           │
│                           │ [Save] [Cancel] [Delete]    │
│                           │ ... (sections 3-6)         │
─────────────────────────────────────────────────────────────
                    [Save All] [Reset All]
```

### Mobile Layout (<768px)
```
[Masechet Dropdown ▼]
[Daf] [Side] [Load]
─────────────────────
Tabs: [Text] [Editor]

Text Tab:
┌─────────────────┐
│ Gemara text     │
│ display here... │
└─────────────────┘

Editor Tab:
┌─────────────────┐
│ Section 1       │
│ [Name input]    │
│ [Description]   │
│ [Save] [Delete] │
├─────────────────┤
│ Section 2       │
│ ... etc         │
└─────────────────┘
```

## Error Handling & Edge Cases

### 1. **Data Validation**
- Empty masechet selection
- Invalid daf numbers (< 2 or > masechet max)
- Duplicate section numbers
- Missing section names
- Network errors during save

### 2. **User Experience**
- Loading states during API calls
- Confirmation dialogs for destructive actions
- Form dirty state tracking
- Navigation guards for unsaved changes

### 3. **Data Consistency**
- Handle concurrent edits (optimistic locking)
- Refresh sections after successful saves
- Handle partial save failures gracefully

## Future Enhancements (Post-MVP)

### 1. **Advanced Text Selection**
- Visual text highlighting for section boundaries
- Click-and-drag section marking
- Text search within amud

### 2. **Batch Operations**
- Copy sections from one amud to another
- Template-based section creation
- Bulk import/export of sections

### 3. **Collaboration Features**
- Track who created/modified each section
- Section edit history
- Comments/notes on sections

### 4. **Text Analysis**
- Suggested section breaks based on content analysis
- Section length recommendations
- Cross-reference detection

## Implementation Priority

### Phase 1 (MVP - 2-3 hours)
1. ✅ Basic amud selection interface
2. ✅ Section form creation (6 sections)
3. ✅ Save/delete section operations
4. ✅ Basic text display panel

### Phase 2 (Polish - 1-2 hours)
1. ✅ Form validation and error handling
2. ✅ Mobile responsive design
3. ✅ Loading states and feedback
4. ✅ Auto-save functionality

### Phase 3 (Enhancement - Future)
1. ⏳ Visual text selection
2. ⏳ Batch operations
3. ⏳ Advanced text features

This plan provides a complete, production-ready Section Editor that editors can use to create and manage the six sections for each amud in the Talmud.