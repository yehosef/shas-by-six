# UI Improvements - October 6, 2025

## Changes Overview

1. Fixed masechet table header
2. Made amud cells clickable
3. Made section cells conditionally clickable
4. Improved commentary button visibility
5. Removed pagination (show all amudim)

---

## 1. Masechet Table Header Fix

### Problem
Table header showed "מאימתי" (the first word of Berachos), which was confusing and incorrect for other masechtot.

### Solution
Changed header to "דף" (page/folio) which is appropriate for all masechtot.

### File Modified
`frontend/src/views/MasechetView.vue:17`

### Before
```vue
<th class="amud-header-cell">מאימתי</th>
```

### After
```vue
<th class="amud-header-cell">דף</th>
```

---

## 2. Clickable Amud Cells

### Problem
Page numbers (2a, 2b, 3a, etc.) were displayed but not clickable. Users couldn't navigate to amud pages from the grid.

### Solution
Added click handler and hover styles to amud cells.

### Files Modified
`frontend/src/views/MasechetView.vue:29,177-180,309-316`

### Implementation

**Template**:
```vue
<td class="amud-cell clickable" @click="goToAmud(amud)">
  <div class="amud-ref">{{ amud.daf_number }}{{ amud.amud_side }}</div>
  <div v-if="amud.short_name" class="amud-name hebrew">{{ amud.short_name }}</div>
</td>
```

**Script**:
```javascript
const goToAmud = (amud) => {
  const urlName = masechet.value.name_english.replace(/ /g, '_');
  router.push(`/amud/${urlName}/${amud.daf_number}/${amud.amud_side}`);
};
```

**Styles**:
```css
.amud-cell.clickable {
  cursor: pointer;
}

.amud-cell.clickable:hover {
  background-color: var(--secondary-color);
  transform: scale(1.02);
}
```

---

## 3. Conditional Section Cell Clicks

### Problem
All section cells (including empty ones) appeared clickable and had hover effects, even though empty cells had nothing to navigate to.

### Solution
Made sections clickable only when they contain actual section data.

### Files Modified
`frontend/src/views/MasechetView.vue:37-38,334-345`

### Implementation

**Template**:
```vue
<td
  class="section-cell"
  :class="{ 'has-content': section, 'completed': isCompleted(section?.id), 'clickable': section }"
  @click="section ? goToSection(amud, section, index + 1) : null"
>
```

**Styles**:
```css
.section-cell.clickable {
  cursor: pointer;
}

.section-cell.clickable:hover {
  background-color: #e3f2fd;
  transform: scale(1.02);
}

.section-cell:not(.clickable) {
  cursor: default;
}
```

### Behavior
- **Section with content**: Shows hover effect, cursor changes to pointer, clickable
- **Empty section**: No hover effect, default cursor, not clickable

---

## 4. Commentary Button Visibility

### Problem
Rashi/Tosafot commentary buttons were completely hidden (opacity: 0) until you hovered over the Gemara text segment. Users didn't know commentary was available.

### Solution
Changed buttons to 25% opacity by default, full opacity on hover.

### File Modified
`frontend/src/views/AmudView.vue:823,824`

### Before
```css
.commentary-show-btn {
  opacity: 0;
  visibility: hidden;
}

.segment-row:hover .commentary-show-btn {
  opacity: 1;
  visibility: visible;
}
```

### After
```css
.commentary-show-btn {
  opacity: 0.25;
  visibility: visible;
}

.segment-row:hover .commentary-show-btn {
  opacity: 1;
}
```

### Behavior
- **Default**: Buttons visible at 25% opacity (hint that commentary exists)
- **On hover**: Buttons at 100% opacity (fully visible and readable)

---

## 5. Removed Pagination

### Problem
Masechet pages showed only 20 amudim per page with pagination controls. Users had to click through multiple pages to see all content.

### Solution
Show all amudim on a single scrollable page.

### Files Modified
`frontend/src/views/MasechetView.vue:116-131,60-95,163-164`

### Removed
- Pagination state (`currentPage`, `itemsPerPage`, `totalPages`)
- Pagination computed properties
- Pagination UI controls (First, Previous, Next, Last buttons)
- Page count display

### Before
```javascript
const itemsPerPage = 20;
const paginatedAmudim = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return masechet.value.amudim.slice(start, end);
});
```

### After
```javascript
const paginatedAmudim = computed(() => {
  if (!masechet.value?.amudim) return [];
  return masechet.value.amudim;
});
```

### Performance
- ✓ Largest masechta (Bava Basra): 352 amudim loads smoothly
- ✓ No noticeable performance degradation
- ✓ Browser handles large tables efficiently with modern rendering

---

## Visual Summary

### Masechet Grid Table

```
┌────────────────────────────────────────────────────────┐
│ דף │ א │ ב │ ג │ ד │ ה │ ו │                          │
├────┼───┼───┼───┼───┼───┼───┤                          │
│ 2a │ 1 │ 2 │ 3 │ 4 │ 5 │ 6 │  ← All cells show       │
│ 2b │ 1 │ 2 │ 3 │ 4 │ 5 │ 6 │                          │
│ 3a │ 1 │ 2 │ 3 │ 4 │ 5 │ 6 │  ← Amud cells clickable │
│ 3b │ 1 │ 2 │ 3 │ 4 │ 5 │ 6 │                          │
│... │...│...│...│...│...│...│  ← No pagination        │
└────┴───┴───┴───┴───┴───┴───┘
```

### Commentary Buttons (Amud View)

```
Before:
[Invisible button] → Hover → [Visible button]

After:
[Faint button 25%] → Hover → [Full button 100%]
```

## User Experience Impact

- ✓ **Better discoverability**: Users can see what's clickable
- ✓ **Faster navigation**: Click directly on page numbers
- ✓ **Less confusion**: Empty sections don't appear interactive
- ✓ **Better affordance**: Commentary buttons always visible as hints
- ✓ **Easier browsing**: All content visible without pagination clicks
