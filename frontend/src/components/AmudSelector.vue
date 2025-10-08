<template>
  <div class="amud-selector">
    <h3>Select Amud to Edit</h3>
    <div class="selector-form">
      <div class="form-group">
        <label for="masechet-select">Masechet:</label>
        <select 
          id="masechet-select"
          v-model="selectedMasechetId"
          @change="onMasechetChange"
          :disabled="loading"
          class="form-control"
        >
          <option value="">Choose a masechet...</option>
          <option 
            v-for="masechet in masechtot" 
            :key="masechet.id" 
            :value="masechet.id"
          >
            {{ masechet.name_english }} ({{ masechet.name_hebrew }})
          </option>
        </select>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label for="daf-input">Daf:</label>
          <input 
            id="daf-input"
            v-model.number="selectedDaf"
            type="number" 
            min="2"
            :max="maxDaf"
            :disabled="!selectedMasechetId || loading"
            class="form-control"
            placeholder="2"
          >
        </div>
        
        <div class="form-group">
          <label>Side:</label>
          <div class="radio-group">
            <label class="radio-label">
              <input 
                v-model="selectedSide" 
                type="radio" 
                value="a"
                :disabled="!selectedMasechetId || loading"
              >
              a
            </label>
            <label class="radio-label">
              <input 
                v-model="selectedSide" 
                type="radio" 
                value="b"
                :disabled="!selectedMasechetId || loading"
              >
              b
            </label>
          </div>
        </div>
      </div>
      
      <button 
        @click="loadAmud"
        :disabled="!canLoadAmud || loading"
        class="btn btn-primary load-button"
      >
        {{ loading ? 'Loading...' : 'Load Amud' }}
      </button>
    </div>
    
    <div v-if="selectedAmud" class="current-selection">
      <p><strong>Currently editing:</strong> 
        {{ selectedAmud.name_english }} {{ selectedAmud.daf_number }}{{ selectedAmud.amud_side }}
        ({{ selectedAmud.name_hebrew }})
      </p>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

export default {
  name: 'AmudSelector',
  emits: ['amud-loaded', 'loading-change'],
  setup(props, { emit }) {
    const masechtot = ref([]);
    const selectedMasechetId = ref('');
    const selectedDaf = ref(2);
    const selectedSide = ref('a');
    const loading = ref(false);
    const selectedAmud = ref(null);
    
    const maxDaf = computed(() => {
      if (!selectedMasechetId.value) return 200;
      const masechet = masechtot.value.find(m => m.id == selectedMasechetId.value);
      return masechet ? Math.ceil(masechet.total_amudim / 2) : 200;
    });
    
    const canLoadAmud = computed(() => {
      return selectedMasechetId.value && 
             selectedDaf.value >= 2 && 
             selectedDaf.value <= maxDaf.value && 
             selectedSide.value;
    });
    
    const loadMasechtot = async () => {
      try {
        loading.value = true;
        emit('loading-change', true);
        const response = await axios.get('/api/masechtot');
        masechtot.value = response.data;
      } catch (error) {
        console.error('Failed to load masechtot:', error);
        // Could emit an error event here if needed
      } finally {
        loading.value = false;
        emit('loading-change', false);
      }
    };
    
    const onMasechetChange = () => {
      // Reset daf to 2 when masechet changes
      selectedDaf.value = 2;
      selectedAmud.value = null;
    };
    
    const loadAmud = async () => {
      if (!canLoadAmud.value) return;
      
      try {
        loading.value = true;
        emit('loading-change', true);
        
        const response = await axios.get(
          `/api/amudim/${selectedMasechetId.value}/${selectedDaf.value}/${selectedSide.value}`
        );
        
        selectedAmud.value = response.data;
        emit('amud-loaded', response.data);
        
      } catch (error) {
        console.error('Failed to load amud:', error);
        selectedAmud.value = null;
        emit('amud-loaded', null);
        // Could show user-friendly error message
      } finally {
        loading.value = false;
        emit('loading-change', false);
      }
    };
    
    onMounted(() => {
      loadMasechtot();
    });
    
    return {
      masechtot,
      selectedMasechetId,
      selectedDaf,
      selectedSide,
      loading,
      selectedAmud,
      maxDaf,
      canLoadAmud,
      onMasechetChange,
      loadAmud
    };
  }
};
</script>

<style scoped>
.amud-selector {
  background: var(--light-bg);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.amud-selector h3 {
  margin: 0 0 1rem 0;
  color: var(--primary-color);
}

.selector-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: bold;
  color: #333;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-control {
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 1rem;
}

.form-control:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.radio-group {
  display: flex;
  gap: 1rem;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: normal;
}

.radio-label input[type="radio"] {
  margin: 0;
}

.load-button {
  align-self: flex-start;
  min-width: 120px;
}

.current-selection {
  margin-top: 1rem;
  padding: 1rem;
  background: var(--success-light);
  border: 1px solid var(--success-color);
  border-radius: 4px;
}

.current-selection p {
  margin: 0;
  color: var(--success-dark);
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .selector-form {
    gap: 0.75rem;
  }
}
</style>