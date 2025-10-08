# UI/UX Specifications

## Visual Design System

### Color Palette

#### Primary Colors
```css
--primary-blue: #2563eb;      /* Main actions, links */
--primary-dark: #1e40af;      /* Hover states */
--primary-light: #60a5fa;     /* Backgrounds */

--text-primary: #111827;      /* Main text */
--text-secondary: #6b7280;    /* Secondary text */
--text-hebrew: #1f2937;       /* Hebrew text */
```

#### Semantic Colors
```css
--success: #10b981;           /* Completed sections */
--warning: #f59e0b;           /* Partial completion */
--danger: #ef4444;            /* Errors, delete actions */
--info: #3b82f6;              /* Information */
```

#### Background Colors
```css
--bg-white: #ffffff;          /* Main background */
--bg-gray-50: #f9fafb;        /* Alternate rows */
--bg-gray-100: #f3f4f6;       /* Hover states */
--bg-gray-200: #e5e7eb;       /* Borders */
```

### Typography

#### Font Families
```css
/* Hebrew Text */
--font-hebrew: 'Frank Ruhl Libre', 'David', serif;

/* UI Text */
--font-ui: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Monospace (references) */
--font-mono: 'SF Mono', Monaco, monospace;
```

#### Font Sizes
```css
--text-xs: 0.75rem;    /* 12px - badges */
--text-sm: 0.875rem;   /* 14px - captions */
--text-base: 1rem;     /* 16px - body text */
--text-lg: 1.125rem;   /* 18px - Hebrew body */
--text-xl: 1.25rem;    /* 20px - section titles */
--text-2xl: 1.5rem;    /* 24px - page titles */
--text-3xl: 1.875rem;  /* 30px - main headings */
```

### Spacing System
```css
--space-1: 0.25rem;    /* 4px */
--space-2: 0.5rem;     /* 8px */
--space-3: 0.75rem;    /* 12px */
--space-4: 1rem;       /* 16px */
--space-6: 1.5rem;     /* 24px */
--space-8: 2rem;       /* 32px */
--space-12: 3rem;      /* 48px */
```

## Page Layouts

### 1. Homepage - Masechet Grid

```
┌─────────────────────────────────────┐
│ Header                              │
├─────────────────────────────────────┤
│ Title: "Choose a Masechet"          │
├─────────────────────────────────────┤
│ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│ │Berachos │ │Shabbos  │ │Eruvin   ││
│ │  ברכות   │ │   שבת    │ │ עירובין  ││
│ │ [====] │ │ [==   ] │ │ [     ] ││
│ │  45%   │ │  20%   │ │   0%   ││
│ └─────────┘ └─────────┘ └─────────┘│
│                                     │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│ │Pesachim │ │Yoma     │ │Sukkah   ││
│ │...      │ │...      │ │...      ││
└─────────────────────────────────────┘
```

**Interactions**:
- Click card to navigate to masechet
- Hover shows amud count (e.g., "45 of 128 amudim complete")
- Progress bar animated on load

### 2. Masechet View - Amud Grid

```
┌─────────────────────────────────────┐
│ < Back  Berachos - ברכות            │
├─────────────────────────────────────┤
│ Progress: 45/128 amudim (35%)       │
├─────────────────────────────────────┤
│ ┌───┬───┬───┬───┬───┬───┬───┬───┐  │
│ │2a │2b │3a │3b │4a │4b │5a │5b │  │
│ │■■■│■■■│■■■│■■□│□□□│□□□│□□□│□□□│  │
│ │■■■│■■■│■■■│■■□│□□□│□□□│□□□│□□□│  │
│ └───┴───┴───┴───┴───┴───┴───┴───┘  │
│ ┌───┬───┬───┬───┬───┬───┬───┬───┐  │
│ │6a │6b │7a │7b │8a │8b │9a │9b │  │
│ │...│...│...│...│...│...│...│...│  │
│ └───┴───┴───┴───┴───┴───┴───┴───┘  │
└─────────────────────────────────────┘
```

**Section Indicators**:
- ■ = Section defined
- □ = Section empty
- Colors indicate completion status

**Interactions**:
- Click amud to view text
- Hover shows section titles
- Keyboard navigation (arrow keys)

### 3. Amud Reader View

```
┌─────────────────────────────────────┐
│ < Back  Berachos 2a - Opening       │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ Sections:                       │ │
│ │ [1][2][3][4][5][6]             │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [Edit Sections]  [Text Size: +-]    │
├─────────────────────────────────────┤
│ ╔═══════════════════════════════╗   │
│ ║ Section 1: When to Say Shema  ║   │
│ ╟─────────────────────────────────╢   │
│ ║   מאימתי קורין את שמע בערבית    ║   │
│ ║   משעה שהכהנים נכנסים לאכול      ║   │
│ ║   בתרומתן עד סוף האשמורה         ║   │
│ ║                                ║   │
│ ║ [▼ Rashi] [▼ Tosafot]         ║   │
│ ╚═══════════════════════════════╝   │
│ ╔═══════════════════════════════╗   │
│ ║ Section 2: Time Disputes       ║   │
│ ╟─────────────────────────────────╢   │
│ ║   ...                          ║   │
│ ╚═══════════════════════════════╝   │
└─────────────────────────────────────┘
```

