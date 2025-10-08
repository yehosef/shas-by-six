# Component Changes Required

## 1. AmudView.vue - Complete Restructure

### Current Structure (WRONG)
```vue
<div class="integrated-layout">
  <!-- Left Panel: Section Overview -->
  <div class="sections-panel">
    <h3>Sections Overview</h3>
    <span class="section-count">{{ amud.sections?.length || 0 }}/6</span>
    <!-- Section cards in separate panel -->
  </div>

  <!-- Right Panel: Text Display -->
  <div class="text-panel">
    <TextDisplay :amud="amud" />
  </div>
</div>
```

### Required Structure (CORRECT)
```vue
<div class="amud-reader">
  <!-- Header stays the same -->
  <div class="amud-header">...</div>

  <!-- Main text area with inline sections -->
  <div class="text-with-sections">
    <HighlightedText
      :text="amud.text"
      :sections="amud.sections"
      @section-click="handleSectionClick"
      @section-complete="handleSectionComplete"
    />
  </div>

  <!-- Optional floating section info panel (only when hovering/clicking) -->
  <SectionInfoPopup
    v-if="activeSectionId"
    :section="activeSection"
    :position="popupPosition"
    @close="activeSectionId = null"
  />
</div>
```

### Key Changes
1. **Remove entire sections-panel div** - Lines 14-59 in current implementation
2. **Remove integrated-layout grid** - No more left/right panels
3. **Replace TextDisplay with HighlightedText component**
4. **Add popup-based section information** instead of permanent panel

## 2. TextDisplay.vue - Replace with HighlightedText.vue

### Current TextDisplay Issues
- Shows plain text without section integration
- No highlighting or visual boundaries
- Separate from section management
- Missing direct interaction capabilities

### New HighlightedText.vue Component
```vue
<template>
  <div class="highlighted-text-container">
    <div
      class="gemara-text hebrew"
      v-html="highlightedGemaraText"
      @click="handleTextClick"
    ></div>

    <div
      v-if="rashiText"
      class="rashi-text hebrew collapsible"
      :class="{ collapsed: rashiCollapsed }"
    >
      <button @click="rashiCollapsed = !rashiCollapsed" class="collapse-btn">
        רש״י {{ rashiCollapsed ? '▼' : '▲' }}
      </button>
      <div
        v-show="!rashiCollapsed"
        v-html="highlightedRashiText"
        @click="handleTextClick"
      ></div>
    </div>

    <div
      v-if="tosfosText"
      class="tosfos-text hebrew collapsible"
      :class="{ collapsed: tosfosCollapsed }"
    >
      <button @click="tosfosCollapsed = !tosfosCollapsed" class="collapse-btn">
        תוספות {{ tosfosCollapsed ? '▼' : '▲' }}
      </button>
      <div
        v-show="!tosfosCollapsed"
        v-html="highlightedTosfosText"
        @click="handleTextClick"
      ></div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HighlightedText',
  props: {
    text: Object, // { gemara, rashi, tosfos }
    sections: Array,
    editMode: { type: Boolean, default: false }
  },

  computed: {
    highlightedGemaraText() {
      return this.applyHighlights(this.text.gemara, 'gemara');
    },

    highlightedRashiText() {
      return this.applyHighlights(this.text.rashi, 'rashi');
    },

    highlightedTosfosText() {
      return this.applyHighlights(this.text.tosfos, 'tosfos');
    }
  },

  methods: {
    applyHighlights(text, textType) {
      if (!text || !this.sections) return text;

      let result = text;

      // Sort sections by start position
      const relevantSections = this.sections
        .filter(s => s.text_type === textType || s.text_type === 'all')
        .sort((a, b) => a.start_text_offset - b.start_text_offset);

      // Apply highlights from end to start to maintain positions
      for (let i = relevantSections.length - 1; i >= 0; i--) {
        const section = relevantSections[i];
        result = this.insertHighlight(result, section);
      }

      return result;
    },

    insertHighlight(text, section) {
      const start = section.start_text_offset;
      const end = section.end_text_offset;

      const beforeText = text.substring(0, start);
      const highlightedText = text.substring(start, end);
      const afterText = text.substring(end);

      const sectionClass = `section-highlight section-${section.section_number}`;
      const completedClass = section.completed ? ' completed' : '';
      const highlightColor = section.completed ? '#90EE90' : '#FFA500';

      return `${beforeText}<span class="${sectionClass}${completedClass}"
                style="background-color: ${highlightColor}; opacity: 0.3; position: relative;"
                data-section-id="${section.id}"
                @click="$emit('section-click', section.id)">
                  <span class="section-badge">${section.section_number}</span>
                  ${highlightedText}
                </span>${afterText}`;
    },

    handleTextClick(event) {
      if (this.editMode) {
        this.$emit('text-click', {
          element: event.target,
          offset: this.getTextOffset(event)
        });
      } else {
        // Handle section interaction
        const sectionId = event.target.closest('[data-section-id]')?.dataset.sectionId;
        if (sectionId) {
          this.$emit('section-click', parseInt(sectionId));
        }
      }
    },

    getTextOffset(event) {
      // Calculate character offset within the text
      // Implementation depends on DOM structure
      return { /* offset calculation */ };
    }
  }
};
</script>

<style scoped>
.section-highlight {
  border-radius: 3px;
  position: relative;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.section-highlight:hover {
  opacity: 0.5 !important;
}

.section-badge {
  position: absolute;
  top: -10px;
  left: -5px;
  background: var(--primary-color);
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.section-highlight.completed {
  background-color: #90EE90 !important;
}
</style>
```

