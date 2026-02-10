<template>
  <div class="section-manager">
    <div class="manager-header">
      <h3>Section Editor</h3>
      <div v-if="amud" class="amud-info">
        Editing: {{ amud.name_english }} {{ amud.daf_number }}{{ amud.amud_side }}
      </div>
    </div>
    
    <div v-if="!amud" class="no-amud">
      <p>Please select an amud to begin editing sections.</p>
    </div>
    
    <div v-else class="sections-container">
      <div class="section-stats">
        <div class="stats-item">
          <strong>{{ completedSections }}/6</strong> sections defined
        </div>
        <div class="stats-item">
          <strong>{{ dirtyCount }}</strong> unsaved changes
        </div>
      </div>
      
      <div class="sections-grid">
        <SectionForm
          v-for="sectionNumber in 6"
          :key="`${amud.id}-${sectionNumber}`"
          :ref="el => setSectionFormRef(sectionNumber, el)"
          :section-number="sectionNumber"
          :section="getSectionByNumber(sectionNumber)"
          :amud-id="amud.id"
          @section-saved="onSectionSaved"
          @section-deleted="onSectionDeleted"
          @section-error="onSectionError"
          @dirty-change="onDirtyChange"
        />
      </div>
      
      <div class="bulk-actions">
        <button 
          @click="saveAllSections"
          :disabled="!canSaveAll"
          class="btn btn-primary"
        >
          Save All Sections
        </button>
        
        <button 
          @click="resetAllSections"
          :disabled="dirtyCount === 0"
          class="btn btn-secondary"
        >
          Reset All Changes
        </button>
        
        <button 
          @click="deleteAllSections"
          :disabled="existingSections.length === 0"
          class="btn btn-danger"
        >
          Delete All Sections
        </button>
      </div>
    </div>
    
    <!-- Error/Success Messages -->
    <div v-if="messages.length > 0" class="message-list">
      <div 
        v-for="message in messages" 
        :key="message.id"
        :class="['message', `message-${message.type}`]"
      >
        {{ message.text }}
        <button @click="dismissMessage(message.id)" class="message-close">×</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue';
import axios from 'axios';
import SectionForm from './SectionForm.vue';

