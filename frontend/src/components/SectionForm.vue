<template>
  <div class="section-form">
    <div class="section-header">
      <h4>Section {{ sectionNumber }}</h4>
      <div class="form-actions" v-if="!isNew">
        <button 
          @click="deleteSection" 
          class="btn btn-sm btn-danger"
          :disabled="loading"
        >
          Delete
        </button>
      </div>
    </div>
    
    <form @submit.prevent="saveSection">
      <div class="form-group">
        <label :for="`name-${sectionNumber}`">Section Name *</label>
        <input 
          :id="`name-${sectionNumber}`"
          v-model="formData.name"
          type="text" 
          required
          maxlength="255"
          placeholder="Enter section name..."
          class="form-control"
          :class="{ 'is-invalid': errors.name }"
        >
        <div v-if="errors.name" class="invalid-feedback">
          {{ errors.name }}
        </div>
      </div>
      
      <div class="form-group">
        <label :for="`description-${sectionNumber}`">Description</label>
        <textarea 
          :id="`description-${sectionNumber}`"
          v-model="formData.description"
          rows="3"
          maxlength="1000"
          placeholder="Optional description of this section..."
          class="form-control"
          :class="{ 'is-invalid': errors.description }"
        ></textarea>
        <div v-if="errors.description" class="invalid-feedback">
          {{ errors.description }}
        </div>
      </div>
      
      <div class="form-group">
        <label>Cross-Amud Boundaries</label>
        <div class="checkbox-group">
          <label class="checkbox-label">
            <input 
              v-model="formData.includesPreviousAmud" 
              type="checkbox"
            >
            Includes text from previous amud
          </label>
          <label class="checkbox-label">
            <input 
              v-model="formData.includesNextAmud" 
              type="checkbox"
            >
            Includes text from next amud
          </label>
        </div>
      </div>
      
      <div class="form-group">
        <label :for="`start-text-${sectionNumber}`">Start Text Marker</label>
        <input 
          :id="`start-text-${sectionNumber}`"
          v-model="formData.startText"
          type="text"
          maxlength="100"
          placeholder="Optional: First few words of section..."
          class="form-control"
        >
        <small class="form-text">Optional: Mark where this section begins</small>
      </div>
      
      <div class="form-group">
        <label :for="`end-text-${sectionNumber}`">End Text Marker</label>
        <input 
          :id="`end-text-${sectionNumber}`"
          v-model="formData.endText"
          type="text"
          maxlength="100"
          placeholder="Optional: Last few words of section..."
          class="form-control"
        >
        <small class="form-text">Optional: Mark where this section ends</small>
      </div>
      
      <div class="form-buttons">
        <button 
          type="submit" 
          class="btn btn-primary"
          :disabled="!isValid || loading"
        >
          {{ loading ? 'Saving...' : (isNew ? 'Create Section' : 'Update Section') }}
        </button>
        
        <button 
          type="button"
          @click="resetForm"
          class="btn btn-secondary"
          :disabled="loading"
        >
          Reset
        </button>
      </div>
    </form>
    
    <div v-if="lastSaved" class="save-status">
      <small class="text-success">
        ✓ Last saved: {{ formatDate(lastSaved) }}
      </small>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, nextTick } from 'vue';
import axios from 'axios';