## 3. EditorView.vue - Complete Rewrite

### Current Implementation Issues
- Form-based editing with separate panels
- No direct text interaction
- VisualTextEditor doesn't match design
- Toggle between "Visual Editor" and "Form Editor"

### Required Implementation
```vue
<template>
  <div class="editor-view">
    <div class="editor-header">
      <h1>Section Editor</h1>
      <p class="subtitle">Click on text to set section boundaries</p>
    </div>

    <AmudSelector
      @amud-loaded="onAmudLoaded"
      @loading-change="onLoadingChange"
    />

    <div v-if="selectedAmud" class="editor-container">
      <!-- Editing Instructions -->
      <div class="editing-instructions">
        <p>📝 Click the edit icons to add sections, or click on existing sections to modify them</p>
        <p>🎯 Click twice on text to set start and end boundaries</p>
      </div>

      <!-- Text with inline editing -->
      <div class="text-editor-area">
        <HighlightedText
          :text="selectedAmud.text"
          :sections="selectedAmud.sections"
          :edit-mode="true"
          @text-click="handleTextClick"
          @section-click="editSection"
        />

        <!-- Edit icons in margins -->
        <div class="margin-controls">
          <button
            v-for="line in textLines"
            :key="line.index"
            class="edit-icon"
            :style="{ top: line.offsetTop + 'px' }"
            @click="startSectionCreation(line.index)"
          >
            ✏️
          </button>
        </div>
      </div>

      <!-- Section creation dialog -->
      <SectionDialog
        v-if="showSectionDialog"
        :section="editingSection"
        :start-position="selectionStart"
        :end-position="selectionEnd"
        @save="saveSection"
        @cancel="cancelSectionEdit"
      />
    </div>
  </div>
</template>

<script>
export default {
  name: 'EditorView',
  components: {
    AmudSelector,
    HighlightedText,
    SectionDialog
  },

  setup() {
    const selectedAmud = ref(null);
    const showSectionDialog = ref(false);
    const editingSection = ref(null);
    const selectionStart = ref(null);
    const selectionEnd = ref(null);

    const handleTextClick = (clickData) => {
      if (!selectionStart.value) {
        // First click - set start
        selectionStart.value = clickData.offset;
        showSelectionMarker(clickData.offset, 'start');
      } else if (!selectionEnd.value) {
        // Second click - set end and open dialog
        selectionEnd.value = clickData.offset;
        showSectionDialog.value = true;
      }
    };

    const saveSection = async (sectionData) => {
      const section = {
        ...sectionData,
        start_text_offset: selectionStart.value.offset,
        end_text_offset: selectionEnd.value.offset,
        start_amud_id: selectedAmud.value.id,
        end_amud_id: selectedAmud.value.id
      };

      // API call to save section
      await saveSectionToAPI(section);

      // Refresh amud data
      await refreshAmudData();

      // Reset selection
      resetSelection();
    };

    return {
      selectedAmud,
      showSectionDialog,
      editingSection,
      selectionStart,
      selectionEnd,
      handleTextClick,
      saveSection
    };
  }
};
</script>

<style scoped>
.text-editor-area {
  position: relative;
  margin-left: 40px; /* Space for margin controls */
}

.margin-controls {
  position: absolute;
  left: -35px;
  top: 0;
  width: 30px;
}

.edit-icon {
  position: absolute;
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity 0.2s;
}

.edit-icon:hover {
  opacity: 1;
  transform: scale(1.1);
}

.editing-instructions {
  background: #f0f8ff;
  border: 1px solid #4a90e2;
  border-radius: 6px;
  padding: 1rem;
  margin-bottom: 1rem;
}
</style>
```

