<template>
  <div class="visual-text-editor">
    <div class="editor-header">
      <div class="editor-title">
        <h3>Visual Section Editor</h3>
        <span v-if="amud" class="amud-info">
          {{ amud.name_english }} {{ amud.daf_number }}{{ amud.amud_side }}
        </span>
      </div>

      <div class="editor-controls">
        <div class="section-selector">
          <label>Editing Section:</label>
          <select
            v-model="activeSectionNumber"
            @change="onSectionChange"
            class="section-select"
          >
            <option value="0">Select section to edit...</option>
            <option
              v-for="n in 6"
              :key="n"
              :value="n"
              :disabled="!canEditSection(n)"
            >
              Section {{ n }} {{ getSectionName(n) ? `- ${getSectionName(n)}` : '(empty)' }}
            </option>
          </select>
        </div>

        <div class="mode-selector">
          <button
            class="mode-btn"
            :class="{ active: selectionMode === 'start' }"
            @click="setSelectionMode('start')"
            :disabled="!activeSectionNumber"
          >
            Set Start
          </button>
          <button
            class="mode-btn"
            :class="{ active: selectionMode === 'end' }"
            @click="setSelectionMode('end')"
            :disabled="!activeSectionNumber"
          >
            Set End
          </button>
        </div>

        <button
          class="save-btn"
          @click="saveCurrentSection"
          :disabled="!canSaveSection"
        >
          Save Section {{ activeSectionNumber }}
        </button>
      </div>
    </div>

    <div v-if="!amud" class="no-amud">
      <p>Please select an amud to begin visual editing.</p>
    </div>

    <div v-else class="editor-content">
      <!-- Section Form for Active Section -->
      <div v-if="activeSectionNumber > 0" class="section-form-panel">
        <h4>Section {{ activeSectionNumber }} Details</h4>
        <div class="form-fields">
          <div class="field-group">
            <label for="section-name">Section Name (Hebrew):</label>
            <input
              id="section-name"
              v-model="editingSection.name"
              type="text"
              class="hebrew-input"
              dir="rtl"
              placeholder="Enter section name..."
            />
          </div>

          <div class="field-group">
            <label for="section-description">Description (Optional):</label>
            <textarea
              id="section-description"
              v-model="editingSection.description"
              rows="2"
              placeholder="Brief description of this section..."
            ></textarea>
          </div>

          <div class="boundary-info">
            <div class="boundary-item">
              <label>Start Text:</label>
              <span class="boundary-text">{{ editingSection.start_text || 'Not set' }}</span>
            </div>
            <div class="boundary-item">
              <label>End Text:</label>
              <span class="boundary-text">{{ editingSection.end_text || 'Not set' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Visual Text Editor -->
      <div class="text-editor-panel">
        <div class="text-header">
          <h4>Gemara Text</h4>
          <div class="selection-help">
            <span v-if="selectionMode === 'start'" class="help-text start">
              📍 Click to set START boundary for Section {{ activeSectionNumber }}
            </span>
            <span v-else-if="selectionMode === 'end'" class="help-text end">
              🎯 Click to set END boundary for Section {{ activeSectionNumber }}
            </span>
            <span v-else class="help-text neutral">
              Select a section and mode to begin editing
            </span>
          </div>
        </div>

        <!-- Interactive Text Display -->
        <div class="text-container">
          <div
            ref="textDisplay"
            class="hebrew text-body interactive-text"
            dir="rtl"
            @mouseup="handleTextSelection"
            @click="handleTextClick"
          >
            <span
              v-for="(word, index) in processedText"
              :key="index"
              :class="getWordClass(word, index)"
              :data-word-index="index"
              @click.stop="handleWordClick(word, index)"
            >
              {{ word.text }}
            </span>

            <!-- Section Boundary Markers -->
            <div
              v-for="boundary in sectionBoundaries"
              :key="`boundary-${boundary.id}`"
              class="section-boundary"
              :class="`boundary-${boundary.type}`"
              :style="getBoundaryStyle(boundary)"
              :title="`Section ${boundary.sectionNumber} ${boundary.type}`"
            >
              <span class="boundary-label">
                {{ boundary.sectionNumber }}{{ boundary.type === 'start' ? '▶' : '◀' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Section Overview Panel -->
        <div class="sections-overview">
          <h4>All Sections ({{ definedSections.length }}/6)</h4>
          <div class="sections-list">
            <div
              v-for="n in 6"
              :key="n"
              class="section-item"
              :class="{
                'defined': getSectionData(n),
                'active': activeSectionNumber === n,
                'editing': activeSectionNumber === n && selectionMode
              }"
              @click="setActiveSection(n)"
            >
              <div class="section-number">{{ n }}</div>
              <div class="section-details">
                <div class="section-name hebrew">{{ getSectionName(n) || 'Empty' }}</div>
                <div class="section-status">
                  <span v-if="getSectionData(n)">
                    {{ getSectionData(n).start_text ? '✓ Start' : '○ Start' }}
                    {{ getSectionData(n).end_text ? '✓ End' : '○ End' }}
                  </span>
                  <span v-else>Not defined</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Status Messages -->
    <div v-if="statusMessage" class="status-message" :class="statusMessage.type">
      {{ statusMessage.text }}
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue';
import axios from 'axios';

export default {
  name: 'VisualTextEditor',
  props: {
    amud: {
      type: Object,
      default: null
    }
  },
  emits: ['sections-changed'],
  setup(props, { emit }) {
    const activeSectionNumber = ref(0);
    const selectionMode = ref(''); // 'start' or 'end'
    const editingSection = ref({
      name: '',
      description: '',
      start_text: '',
      end_text: '',
      start_position: null,
      end_position: null
    });
    const statusMessage = ref(null);
    const textDisplay = ref(null);

    // Process text into words for selection
    const processedText = computed(() => {
      if (!props.amud?.gemara_text) return [];

      const text = props.amud.gemara_text;
      const words = text.split(/(\s+)/).filter(word => word.length > 0);

      return words.map((word, index) => ({
        text: word,
        index,
        isWhitespace: /^\s+$/.test(word)
      }));
    });

    // Get existing sections
    const definedSections = computed(() => {
      return props.amud?.sections || [];
    });

    // Section boundaries for visual display
    const sectionBoundaries = computed(() => {
      const boundaries = [];

      definedSections.value.forEach(section => {
        if (section.start_position !== null) {
          boundaries.push({
            id: `${section.id}-start`,
            sectionNumber: section.section_number,
            type: 'start',
            position: section.start_position,
            text: section.start_text
          });
        }

        if (section.end_position !== null) {
          boundaries.push({
            id: `${section.id}-end`,
            sectionNumber: section.section_number,
            type: 'end',
            position: section.end_position,
            text: section.end_text
          });
        }
      });

      return boundaries;
    });

    const canSaveSection = computed(() => {
      return activeSectionNumber.value > 0 &&
             editingSection.value.name &&
             editingSection.value.name.trim().length > 0;
    });

    const getSectionData = (sectionNumber) => {
      return definedSections.value.find(s => s.section_number === sectionNumber);
    };

    const getSectionName = (sectionNumber) => {
      const section = getSectionData(sectionNumber);
      return section?.name || '';
    };

    const canEditSection = (sectionNumber) => {
      // Can always edit any section
      return true;
    };

    const setActiveSection = (sectionNumber) => {
      if (activeSectionNumber.value !== sectionNumber) {
        saveCurrentSection(); // Auto-save current section
      }

      activeSectionNumber.value = sectionNumber;
      loadSectionData(sectionNumber);
      selectionMode.value = '';
    };

    const loadSectionData = (sectionNumber) => {
      const section = getSectionData(sectionNumber);

      if (section) {
        editingSection.value = {
          name: section.name || '',
          description: section.description || '',
          start_text: section.start_text || '',
          end_text: section.end_text || '',
          start_position: section.start_position,
          end_position: section.end_position
        };
      } else {
        editingSection.value = {
          name: '',
          description: '',
          start_text: '',
          end_text: '',
          start_position: null,
          end_position: null
        };
      }
    };

    const onSectionChange = () => {
      if (activeSectionNumber.value > 0) {
        loadSectionData(activeSectionNumber.value);
        selectionMode.value = '';
      }
    };

    const setSelectionMode = (mode) => {
      if (activeSectionNumber.value > 0) {
        selectionMode.value = selectionMode.value === mode ? '' : mode;
      }
    };

    const handleWordClick = (word, index) => {
      if (!selectionMode.value || activeSectionNumber.value === 0) return;

      const selectedText = word.text.trim();
      if (!selectedText) return;

      if (selectionMode.value === 'start') {
        editingSection.value.start_text = selectedText;
        editingSection.value.start_position = index;
        showStatusMessage(`Start boundary set: "${selectedText}"`, 'success');
      } else if (selectionMode.value === 'end') {
        editingSection.value.end_text = selectedText;
        editingSection.value.end_position = index;
        showStatusMessage(`End boundary set: "${selectedText}"`, 'success');
      }

      // Auto-advance to next mode
      if (selectionMode.value === 'start') {
        selectionMode.value = 'end';
      } else {
        selectionMode.value = '';
      }
    };

    const handleTextSelection = () => {
      // Handle text selection for future enhancement
      const selection = window.getSelection();
      if (selection.toString().trim().length > 0) {
        console.log('Selected text:', selection.toString());
      }
    };

    const handleTextClick = (event) => {
      // Additional click handling if needed
    };

    const getWordClass = (word, index) => {
      const classes = ['text-word'];

      if (word.isWhitespace) {
        classes.push('whitespace');
        return classes;
      }

      // Highlight words based on current selection mode
      if (selectionMode.value && activeSectionNumber.value > 0) {
        classes.push('selectable');

        if (selectionMode.value === 'start') {
          classes.push('selectable-start');
        } else if (selectionMode.value === 'end') {
          classes.push('selectable-end');
        }
      }

      // Highlight existing boundaries
      if (editingSection.value.start_position === index) {
        classes.push('boundary-start');
      }
      if (editingSection.value.end_position === index) {
        classes.push('boundary-end');
      }

      return classes;
    };

    const getBoundaryStyle = (boundary) => {
      // Calculate position based on word index
      // This is a simplified approach - in a full implementation,
      // you'd calculate actual text positions
      const wordIndex = boundary.position || 0;
      const top = `${Math.floor(wordIndex / 10) * 2}em`;

      return {
        top,
        left: `${(wordIndex % 10) * 10}%`
      };
    };

    const saveCurrentSection = async () => {
      if (!canSaveSection.value) return;

      try {
        const sectionData = {
          section_number: activeSectionNumber.value,
          name: editingSection.value.name.trim(),
          description: editingSection.value.description.trim(),
          start_text: editingSection.value.start_text,
          end_text: editingSection.value.end_text,
          start_position: editingSection.value.start_position,
          end_position: editingSection.value.end_position,
          amud_id: props.amud.id
        };

        const existingSection = getSectionData(activeSectionNumber.value);
        let response;

        if (existingSection) {
          // Update existing section
          response = await axios.put(`/api/sections/${existingSection.id}`, sectionData);
        } else {
          // Create new section
          response = await axios.post('/api/sections', sectionData);
        }

        showStatusMessage(`Section ${activeSectionNumber.value} saved successfully!`, 'success');
        emit('sections-changed');

      } catch (error) {
        console.error('Failed to save section:', error);
        showStatusMessage(`Failed to save section: ${error.response?.data?.message || error.message}`, 'error');
      }
    };

    const showStatusMessage = (text, type = 'info') => {
      statusMessage.value = { text, type };
      setTimeout(() => {
        statusMessage.value = null;
      }, 3000);
    };

    // Watch for amud changes
    watch(() => props.amud, () => {
      activeSectionNumber.value = 0;
      selectionMode.value = '';
      editingSection.value = {
        name: '',
        description: '',
        start_text: '',
        end_text: '',
        start_position: null,
        end_position: null
      };
    });

    return {
      activeSectionNumber,
      selectionMode,
      editingSection,
      statusMessage,
      textDisplay,
      processedText,
      definedSections,
      sectionBoundaries,
      canSaveSection,
      getSectionData,
      getSectionName,
      canEditSection,
      setActiveSection,
      onSectionChange,
      setSelectionMode,
      handleWordClick,
      handleTextSelection,
      handleTextClick,
      getWordClass,
      getBoundaryStyle,
      saveCurrentSection
    };
  }
};
</script>

<style scoped>
.visual-text-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.editor-header {
  background: var(--light-bg);
  border-bottom: 2px solid var(--border-color);
  padding: 1.5rem;
}

.editor-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.editor-title h3 {
  color: var(--primary-color);
  margin: 0;
}

.amud-info {
  color: #666;
  font-weight: bold;
}

.editor-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.section-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.section-select {
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  min-width: 200px;
}

.mode-selector {
  display: flex;
  gap: 0.5rem;
}

.mode-btn {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-btn:hover:not(:disabled) {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.mode-btn.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
}

.mode-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.save-btn {
  background: var(--success-color);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.2s ease;
}

.save-btn:hover:not(:disabled) {
  background: #218838;
}

.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.no-amud {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-style: italic;
}

.editor-content {
  flex: 1;
  display: grid;
  grid-template-columns: 300px 1fr 250px;
  gap: 1rem;
  padding: 1rem;
  overflow: hidden;
}

.section-form-panel {
  background: #f8f9fa;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 1rem;
  overflow-y: auto;
}

.section-form-panel h4 {
  color: var(--primary-color);
  margin: 0 0 1rem 0;
}

.form-fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.field-group label {
  font-weight: bold;
  color: #333;
}

.hebrew-input {
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  direction: rtl;
  text-align: right;
  font-family: 'Times New Roman', serif;
}

.field-group textarea {
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  resize: vertical;
  min-height: 60px;
}

.boundary-info {
  border-top: 1px solid var(--border-color);
  padding-top: 1rem;
  margin-top: 1rem;
}

.boundary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.boundary-item label {
  font-size: 0.875rem;
  color: #666;
}

.boundary-text {
  font-family: 'Times New Roman', serif;
  background: #f5f5f5;
  padding: 0.25rem 0.5rem;
  border-radius: 3px;
  font-size: 0.875rem;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.text-editor-panel {
  display: flex;
  flex-direction: column;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow: hidden;
}

.text-header {
  background: var(--light-bg);
  padding: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.text-header h4 {
  color: var(--primary-color);
  margin: 0 0 0.5rem 0;
}

.selection-help {
  font-size: 0.875rem;
}

.help-text {
  padding: 0.25rem 0.5rem;
  border-radius: 3px;
  font-weight: bold;
}

.help-text.start {
  background: #fff3cd;
  color: #856404;
}

.help-text.end {
  background: #d4edda;
  color: #155724;
}

.help-text.neutral {
  color: #666;
}

.text-container {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
  position: relative;
}

.interactive-text {
  font-family: 'Times New Roman', serif;
  font-size: 1.1rem;
  line-height: 1.8;
  direction: rtl;
  text-align: right;
  user-select: none;
  cursor: default;
}

.text-word {
  position: relative;
  transition: all 0.2s ease;
}

.text-word.selectable {
  cursor: pointer;
  padding: 0.1rem 0.2rem;
  border-radius: 3px;
}

.text-word.selectable-start:hover {
  background: rgba(255, 193, 7, 0.3);
  color: #856404;
}

.text-word.selectable-end:hover {
  background: rgba(40, 167, 69, 0.3);
  color: #155724;
}

.text-word.boundary-start {
  background: rgba(255, 193, 7, 0.5);
  color: #856404;
  font-weight: bold;
  border: 2px solid #ffc107;
  border-radius: 3px;
}

.text-word.boundary-end {
  background: rgba(40, 167, 69, 0.5);
  color: #155724;
  font-weight: bold;
  border: 2px solid #28a745;
  border-radius: 3px;
}

.sections-overview {
  background: #f8f9fa;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 1rem;
  overflow-y: auto;
}

.sections-overview h4 {
  color: var(--primary-color);
  margin: 0 0 1rem 0;
  font-size: 1rem;
}

.sections-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.section-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.section-item:hover {
  border-color: var(--primary-color);
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.section-item.defined {
  border-color: #28a745;
  background: #f8fff9;
}

.section-item.active {
  border-color: var(--primary-color);
  background: #e3f2fd;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.section-item.editing {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.section-number {
  background: #007bff;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.875rem;
  flex-shrink: 0;
}

.section-item.defined .section-number {
  background: #28a745;
}

.section-details {
  flex: 1;
  min-width: 0;
}

.section-name {
  font-weight: bold;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
  direction: rtl;
  text-align: right;
}

.section-status {
  font-size: 0.75rem;
  color: #666;
}

.status-message {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  padding: 1rem 1.5rem;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  z-index: 1000;
  font-weight: bold;
}

.status-message.success {
  background: #d4edda;
  border: 1px solid #28a745;
  color: #155724;
}

.status-message.error {
  background: #f8d7da;
  border: 1px solid #dc3545;
  color: #721c24;
}

.status-message.info {
  background: #cce7ff;
  border: 1px solid #007bff;
  color: #004085;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .editor-content {
    grid-template-columns: 250px 1fr 200px;
  }
}

@media (max-width: 768px) {
  .editor-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .section-selector {
    flex-direction: column;
    align-items: stretch;
  }

  .section-select {
    min-width: auto;
  }

  .editor-content {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto 1fr;
  }

  .sections-overview {
    order: 1;
  }

  .section-form-panel {
    order: 2;
  }

  .text-editor-panel {
    order: 3;
  }
}
</style>