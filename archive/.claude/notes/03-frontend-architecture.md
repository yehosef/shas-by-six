# Frontend Architecture

## Vue 3 Application Structure

### Technology Choices
- **Vue 3** with Composition API
- **Vue Router** for navigation
- **Pinia** for state management
- **Vite** as build tool
- **Tailwind CSS** for styling
- **Axios** for API calls

## Component Hierarchy

```
App.vue
├── Layout/
│   ├── AppHeader.vue
│   ├── AppNav.vue
│   └── AppFooter.vue
├── Views/
│   ├── MasechetList.vue      (Homepage - all tractates)
│   ├── MasechetView.vue       (Single tractate with amudim grid)
│   ├── AmudReader.vue         (Text display with sections)
│   └── SectionEditor.vue      (Edit mode for sections)
└── Components/
    ├── Masechet/
    │   ├── MasechetCard.vue
    │   └── ProgressBar.vue
    ├── Amud/
    │   ├── AmudGrid.vue
    │   ├── AmudCard.vue
    │   └── SectionIndicator.vue
    ├── Text/
    │   ├── GemaraText.vue
    │   ├── RashiText.vue
    │   ├── TosfosText.vue
    │   └── TextSegment.vue
    ├── Section/
    │   ├── SectionList.vue
    │   ├── SectionCard.vue
    │   ├── SectionForm.vue
    │   └── SectionBoundary.vue
    └── Common/
        ├── LoadingSpinner.vue
        ├── ErrorMessage.vue
        └── ConfirmDialog.vue
```

## Routes

```javascript
const routes = [
  {
    path: '/',
    name: 'home',
    component: MasechetList
  },
  {
    path: '/masechet/:id',
    name: 'masechet',
    component: MasechetView
  },
  {
    path: '/amud/:id',
    name: 'amud-reader',
    component: AmudReader
  },
  {
    path: '/amud/:id/edit',
    name: 'section-editor',
    component: SectionEditor
  },
  {
    // Talmudic reference route
    path: '/:masechet/:daf/:amud',
    name: 'talmud-ref',
    component: AmudReader
  }
]
```

## State Management (Pinia)

### Stores

#### masechetStore
```javascript
{
  state: {
    masechtot: [],
    currentMasechet: null,
    loading: false,
    error: null
  },
  actions: {
    fetchMasechtot(),
    fetchMasechet(id),
    updateProgress()
  }
}
```

#### amudStore
```javascript
{
  state: {
    currentAmud: null,
    gemara: [],
    rashi: [],
    tosfos: [],
    sections: [],
    loading: false
  },
  actions: {
    fetchAmud(id),
    fetchText(id),
    toggleRashi(),
    toggleTosfos()
  }
}
```

#### sectionStore
```javascript
{
  state: {
    editMode: false,
    sections: [],
    selectedSegments: [],
    isDirty: false
  },
  actions: {
    loadSections(amudId),
    saveSections(),
    updateSection(id, data),
    selectSegment(num),
    clearSelection()
  }
}
```

## Component Details

### Key Components

#### MasechetCard.vue
- Display tractate name (Hebrew/English)
- Progress bar showing completion
- Total/completed amudim count
- Click to navigate

#### AmudGrid.vue
- Grid layout (responsive)
- Visual representation of amudim
- Color coding for completion status
- Section preview on hover

#### GemaraText.vue
- Hebrew text display (RTL)
- Segment highlighting for sections
- Click segments in edit mode
- Smooth scrolling to sections

#### SectionForm.vue
- Input fields for title/description
- Segment range selector
- Visual boundary indicators
- Cross-page section support

#### SectionBoundary.vue
- Visual separator between sections
- Draggable in edit mode
- Shows section number and title
- Color-coded sections

## Styling Approach

### Design System
```css
:root {
  /* Colors */
  --primary: #1e40af;      /* Blue */
  --secondary: #7c3aed;    /* Purple */
  --success: #16a34a;      /* Green */
  --warning: #f59e0b;      /* Amber */
  --danger: #dc2626;       /* Red */
  
  /* Text */
  --text-primary: #111827;
  --text-secondary: #6b7280;
  --text-hebrew: #1f2937;
  
  /* Backgrounds */
  --bg-primary: #ffffff;
  --bg-secondary: #f9fafb;
  --bg-hover: #f3f4f6;
  
  /* Borders */
  --border: #e5e7eb;
  --border-focus: #3b82f6;
}
```

### Mobile Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Hebrew Text Styling
```css
.hebrew-text {
  direction: rtl;
  font-family: 'Frank Ruhl Libre', serif;
  font-size: 1.1rem;
  line-height: 1.8;
}
```

## API Integration

### API Service Layer
```javascript
// services/api.js
const API_BASE = '/api/v1'

export const masechetAPI = {
  getAll: () => axios.get(`${API_BASE}/masechtot`),
  getOne: (id) => axios.get(`${API_BASE}/masechtot/${id}`)
}

export const amudAPI = {
  get: (id) => axios.get(`${API_BASE}/amudim/${id}`),
  getText: (id) => axios.get(`${API_BASE}/amudim/${id}/text`),
  updateSections: (id, sections) => 
    axios.post(`${API_BASE}/amudim/${id}/sections`, { sections })
}
```

## Performance Optimizations

1. **Lazy Loading**
   - Load text on demand
   - Virtual scrolling for long lists
   - Route-based code splitting

2. **Caching**
   - Cache masechet list
   - Cache viewed amudim
   - Persistent state in localStorage

3. **Text Loading**
   - Load Gemara first
   - Lazy load Rashi/Tosfos
   - Progressive text rendering

## Mobile Considerations

1. **Touch Interactions**
   - Swipe between amudim
   - Tap to expand sections
   - Pinch to zoom text

2. **Responsive Layouts**
   - Stack layout on mobile
   - Collapsible navigation
   - Full-screen text reader

3. **Performance**
   - Reduced animations
   - Smaller initial payload
   - Offline support (PWA)

## Questions to Resolve

1. Should we use TypeScript?
2. Do we need i18n for Hebrew/English?
3. Should we implement PWA features?
4. Do we need a component library (Vuetify, etc)?
5. Should we add keyboard shortcuts?
6. Do we need print styles for text?