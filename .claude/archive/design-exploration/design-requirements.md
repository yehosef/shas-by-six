# Design Requirements - Shas by Six

## Overview
This document outlines the discrepancies between the current implementation and the original design specifications found in `/archive/design-docs/ShasBySix UX.pdf`. The fundamental issue is that sections should be **inline overlays on the text itself**, not separate UI panels.

## Core Design Principle
**Sections are visual overlays on the Gemara text, not separate UI elements**

The design shows sections as colored highlights directly on the Hebrew text, with users interacting directly with the text to set boundaries and view sections. This is fundamentally different from the current implementation which uses separate panels and forms.

## 1. Reader View Requirements (AmudView)

### Current Implementation (WRONG)
- Sections displayed in a separate "Sections Overview" panel on the left
- Text displayed independently in a right panel
- No visual connection between sections and the actual text
- Sections are abstract concepts separate from the text

### Required Implementation (from design)
- **No separate sections panel**
- Sections displayed as colored overlays directly on the Gemara text
- Visual highlighting system:
  - Orange background (#FFA500 or similar) for section boundaries
  - Green background for completed sections
  - Semi-transparent overlays to keep text readable
- Section numbers/badges floating at section start points
- Hovering over a section shows its name and details
- Clicking a section highlights it more prominently

### Visual Example from Design
```
[Gemara Text with orange highlight spanning lines 1-5]
① Section Name appears here
[More Gemara text...]
[Another highlighted section spanning lines 6-12]
② Second Section Name
```

### Key Features
1. **Inline Section Markers**: Small numbered badges (①, ②, ③, etc.) at the start of each section
2. **Color-Coded Overlays**:
   - Orange/amber for active sections
   - Green for completed sections
   - Light gray for sections not yet started
3. **Interactive Highlights**: Click to expand section details
4. **Continuous Text Flow**: Sections don't break the text layout

## 2. Editor View Requirements

### Current Implementation (WRONG)
- Form-based editor with input fields
- "Visual Editor" and "Form Editor" toggle
- SectionManager component with forms
- Separate from the text being edited

### Required Implementation (from design)
- **Direct text interaction interface**
- Edit icons (✏️) appear in the margin next to text lines
- Click-and-drag to select section boundaries
- Visual feedback during selection:
  - Highlighting appears as you drag
  - Start/end markers show clearly
  - Preview of what will be included
- Section creation workflow:
  1. Click edit icon or "Add Section" button
  2. Click on text to set start point (visual marker appears)
  3. Click on text to set end point (highlighted region appears)
  4. Enter section name in popup dialog
  5. Save creates the section with stored text positions

### Key Features
1. **Margin Edit Controls**: Small edit buttons in left margin
2. **Text Selection Interface**: Click-drag or click-click to select boundaries
3. **Visual Boundary Markers**: Clear indicators of where sections start/end
4. **Inline Section Names**: Editable directly by clicking on them
5. **Real-time Preview**: See exactly what text will be in the section

## 3. Table View Requirements (MasechetView)

### Current Implementation (WRONG)
- Shows empty cells or generic labels
- No Hebrew section names visible
- Missing the core learning tracking grid

### Required Implementation (from design)
- **6-column table with actual Hebrew section names**
- Each cell contains:
  - Hebrew section name (e.g., "מאימתי קורין")
  - Completion checkbox or indicator
  - Color coding (green = complete, white = pending)
- Table structure per amud:
  ```
  | Amud | Section 1 | Section 2 | Section 3 | Section 4 | Section 5 | Section 6 |
  |------|-----------|-----------|-----------|-----------|-----------|-----------|
  | 2a   | מאימתי   | היכא קאי | והתניא   | אמר רב   | תנו רבנן | איבעיא   |
  | 2b   | [names]   | [names]   | [names]   | [names]   | [names]   | [names]   |
  ```
- Visual progress indicators in each cell
- Click cell to navigate to that section in the text

### Key Features
1. **Hebrew Section Names**: Actual beginning words of each section
2. **Visual Progress**: Color fills or checkmarks
3. **Interactive Cells**: Click to jump to section
4. **Amud Navigation**: Easy movement between pages
5. **Progress Summary**: Shows X/6 sections complete per amud

## 4. Database Requirements

### Current Schema Issues
- Sections store start/end amud IDs but not text positions
- No storage of actual Hebrew text snippets for section names
- Missing text offset/position data

### Required Schema Updates
```sql
-- Add to sections table
ALTER TABLE sections ADD COLUMN start_text_offset INTEGER;
ALTER TABLE sections ADD COLUMN end_text_offset INTEGER;
ALTER TABLE sections ADD COLUMN start_word_index INTEGER;
ALTER TABLE sections ADD COLUMN end_word_index INTEGER;
ALTER TABLE sections ADD COLUMN hebrew_snippet TEXT; -- First few words in Hebrew
ALTER TABLE sections ADD COLUMN highlight_color VARCHAR(7); -- Hex color for display
```

### Text Position Storage
- Store character offsets within the Gemara text
- Store word indices for more reliable positioning
- Cache the first few Hebrew words for display in tables
- Support for cross-amud sections with multiple position ranges

## 5. Technical Implementation Details

### Text Highlighting System
```javascript
// Conceptual implementation
class SectionHighlighter {
  constructor(textElement, sections) {
    this.textElement = textElement;
    this.sections = sections;
  }

  renderHighlights() {
    // Wrap text segments in spans with appropriate classes
    sections.forEach(section => {
      const textRange = this.getTextRange(section.start_offset, section.end_offset);
      this.wrapInHighlight(textRange, section);
    });
  }

  wrapInHighlight(range, section) {
    // Create span with background color
    const span = document.createElement('span');
    span.className = `section-highlight section-${section.section_number}`;
    span.style.backgroundColor = section.completed ? '#90EE90' : '#FFA500';
    // Wrap the text range
  }
}
```

### Section Boundary Selection
```javascript
// Click-to-select implementation
class BoundarySelector {
  constructor(textElement) {
    this.textElement = textElement;
    this.startOffset = null;
    this.endOffset = null;
  }

  handleTextClick(event) {
    const offset = this.getTextOffset(event.target, event.offsetX);

    if (!this.startOffset) {
      this.startOffset = offset;
      this.showStartMarker(offset);
    } else {
      this.endOffset = offset;
      this.highlightRange(this.startOffset, this.endOffset);
      this.showSaveDialog();
    }
  }
}
```

## 6. Component Architecture Changes

### Remove These Components
- `SectionPanel.vue` - No longer needed
- `SectionManager.vue` - Replace with inline editing
- Form-based editors

### New Components Needed
- `TextHighlighter.vue` - Handles inline section display
- `BoundarySelector.vue` - Handles section boundary selection
- `SectionBadge.vue` - Small numbered indicators
- `InlineEditor.vue` - Direct text interaction tools

### Modified Components
- `AmudView.vue` - Remove panels, add highlighting
- `MasechetView.vue` - Show Hebrew names in cells
- `EditorView.vue` - Complete rewrite for direct interaction

## 7. User Interaction Flows

### Reading Flow
1. User loads an amud
2. Sees Gemara text with colored section overlays
3. Clicks section number to see details
4. Marks section complete by clicking checkbox
5. Section turns green immediately

### Editing Flow
1. User enters edit mode
2. Sees edit icons in margins
3. Clicks icon next to desired text
4. Clicks to set start point
5. Clicks to set end point
6. Enters section name
7. Saves and sees immediate highlight

### Learning Flow
1. User views masechet table
2. Sees all sections with Hebrew names
3. Clicks a cell to jump to that section
4. Studies the highlighted text
5. Marks complete when done
6. Returns to table to see progress

## 8. Priority Implementation Order

### Phase 1: Foundation (Critical)
1. Update database schema for text positions
2. Create text highlighting system
3. Implement basic inline section display

### Phase 2: Core Features (High)
1. Remove separate section panels
2. Implement click-to-select boundaries
3. Add Hebrew section names to database

### Phase 3: Full Functionality (Medium)
1. Complete editor rewrite
2. Update table view with Hebrew names
3. Add all visual indicators and badges

### Phase 4: Polish (Low)
1. Animations and transitions
2. Advanced editing features
3. Keyboard shortcuts

## Success Criteria
- [ ] No separate sections panel visible
- [ ] Sections appear as colored overlays on text
- [ ] Can click on text to set section boundaries
- [ ] Table shows actual Hebrew section names
- [ ] Edit icons appear in text margins
- [ ] Visual feedback during editing
- [ ] Sections properly span across amudim when needed