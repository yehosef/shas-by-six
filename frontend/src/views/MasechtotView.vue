<template>
  <div class="masechtot-view">
    <div class="main-header">
      <h1>Shas by Six</h1>
      <div v-if="isAuthenticated" class="user-info">
        Welcome, {{ authStore.user?.username }}
      </div>
    </div>

    <div v-if="loading" class="text-center">Loading...</div>

    <div v-else-if="error" class="error">
      {{ error }}
    </div>

    <div v-else class="sedarim-container">
      <div v-for="seder in orderedSedarim" :key="seder.name" class="seder-section">
        <h2 class="seder-header">{{ seder.name_english }}</h2>
        <h3 class="seder-header-hebrew hebrew">{{ seder.name_hebrew }}</h3>

        <div class="masechet-grid">
          <div
            v-for="masechet in seder.masechtot"
            :key="masechet.id"
            class="masechet-card"
            :class="{
              'has-progress': masechet.progress_percentage > 0,
              'missing-sections': masechet.missing_sections
            }"
            @click="goToMasechet(masechet.name_english)"
          >
            <h4 class="masechet-name-english">{{ masechet.name_english }}</h4>
            <h5 class="masechet-name-hebrew hebrew">{{ masechet.name_hebrew }}</h5>

            <div class="masechet-info">
              <span class="amudim-count">{{ masechet.total_amudim }} amudim</span>
              <span v-if="masechet.missing_sections" class="missing-indicator" title="Missing section definitions">⚠️</span>
            </div>

            <div v-if="isAuthenticated && masechet.progress_percentage !== undefined" class="progress-section">
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{ width: masechet.progress_percentage + '%' }"
                ></div>
              </div>
              <p class="progress-text">{{ Math.round(masechet.progress_percentage) }}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import axios from 'axios';

export default {
  name: 'MasechtotView',
  setup() {
    const router = useRouter();
    const authStore = useAuthStore();
    const masechtot = ref([]);
    const loading = ref(true);
    const error = ref(null);

    const isAuthenticated = computed(() => authStore.isAuthenticated);

    // Define the order and Hebrew names for Sedarim
    const sederOrder = [
      { name: 'Zeraim', name_english: 'SEDER ZERAIM', name_hebrew: 'סדר זרעים' },
      { name: 'Moed', name_english: 'SEDER MOED', name_hebrew: 'סדר מועד' },
      { name: 'Nashim', name_english: 'SEDER NASHIM', name_hebrew: 'סדר נשים' },
      { name: 'Nezikin', name_english: 'SEDER NEZIKIN', name_hebrew: 'סדר נזיקין' },
      { name: 'Kodashim', name_english: 'SEDER KODASHIM', name_hebrew: 'סדר קדשים' },
      { name: 'Taharot', name_english: 'SEDER TAHAROT', name_hebrew: 'סדר טהרות' }
    ];

    const orderedSedarim = computed(() => {
      const sederMap = new Map();

      // Group masechtot by seder
      masechtot.value.forEach(masechet => {
        const sederName = masechet.seder;
        if (!sederMap.has(sederName)) {
          sederMap.set(sederName, []);
        }
        sederMap.get(sederName).push(masechet);
      });

      // Return sedarim in the correct order
      return sederOrder
        .filter(seder => sederMap.has(seder.name))
        .map(seder => ({
          ...seder,
          masechtot: sederMap.get(seder.name).sort((a, b) => a.id - b.id)
        }));
    });

    const fetchMasechtot = async () => {
      try {
        loading.value = true;
        const response = await axios.get('/api/masechtot');

        // Process masechtot to add missing sections indicator
        masechtot.value = response.data.map(masechet => ({
          ...masechet,
          missing_sections: (masechet.sections_count || 0) < 6,
          progress_percentage: masechet.progress_percentage || 0
        }));
      } catch (err) {
        error.value = err.response?.data?.message || 'Failed to load masechtot';
      } finally {
        loading.value = false;
      }
    };

    const goToMasechet = (name) => {
      const urlName = name.replace(/ /g, '_');
      router.push(`/masechet/${urlName}`);
    };

    onMounted(() => {
      fetchMasechtot();
    });

    return {
      authStore,
      masechtot,
      loading,
      error,
      isAuthenticated,
      orderedSedarim,
      goToMasechet
    };
  }
};
</script>

<style scoped>
.masechtot-view {
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
}

.main-header {
  text-align: center;
  margin-bottom: 3rem;
  padding-bottom: 1rem;
  border-bottom: 3px solid var(--border-color);
}

.main-header h1 {
  font-size: 3rem;
  color: var(--primary-color);
  margin-bottom: 0.5rem;
  font-weight: bold;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
}

.user-info {
  font-size: 1.1rem;
  color: var(--secondary-color);
  font-weight: 500;
}

.sedarim-container {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

.seder-section {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  padding: 2rem;
  border: 2px solid var(--border-color);
}

.seder-header {
  font-size: 1.8rem;
  color: var(--primary-color);
  text-align: center;
  margin-bottom: 0.5rem;
  font-weight: bold;
  letter-spacing: 1px;
}

.seder-header-hebrew {
  font-size: 1.5rem;
  color: var(--secondary-color);
  text-align: center;
  margin-bottom: 2rem;
  font-weight: 600;
}

.masechet-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  justify-items: center;
}

.masechet-card {
  background: white;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  width: 100%;
  max-width: 300px;
  position: relative;
  overflow: hidden;
}

.masechet-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.15);
  border-color: var(--primary-color);
}

.masechet-card.has-progress {
  border-left: 4px solid var(--success-color);
}

.masechet-card.missing-sections {
  border-left: 4px solid #ff9800;
  background-color: #fff8e1;
}

.masechet-name-english {
  font-size: 1.3rem;
  color: var(--primary-color);
  margin-bottom: 0.75rem;
  font-weight: bold;
}

.masechet-name-hebrew {
  font-size: 1.1rem;
  color: var(--secondary-color);
  margin-bottom: 1rem;
  font-weight: 600;
}

.masechet-info {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  font-size: 0.95rem;
  color: #666;
}

.amudim-count {
  font-weight: 500;
}

.missing-indicator {
  font-size: 1.2rem;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.progress-section {
  margin-top: 1rem;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background-color: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--success-color), #81c784);
  transition: width 0.3s ease;
  border-radius: 4px;
}

.progress-text {
  font-size: 0.9rem;
  font-weight: bold;
  color: var(--success-color);
}

.hebrew {
  font-family: 'Times New Roman', serif;
  direction: rtl;
}

.error {
  text-align: center;
  color: var(--danger-color);
  padding: 2rem;
  background-color: #fff5f5;
  border: 1px solid #fed7d7;
  border-radius: 8px;
  margin: 1rem;
}

.text-center {
  text-align: center;
  padding: 3rem;
  font-size: 1.2rem;
  color: var(--secondary-color);
}

/* Mobile responsive */
@media (max-width: 768px) {
  .masechtot-view {
    padding: 0.5rem;
  }

  .main-header h1 {
    font-size: 2.2rem;
  }

  .seder-section {
    padding: 1rem;
    margin: 0 -0.5rem;
    border-radius: 0;
  }

  .masechet-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .masechet-card {
    max-width: none;
    padding: 1rem;
  }

  .seder-header {
    font-size: 1.5rem;
  }

  .seder-header-hebrew {
    font-size: 1.3rem;
  }
}

@media (max-width: 480px) {
  .main-header h1 {
    font-size: 1.8rem;
  }

  .masechet-name-english {
    font-size: 1.1rem;
  }

  .masechet-name-hebrew {
    font-size: 1rem;
  }
}
</style>