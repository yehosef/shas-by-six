<template>
  <div class="text-display">
    <div class="text-header">
      <h3>Text View</h3>
      <div v-if="amud" class="text-info">
        {{ amud.name_english }} {{ amud.daf_number }}{{ amud.amud_side }}
      </div>
    </div>
    
    <div v-if="!amud" class="no-text">
      <p>Select an amud to view its text.</p>
    </div>
    
    <div v-else class="text-content">
      <!-- Gemara Text -->
      <div class="text-section">
        <h4>Gemara</h4>
        <div class="text-body hebrew" dir="rtl">
          {{ amud.gemara_text || 'Text loading...' }}
        </div>
      </div>
      
      <!-- Rashi Text -->
      <div v-if="amud.rashi_text" class="text-section">
        <button 
          @click="showRashi = !showRashi" 
          class="collapsible-header"
          :class="{ expanded: showRashi }"
        >
          <span>Rashi</span>
          <span class="toggle-icon">{{ showRashi ? '−' : '+' }}</span>
        </button>
        <div v-if="showRashi" class="text-body hebrew" dir="rtl">
          {{ amud.rashi_text }}
        </div>
      </div>
      
      <!-- Tosfos Text -->
      <div v-if="amud.tosfos_text" class="text-section">
        <button 
          @click="showTosfos = !showTosfos" 
          class="collapsible-header"
          :class="{ expanded: showTosfos }"
        >
          <span>Tosfos</span>
          <span class="toggle-icon">{{ showTosfos ? '−' : '+' }}</span>
        </button>
        <div v-if="showTosfos" class="text-body hebrew" dir="rtl">
          {{ amud.tosfos_text }}
        </div>
      </div>
      
      <!-- Section Markers -->
      <div v-if="amud.sections && amud.sections.length > 0" class="section-markers">
        <h4>Defined Sections</h4>
        <div class="marker-list">
          <div 
            v-for="section in amud.sections" 
            :key="section.id"
            class="section-marker"
          >
            <div class="marker-header">
              <strong>{{ section.section_number }}. {{ section.name }}</strong>
            </div>
            <div v-if="section.description" class="marker-description">
              {{ section.description }}
            </div>
            <div class="marker-details">
              <div v-if="section.start_text" class="marker-text">
                <small><strong>Start:</strong> {{ section.start_text }}</small>
              </div>
              <div v-if="section.end_text" class="marker-text">
                <small><strong>End:</strong> {{ section.end_text }}</small>
              </div>
              <div v-if="section.includes_previous_amud || section.includes_next_amud" class="marker-boundaries">
                <small>
                  <span v-if="section.includes_previous_amud">← Previous amud</span>
                  <span v-if="section.includes_previous_amud && section.includes_next_amud"> | </span>
                  <span v-if="section.includes_next_amud">Next amud →</span>
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch } from 'vue';

export default {
  name: 'TextDisplay',
  props: {
    amud: {
      type: Object,
      default: null
    }
  },
  setup(props) {
    const showRashi = ref(false);
    const showTosfos = ref(false);
    
    // Reset collapsible states when amud changes
    watch(() => props.amud, () => {
      showRashi.value = false;
      showTosfos.value = false;
    });
    
    return {
      showRashi,
      showTosfos
    };
  }
};
</script>

<style scoped>
.text-display {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.text-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--light-bg);
  border-radius: 8px 8px 0 0;
}

.text-header h3 {
  color: var(--primary-color);
  margin: 0;
}

.text-info {
  color: #666;
  font-weight: bold;
}

.no-text {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  padding: 3rem;
}

.text-content {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.text-section {
  margin-bottom: 2rem;
}

.text-section h4 {
  color: var(--primary-color);
  margin: 0 0 1rem 0;
  font-size: 1.2rem;
}

.collapsible-header {
  width: 100%;
  padding: 1rem;
  background-color: var(--light-bg);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.1rem;
  font-weight: bold;
  color: var(--primary-color);
  transition: background-color 0.2s ease;
  margin-bottom: 1rem;
}

.collapsible-header:hover {
  background-color: var(--hover-bg);
}

.collapsible-header.expanded {
  background-color: var(--primary-light);
  border-color: var(--primary-color);
}

.toggle-icon {
  font-size: 1.5rem;
  font-weight: bold;
}

.text-body {
  padding: 1rem;
  line-height: 1.8;
  white-space: pre-wrap;
  background: var(--text-bg);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-family: 'Times New Roman', serif;
  font-size: 1.1rem;
  max-height: 400px;
  overflow-y: auto;
}

.hebrew {
  direction: rtl;
  text-align: right;
}

.section-markers {
  border-top: 2px solid var(--border-color);
  padding-top: 2rem;
  margin-top: 2rem;
}

.section-markers h4 {
  color: var(--secondary-color);
  margin-bottom: 1rem;
}

.marker-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.section-marker {
  background: var(--light-bg);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 1rem;
}

.marker-header {
  color: var(--primary-color);
  margin-bottom: 0.5rem;
}

.marker-description {
  color: #666;
  margin-bottom: 0.75rem;
  line-height: 1.5;
}

.marker-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.marker-text {
  color: #888;
}

.marker-boundaries {
  color: var(--info-color);
  font-style: italic;
}

/* Scrollbar styling */
.text-content::-webkit-scrollbar,
.text-body::-webkit-scrollbar {
  width: 8px;
}

.text-content::-webkit-scrollbar-track,
.text-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.text-content::-webkit-scrollbar-thumb,
.text-body::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.text-content::-webkit-scrollbar-thumb:hover,
.text-body::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}

@media (max-width: 768px) {
  .text-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
    padding: 1rem;
  }
  
  .text-content {
    padding: 1rem;
  }
  
  .text-body {
    max-height: 300px;
    font-size: 1rem;
  }
  
  .marker-details {
    font-size: 0.9rem;
  }
}

/* CSS Variables - should be defined in main styles */
:root {
  --text-bg: #fafafa;
  --hover-bg: #e9ecef;
  --primary-light: #e3f2fd;
}
</style>