export default {
  name: 'SectionManager',
  components: {
    SectionForm
  },
  props: {
    amud: {
      type: Object,
      default: null
    }
  },
  setup(props) {
    const sections = ref([]);
    const dirtySections = ref(new Set());
    const messages = ref([]);
    const messageIdCounter = ref(0);
    const sectionFormRefs = ref({});

    const setSectionFormRef = (sectionNumber, el) => {
      if (el) {
        sectionFormRefs.value[sectionNumber] = el;
      } else {
        delete sectionFormRefs.value[sectionNumber];
      }
    };
    
    const existingSections = computed(() => 
      sections.value.filter(s => s && s.id)
    );
    
    const completedSections = computed(() => 
      sections.value.filter(s => s && s.name && s.name.trim().length > 0).length
    );
    
    const dirtyCount = computed(() => dirtySections.value.size);
    
    const canSaveAll = computed(() => {
      return props.amud && dirtyCount.value > 0;
    });
    
    const getSectionByNumber = (sectionNumber) => {
      return sections.value.find(s => s && s.section_number === sectionNumber) || null;
    };
    
    const loadSections = () => {
      if (!props.amud) {
        sections.value = [];
        return;
      }
      
      // Create array with 6 positions, fill with existing sections
      const newSections = new Array(6).fill(null);
      
      if (props.amud.sections) {
        props.amud.sections.forEach(section => {
          const index = section.section_number - 1;
          if (index >= 0 && index < 6) {
            newSections[index] = section;
          }
        });
      }
      
      sections.value = newSections;
      dirtySections.value.clear();
    };
    
    const addMessage = (text, type = 'info') => {
      const id = ++messageIdCounter.value;
      messages.value.push({ id, text, type });
      
      // Auto-dismiss after 5 seconds
      setTimeout(() => {
        dismissMessage(id);
      }, 5000);
    };
    
    const dismissMessage = (messageId) => {
      const index = messages.value.findIndex(m => m.id === messageId);
      if (index >= 0) {
        messages.value.splice(index, 1);
      }
    };
    
    const onSectionSaved = (event) => {
      const { sectionNumber, data, isNew } = event;
      
      addMessage(
        `Section ${sectionNumber} ${isNew ? 'created' : 'updated'} successfully`,
        'success'
      );
      
      // Remove from dirty sections
      dirtySections.value.delete(sectionNumber);
      
      // Reload sections to get updated data
      // In a real app, we might update the specific section instead
      if (props.amud) {
        // The parent component should handle reloading the amud data
        // For now, we'll emit an event to let the parent know
        // emit('sections-changed');
      }
    };
    
    const onSectionDeleted = (event) => {
      const { sectionNumber } = event;
      
      addMessage(`Section ${sectionNumber} deleted successfully`, 'success');
      
      // Remove from sections array
      const sectionIndex = sectionNumber - 1;
      if (sectionIndex >= 0 && sectionIndex < 6) {
        sections.value[sectionIndex] = null;
      }
      
      // Remove from dirty sections
      dirtySections.value.delete(sectionNumber);
    };
    
    const onSectionError = (event) => {
      const { sectionNumber, error } = event;
      addMessage(`Section ${sectionNumber}: ${error}`, 'error');
    };
    
    const onDirtyChange = (event) => {
      const { sectionNumber, isDirty } = event;
      
      if (isDirty) {
        dirtySections.value.add(sectionNumber);
      } else {
        dirtySections.value.delete(sectionNumber);
      }
    };
    
    const saveAllSections = async () => {
      let saved = 0;
      let failed = 0;

      for (const sectionNumber of dirtySections.value) {
        const formRef = sectionFormRefs.value[sectionNumber];
        if (formRef && formRef.isDirty && formRef.isValid) {
          try {
            await formRef.saveSection();
            saved++;
          } catch (err) {
            failed++;
          }
        }
      }

      if (saved > 0) addMessage(`Saved ${saved} section(s)`, 'success');
      if (failed > 0) addMessage(`Failed to save ${failed} section(s)`, 'error');
    };
    
    const resetAllSections = () => {
      if (confirm('Are you sure you want to reset all unsaved changes?')) {
        // This would trigger reset on all forms
        dirtySections.value.clear();
        loadSections();
        addMessage('All changes reset', 'info');
      }
    };
    
    const deleteAllSections = async () => {
      if (!confirm('Are you sure you want to delete ALL sections for this amud? This cannot be undone.')) {
        return;
      }

      try {
        const ids = existingSections.value.map(s => s.id);
        let deleted = 0;

        for (const id of ids) {
          await axios.delete(`/api/sections/${id}`);
          deleted++;
        }

        // Clear local state
        sections.value = new Array(6).fill(null);
        dirtySections.value.clear();
        addMessage(`Deleted ${deleted} section(s)`, 'success');
      } catch (err) {
        addMessage(`Error deleting sections: ${err.message}`, 'error');
      }
    };
    
    // Watch for amud changes
    watch(() => props.amud, loadSections, { immediate: true });
    
    return {
      sections,
      existingSections,
      completedSections,
      dirtyCount,
      canSaveAll,
      messages,
      sectionFormRefs,
      setSectionFormRef,
      getSectionByNumber,
      onSectionSaved,
      onSectionDeleted,
      onSectionError,
      onDirtyChange,
      saveAllSections,
      resetAllSections,
      deleteAllSections,
      dismissMessage
    };
  }
};
</script>

<style scoped>
.section-manager {
  flex: 1;
}

.manager-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--border-color);
}

.manager-header h3 {
  color: var(--primary-color);
  margin: 0;
}

.amud-info {
  color: #666;
  font-weight: bold;
}

.no-amud {
  text-align: center;
  padding: 3rem;
  color: #666;
}

.section-stats {
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
  padding: 1rem;
  background: var(--light-bg);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.stats-item {
  color: #666;
}

.sections-grid {
  display: grid;
  gap: 1rem;
  margin-bottom: 2rem;
}

.bulk-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  padding: 2rem 0;
  border-top: 1px solid var(--border-color);
}

.message-list {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 1000;
  max-width: 400px;
}

.message {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  margin-bottom: 0.5rem;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.message-success {
  background: var(--success-light);
  border: 1px solid var(--success-color);
  color: var(--success-dark);
}

.message-error {
  background: var(--danger-light);
  border: 1px solid var(--danger-color);
  color: var(--danger-dark);
}

.message-info {
  background: var(--info-light);
  border: 1px solid var(--info-color);
  color: var(--info-dark);
}

.message-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  opacity: 0.7;
  margin-left: 1rem;
}

.message-close:hover {
  opacity: 1;
}

@media (max-width: 768px) {
  .manager-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .section-stats {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .bulk-actions {
    flex-direction: column;
  }
  
  .message-list {
    left: 1rem;
    right: 1rem;
    max-width: none;
  }
}

</style>