export default {
  name: 'SectionForm',
  props: {
    sectionNumber: {
      type: Number,
      required: true,
      validator: (value) => value >= 1 && value <= 6
    },
    section: {
      type: Object,
      default: null
    },
    amudId: {
      type: Number,
      required: true
    }
  },
  emits: ['section-saved', 'section-deleted', 'section-error', 'dirty-change'],
  setup(props, { emit, expose }) {
    const loading = ref(false);
    const errors = ref({});
    const lastSaved = ref(null);
    
    const formData = ref({
      name: '',
      description: '',
      startText: '',
      endText: '',
      includesPreviousAmud: false,
      includesNextAmud: false
    });
    
    const isNew = computed(() => !props.section || !props.section.id);
    
    const isValid = computed(() => {
      return formData.value.name.trim().length > 0 && 
             formData.value.name.trim().length <= 255;
    });
    
    const isDirty = computed(() => {
      if (isNew.value) {
        return Object.values(formData.value).some(value => {
          if (typeof value === 'boolean') return value;
          return value && value.toString().trim().length > 0;
        });
      }
      
      if (!props.section) return false;
      
      return formData.value.name !== (props.section.name || '') ||
             formData.value.description !== (props.section.description || '') ||
             formData.value.startText !== (props.section.start_text || '') ||
             formData.value.endText !== (props.section.end_text || '') ||
             formData.value.includesPreviousAmud !== !!props.section.includes_previous_amud ||
             formData.value.includesNextAmud !== !!props.section.includes_next_amud;
    });
    
    const loadSectionData = () => {
      if (props.section) {
        formData.value = {
          name: props.section.name || '',
          description: props.section.description || '',
          startText: props.section.start_text || '',
          endText: props.section.end_text || '',
          includesPreviousAmud: !!props.section.includes_previous_amud,
          includesNextAmud: !!props.section.includes_next_amud
        };
      } else {
        resetForm();
      }
    };
    
    const resetForm = () => {
      if (props.section) {
        loadSectionData();
      } else {
        formData.value = {
          name: '',
          description: '',
          startText: '',
          endText: '',
          includesPreviousAmud: false,
          includesNextAmud: false
        };
      }
      errors.value = {};
    };
    
    const validateForm = () => {
      errors.value = {};
      
      if (!formData.value.name.trim()) {
        errors.value.name = 'Section name is required';
      } else if (formData.value.name.trim().length > 255) {
        errors.value.name = 'Section name must be 255 characters or less';
      }
      
      if (formData.value.description && formData.value.description.length > 1000) {
        errors.value.description = 'Description must be 1000 characters or less';
      }
      
      return Object.keys(errors.value).length === 0;
    };
    
    const saveSection = async () => {
      if (!validateForm() || loading.value) return;
      
      try {
        loading.value = true;
        
        const payload = {
          amudId: props.amudId,
          sectionNumber: props.sectionNumber,
          name: formData.value.name.trim(),
          description: formData.value.description.trim() || null,
          startText: formData.value.startText.trim() || null,
          endText: formData.value.endText.trim() || null,
          includesPreviousAmud: formData.value.includesPreviousAmud,
          includesNextAmud: formData.value.includesNextAmud
        };
        
        let response;
        if (isNew.value) {
          response = await axios.post('/api/sections', payload);
        } else {
          response = await axios.put(`/api/sections/${props.section.id}`, payload);
        }
        
        lastSaved.value = new Date();
        emit('section-saved', {
          sectionNumber: props.sectionNumber,
          data: response.data,
          isNew: isNew.value
        });
        
      } catch (error) {
        console.error('Error saving section:', error);
        
        if (error.response?.data?.errors) {
          // Handle validation errors from backend
          error.response.data.errors.forEach(err => {
            if (err.path === 'name') errors.value.name = err.msg;
            if (err.path === 'description') errors.value.description = err.msg;
          });
        }
        
        emit('section-error', {
          sectionNumber: props.sectionNumber,
          error: error.response?.data?.message || 'Failed to save section'
        });
        
      } finally {
        loading.value = false;
      }
    };
    
    const deleteSection = async () => {
      if (isNew.value || loading.value) return;
      
      if (!confirm('Are you sure you want to delete this section?')) return;
      
      try {
        loading.value = true;
        await axios.delete(`/api/sections/${props.section.id}`);
        
        emit('section-deleted', {
          sectionNumber: props.sectionNumber,
          sectionId: props.section.id
        });
        
      } catch (error) {
        console.error('Error deleting section:', error);
        emit('section-error', {
          sectionNumber: props.sectionNumber,
          error: error.response?.data?.message || 'Failed to delete section'
        });
      } finally {
        loading.value = false;
      }
    };
    
    const formatDate = (date) => {
      return date.toLocaleTimeString();
    };
    
    // Watch for prop changes
    watch(() => props.section, loadSectionData, { immediate: true });
    
    // Expose isDirty for parent component
    watch(isDirty, (newValue) => {
      emit('dirty-change', { sectionNumber: props.sectionNumber, isDirty: newValue });
    });

    // Expose methods for parent component (bulk operations)
    expose({ saveSection, isDirty, isValid });

    return {
      formData,
      loading,
      errors,
      lastSaved,
      isNew,
      isValid,
      isDirty,
      resetForm,
      saveSection,
      deleteSection,
      formatDate
    };
  }
};
</script>

<style scoped>
.section-form {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border-color);
}

.section-header h4 {
  color: var(--primary-color);
  margin: 0;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: #333;
}

.form-control {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 1rem;
}

.form-control:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.form-control.is-invalid {
  border-color: var(--danger-color);
}

.invalid-feedback {
  color: var(--danger-color);
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: normal;
}

.checkbox-label input[type="checkbox"] {
  margin: 0;
}

.form-text {
  color: #666;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.form-buttons {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
}

.save-status {
  margin-top: 0.75rem;
  text-align: right;
}

.text-success {
  color: var(--success-color);
}

@media (max-width: 768px) {
  .section-form {
    padding: 1rem;
  }
  
  .form-buttons {
    flex-direction: column;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>