**Features**:
- Section pills for quick navigation
- Collapsible commentary
- Smooth scroll to section
- Edit button (top right)

### 4. Section Editor View

```
┌─────────────────────────────────────┐
│ < Cancel  Editing: Berachos 2a      │
├─────────────────────────────────────┤
│ Instructions: Define 6 sections     │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ Section 1 of 6                  │ │
│ │ Title: [___________________]    │ │
│ │ Description: [_____________]    │ │
│ │                                │ │
│ │ Select text for this section:  │ │
│ │ ┌─────────────────────────────┐│ │
│ │ │[✓] מאימתי קורין את שמע      ││ │
│ │ │[✓] משעה שהכהנים נכנסים      ││ │
│ │ │[✓] בתרומתן עד סוף האשמורה    ││ │
│ │ │[ ] ר' אליעזר אומר            ││ │
│ │ │[ ] ...                      ││ │
│ │ └─────────────────────────────┘│ │
│ └─────────────────────────────────┘ │
│                                     │
│ [Previous] [Next Section] [Save All]│
└─────────────────────────────────────┘
```

**Interactions**:
- Click segments to select/deselect
- Drag to select range
- Auto-scroll when selecting
- Validation on save

## Component Specifications

### Progress Bar Component
```html
<div class="progress-bar">
  <div class="progress-fill" style="width: 45%">
    <span class="progress-text">45%</span>
  </div>
</div>
```

**States**:
- Empty (gray)
- Partial (blue gradient)
- Complete (green)
- Animated fill on load

### Section Pill Component
```html
<button class="section-pill" data-section="1">
  <span class="section-number">1</span>
  <span class="section-title">When to Say Shema</span>
</button>
```

**States**:
- Default (outlined)
- Active (filled)
- Hover (elevated)
- Completed (green check)

### Text Segment Component
```html
<div class="text-segment" data-segment="1">
  <span class="segment-hebrew">מאימתי קורין את שמע</span>
  <div class="segment-commentary hidden">
    <!-- Rashi/Tosafot here -->
  </div>
</div>
```

**Features**:
- Selectable in edit mode
- Highlight on hover
- Show section boundary
- RTL text direction

## Mobile Responsive Behavior

### Breakpoints
- Mobile: 0-639px
- Tablet: 640-1023px
- Desktop: 1024px+

### Mobile Adaptations

#### Masechet Grid
- 2 columns on mobile (vs 3-4 on desktop)
- Larger touch targets (min 44px)
- Simplified progress indicators

#### Amud Grid
- 4 columns on mobile (vs 8 on desktop)
- Vertical scroll
- Sticky header with progress

#### Text Reader
- Single column layout
- Bottom sheet for sections
- Swipe between sections
- Pinch to zoom text

#### Section Editor
- Full screen per section
- Step-by-step wizard
- Bottom navigation buttons
- Touch-friendly selection

## Interaction Patterns

### Navigation
- **Breadcrumbs**: Always show path
- **Back button**: Consistent placement
- **Keyboard shortcuts**: 
  - `j/k` - Next/previous section
  - `n/p` - Next/previous amud
  - `e` - Edit mode
  - `esc` - Cancel/close

### Feedback
- **Loading states**: Skeleton screens
- **Success messages**: Toast notifications
- **Error handling**: Inline validation
- **Progress indicators**: Real-time updates

### Gestures (Mobile)
- **Swipe left/right**: Navigate sections
- **Swipe up/down**: Scroll text
- **Pinch**: Zoom text
- **Long press**: Select text (future)

## Accessibility Features

### Keyboard Navigation
- All interactive elements focusable
- Visible focus indicators
- Logical tab order
- Skip links for navigation

### Screen Readers
- Semantic HTML structure
- ARIA labels for icons
- Live regions for updates
- Hebrew language tags

### Visual Accessibility
- High contrast mode support
- Text resizing up to 200%
- No color-only information
- Clear visual hierarchy

## Animation and Transitions

### Page Transitions
```css
.page-enter {
  opacity: 0;
  transform: translateX(20px);
}
.page-enter-active {
  transition: all 0.3s ease;
}
```

### Micro-interactions
- Button hover: Scale 1.05
- Card hover: Elevate with shadow
- Progress bar: Smooth fill
- Section collapse: Slide animation

### Performance
- Use CSS transitions over JS
- GPU-accelerated transforms
- Reduce motion option
- Lazy load below fold

## Error States

### Empty States
- No sections defined: CTA to add
- No text available: Loading message
- Search no results: Suggestions

### Error Messages
- Network error: Retry button
- Save failed: Show reason
- Invalid input: Inline help
- 404: Navigate home

## Future Enhancements

### Version 2 Features
- Dark mode toggle
- Font size preferences
- Reading position memory
- Bookmark sections
- Share functionality
- Print styles
- Offline support