## 4. MasechetView.vue - Table Updates

### Current Issues
- Empty cells in the masechet grid
- No Hebrew section names displayed
- Missing the core learning tracking functionality

### Required Changes

#### Update Template Section
```vue
<!-- Replace current masechet-grid with this: -->
<div class="masechet-table-container">
  <table class="sections-table">
    <thead>
      <tr>
        <th>Amud</th>
        <th>Section 1</th>
        <th>Section 2</th>
        <th>Section 3</th>
        <th>Section 4</th>
        <th>Section 5</th>
        <th>Section 6</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="amud in masechet.amudim" :key="amud.id">
        <td class="amud-cell">
          {{ amud.daf_number }}{{ amud.amud_side }}
        </td>
        <td
          v-for="sectionNum in 6"
          :key="sectionNum"
          class="section-cell"
          :class="{
            'completed': isSectionCompleted(amud.id, sectionNum),
            'has-content': hasSectionContent(amud.id, sectionNum)
          }"
          @click="navigateToSection(amud.id, sectionNum)"
        >
          <div class="section-content">
            <div class="hebrew-name">
              {{ getSectionHebrewName(amud.id, sectionNum) }}
            </div>
            <div class="completion-indicator">
              {{ isSectionCompleted(amud.id, sectionNum) ? '✓' : '' }}
            </div>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

#### Update Script Section
```javascript
// Add these methods to the component
methods: {
  getSectionHebrewName(amudId, sectionNumber) {
    const section = this.getSectionByAmudAndNumber(amudId, sectionNumber);
    return section?.hebrew_snippet || section?.name || '';
  },

  getSectionByAmudAndNumber(amudId, sectionNumber) {
    // Find section for this amud and section number
    return this.sections?.find(s =>
      s.amud_id === amudId && s.section_number === sectionNumber
    );
  },

  hasSectionContent(amudId, sectionNumber) {
    const section = this.getSectionByAmudAndNumber(amudId, sectionNumber);
    return section && section.name;
  },

  isSectionCompleted(amudId, sectionNumber) {
    if (!this.isAuthenticated) return false;
    const section = this.getSectionByAmudAndNumber(amudId, sectionNumber);
    return section && this.completedSections.includes(section.id);
  },

  navigateToSection(amudId, sectionNumber) {
    this.$router.push(`/amud/${amudId}#section-${sectionNumber}`);
  }
}
```

#### Add CSS for Table
```css
.masechet-table-container {
  overflow-x: auto;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.sections-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.sections-table th {
  background: var(--primary-color);
  color: white;
  padding: 0.75rem;
  text-align: center;
  font-weight: bold;
}

.amud-cell {
  background: #f8f9fa;
  font-weight: bold;
  text-align: center;
  padding: 0.75rem;
  border: 1px solid #dee2e6;
}

.section-cell {
  padding: 0.5rem;
  border: 1px solid #dee2e6;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 120px;
  height: 60px;
  vertical-align: top;
}

.section-cell:hover {
  background-color: #f8f9fa;
  transform: scale(1.02);
}

.section-cell.completed {
  background-color: #d4edda;
  border-color: #28a745;
}

.section-cell.has-content {
  background-color: #fff3cd;
}

.section-cell.completed.has-content {
  background-color: #d1ecf1;
}

.section-content {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
}

.hebrew-name {
  font-family: 'Times New Roman', serif;
  direction: rtl;
  font-size: 0.85rem;
  line-height: 1.2;
  color: #495057;
  overflow: hidden;
  text-overflow: ellipsis;
}

.completion-indicator {
  text-align: center;
  font-size: 1.2rem;
  color: #28a745;
  font-weight: bold;
}
```

## 5. New Components Needed

### SectionDialog.vue
```vue
<template>
  <div class="section-dialog-overlay" @click="$emit('cancel')">
    <div class="section-dialog" @click.stop>
      <h3>{{ isEditing ? 'Edit' : 'Create' }} Section</h3>

      <div class="selected-text-preview">
        <h4>Selected Text:</h4>
        <div class="text-preview hebrew">{{ selectedTextPreview }}</div>
      </div>

      <form @submit.prevent="save">
        <div class="form-group">
          <label for="section-name">Section Name (Hebrew):</label>
          <input
            id="section-name"
            v-model="sectionData.name"
            type="text"
            class="hebrew-input"
            dir="rtl"
            required
          />
        </div>

        <div class="form-group">
          <label for="section-description">Description (optional):</label>
          <textarea
            id="section-description"
            v-model="sectionData.description"
            rows="3"
          ></textarea>
        </div>

        <div class="form-actions">
          <button type="button" @click="$emit('cancel')">Cancel</button>
          <button type="submit" class="primary">{{ isEditing ? 'Update' : 'Create' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
```

### SectionInfoPopup.vue
```vue
<template>
  <div
    class="section-info-popup"
    :style="{ top: position.y + 'px', left: position.x + 'px' }"
  >
    <div class="popup-header">
      <h4 class="hebrew">{{ section.name }}</h4>
      <button class="close-btn" @click="$emit('close')">×</button>
    </div>

    <div class="popup-content">
      <p v-if="section.description">{{ section.description }}</p>
      <div class="section-meta">
        <span>Section {{ section.section_number }}/6</span>
        <span v-if="section.word_count">{{ section.word_count }} words</span>
      </div>
    </div>

    <div class="popup-actions">
      <button
        v-if="canMarkComplete"
        @click="$emit('toggle-complete', section.id)"
        class="complete-btn"
        :class="{ completed: section.completed }"
      >
        {{ section.completed ? '✓ Completed' : 'Mark Complete' }}
      </button>
    </div>
  </div>
</template>
```

## 6. Component Removal List

### Delete These Files
- `frontend/src/components/SectionManager.vue` (form-based editing)
- `frontend/src/components/VisualTextEditor.vue` (doesn't match design)
- Any other form-based section editing components

### Modify These Files
- `frontend/src/views/AmudView.vue` - Complete restructure
- `frontend/src/views/EditorView.vue` - Complete rewrite
- `frontend/src/views/MasechetView.vue` - Add table view
- `frontend/src/components/TextDisplay.vue` - Replace with HighlightedText

## Summary

The key insight is that sections should be **visual overlays on the text itself**, not separate UI elements. Every component change supports this core principle:

1. **AmudView**: Remove panels, add inline highlights
2. **EditorView**: Direct text interaction instead of forms
3. **MasechetView**: Show Hebrew names in table cells
4. **New Components**: Support inline editing and popup information
5. **Removed Components**: All form-based section management