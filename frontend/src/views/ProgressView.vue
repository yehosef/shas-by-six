<template>
  <div class="progress-view">
    <h1>My Learning Progress</h1>
    
    <div v-if="loading" class="text-center">Loading...</div>
    
    <div v-else-if="error" class="error">{{ error }}</div>
    
    <div v-else class="progress-grid">
      <div v-for="masechet in progress" :key="masechet.masechet_id" class="progress-card card">
        <h2>{{ masechet.name_english }}</h2>
        <h3 class="hebrew">{{ masechet.name_hebrew }}</h3>
        
        <div class="stats">
          <p>{{ masechet.completed_sections }} / {{ masechet.total_sections }} sections</p>
        </div>
        
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: masechet.percentage + '%' }"
          ></div>
        </div>
        
        <p class="percentage">{{ masechet.percentage }}% Complete</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import axios from 'axios';

export default {
  name: 'ProgressView',
  setup() {
    const progress = ref([]);
    const loading = ref(true);
    const error = ref(null);
    
    const fetchProgress = async () => {
      try {
        loading.value = true;
        const response = await axios.get('/api/progress');
        progress.value = response.data;
      } catch (err) {
        error.value = err.response?.data?.message || 'Failed to load progress';
      } finally {
        loading.value = false;
      }
    };
    
    onMounted(() => {
      fetchProgress();
    });
    
    return {
      progress,
      loading,
      error
    };
  }
};
</script>

<style scoped>
.progress-view h1 {
  text-align: center;
  color: var(--primary-color);
  margin-bottom: 2rem;
}

.progress-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.progress-card h2 {
  color: var(--primary-color);
  margin-bottom: 0.5rem;
}

.progress-card h3 {
  color: var(--secondary-color);
  margin-bottom: 1rem;
}

.stats {
  margin-bottom: 1rem;
  font-size: 0.9rem;
  color: #666;
}

.percentage {
  text-align: center;
  color: var(--success-color);
  font-weight: bold;
  margin-top: 0.5rem;
}

.error {
  text-align: center;
  color: var(--danger-color);
  padding: 2rem;
}
</style>