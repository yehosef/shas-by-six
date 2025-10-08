<template>
  <div class="masechet-view">
    <div v-if="loading" class="text-center">Loading...</div>

    <div v-else-if="error" class="error">{{ error }}</div>

    <div v-else-if="masechet">
      <div class="masechet-header">
        <h1>{{ masechet.name_english }}</h1>
        <h2 class="hebrew">{{ masechet.name_hebrew }}</h2>
      </div>

      <div class="masechet-table-container">
        <table class="masechet-table">
          <thead>
            <tr>
              <th class="amud-header-cell">דף</th>
              <th class="section-header">א</th>
              <th class="section-header">ב</th>
              <th class="section-header">ג</th>
              <th class="section-header">ד</th>
              <th class="section-header">ה</th>
              <th class="section-header">ו</th>
              <th v-if="isEditor" class="edit-header"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="amud in paginatedAmudim" :key="amud.id" class="amud-row">
              <td class="amud-cell clickable" @click="goToAmud(amud)">
                <div class="amud-ref">{{ amud.daf_number }}{{ amud.amud_side }}</div>
                <div v-if="amud.short_name" class="amud-name hebrew">{{ amud.short_name }}</div>
              </td>
              <td
                v-for="(section, index) in getSectionsForAmud(amud)"
                :key="section?.id || `empty-${amud.id}-${index}`"
                class="section-cell"
                :class="{ 'has-content': section, 'completed': isCompleted(section?.id), 'clickable': section }"
                @click="section ? goToSection(amud, section, index + 1) : null"
              >
                <div v-if="section" class="section-content">
                  <div class="section-name hebrew">{{ section.name }}</div>
                  <div v-if="section.description" class="section-description">{{ section.description }}</div>
                </div>
                <div v-else class="empty-section">
                  <span class="section-number">{{ index + 1 }}</span>
                </div>
              </td>
              <td v-if="isEditor" class="edit-cell">
                <button
                  class="edit-btn"
                  @click="editAmud(amud)"
                  title="Edit this amud"
                >
                  ✏️
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import axios from 'axios';

export default {
  name: 'MasechetView',
  setup() {
    const route = useRoute();
    const router = useRouter();
    const authStore = useAuthStore();
    const masechet = ref(null);
    const loading = ref(true);
    const error = ref(null);
    const completedSections = ref(new Set());

    const isEditor = computed(() => authStore.user?.role === 'editor' || authStore.user?.role === 'admin');

    const paginatedAmudim = computed(() => {
      if (!masechet.value?.amudim) return [];
      return masechet.value.amudim;
    });

    const fetchMasechet = async () => {
      try {
        loading.value = true;
        const name = route.params.name.replace(/_/g, ' ');
        const response = await axios.get(`/api/masechtot/${name}`);
        masechet.value = response.data;

        // Fetch progress for authenticated users
        if (authStore.isAuthenticated) {
          try {
            const progressResponse = await axios.get(`/api/progress/masechet/${masechet.value.id}`);
            progressResponse.data.forEach(p => {
              if (p.completed) {
                completedSections.value.add(p.section_id);
              }
            });
          } catch (progressErr) {
            console.warn('Could not load progress:', progressErr);
          }
        }
      } catch (err) {
        error.value = err.response?.data?.message || 'Failed to load masechet';
      } finally {
        loading.value = false;
      }
    };

    const getSectionsForAmud = (amud) => {
      // Create array of 6 slots, filling with sections where they exist
      const sections = new Array(6).fill(null);
      if (amud.sections) {
        amud.sections.forEach(section => {
          if (section.section_number >= 1 && section.section_number <= 6) {
            sections[section.section_number - 1] = section;
          }
        });
      }
      return sections;
    };

    const isCompleted = (sectionId) => {
      return sectionId && completedSections.value.has(sectionId);
    };

    const goToAmud = (amud) => {
      const urlName = masechet.value.name_english.replace(/ /g, '_');
      router.push(`/amud/${urlName}/${amud.daf_number}/${amud.amud_side}`);
    };

    const goToSection = (amud, section, sectionNumber) => {
      const urlName = masechet.value.name_english.replace(/ /g, '_');
      if (section) {
        // Navigate to specific section
        router.push(`/amud/${urlName}/${amud.daf_number}/${amud.amud_side}#section-${section.id}`);
      } else {
        // Navigate to amud if no section exists
        router.push(`/amud/${urlName}/${amud.daf_number}/${amud.amud_side}`);
      }
    };

    const editAmud = (amud) => {
      const urlName = masechet.value.name_english.replace(/ /g, '_');
      router.push(`/editor?masechet=${urlName}&daf=${amud.daf_number}&side=${amud.amud_side}`);
    };

    onMounted(() => {
      fetchMasechet();
    });

    return {
      masechet,
      loading,
      error,
      isEditor,
      paginatedAmudim,
      getSectionsForAmud,
      isCompleted,
      goToAmud,
      goToSection,
      editAmud
    };
  }
};
</script>

<style scoped>
.masechet-view {
  padding: 1rem;
}

.masechet-header {
  text-align: center;
  margin-bottom: 2rem;
  border-bottom: 2px solid var(--border-color);
  padding-bottom: 1rem;
}

.masechet-header h1 {
  color: var(--primary-color);
  margin-bottom: 0.5rem;
  font-size: 2rem;
}

.masechet-header h2 {
  color: var(--secondary-color);
  font-size: 1.5rem;
  margin: 0;
}

.masechet-table-container {
  overflow-x: auto;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  background: white;
}

.masechet-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 600px;
}

.masechet-table th,
.masechet-table td {
  border: 1px solid var(--border-color);
  padding: 0.75rem;
  text-align: center;
  vertical-align: middle;
}

.masechet-table th {
  background-color: var(--light-bg);
  font-weight: bold;
  color: var(--primary-color);
  position: sticky;
  top: 0;
  z-index: 10;
}

.amud-header-cell {
  background-color: var(--primary-color) !important;
  color: white !important;
  font-size: 1.1rem;
  min-width: 100px;
}

.section-header {
  font-size: 1.2rem;
  min-width: 120px;
  background-color: var(--light-bg) !important;
}

.edit-header {
  min-width: 60px;
  background-color: var(--secondary-color) !important;
  color: white !important;
}

.amud-row:nth-child(even) {
  background-color: #f9f9f9;
}

.amud-row:hover {
  background-color: var(--light-bg);
}

.amud-cell {
  background-color: var(--primary-color);
  color: white;
  font-weight: bold;
  min-width: 100px;
  transition: all 0.2s;
}

.amud-cell.clickable {
  cursor: pointer;
}

.amud-cell.clickable:hover {
  background-color: var(--secondary-color);
  transform: scale(1.02);
}

.amud-ref {
  font-size: 1.1rem;
  margin-bottom: 0.25rem;
}

.amud-name {
  font-size: 0.875rem;
  opacity: 0.9;
}

.section-cell {
  transition: all 0.2s;
  min-height: 60px;
  position: relative;
}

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

.section-cell.has-content {
  background-color: #fff3e0;
}

.section-cell.completed {
  background-color: #e8f5e8;
}

.section-cell.has-content:hover {
  background-color: #ffe0b2;
}

.section-cell.completed:hover {
  background-color: #c8e6c9;
}

.section-content {
  padding: 0.25rem;
}

.section-name {
  font-weight: bold;
  margin-bottom: 0.25rem;
  color: var(--primary-color);
  font-size: 0.95rem;
}

.section-description {
  font-size: 0.8rem;
  color: #666;
  line-height: 1.2;
}

.empty-section {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 40px;
  color: #ccc;
}

.section-number {
  font-size: 1.2rem;
  font-weight: bold;
}

.edit-cell {
  background-color: white;
}

.edit-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.edit-btn:hover {
  background-color: var(--light-bg);
}

.hebrew {
  font-family: 'Times New Roman', serif;
  direction: rtl;
  text-align: center;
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
  padding: 2rem;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 2rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.pagination-btn {
  padding: 0.5rem 1rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background: var(--secondary-color);
  transform: translateY(-1px);
}

.pagination-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}

.pagination-info {
  font-size: 0.95rem;
  color: #666;
  padding: 0 1rem;
  white-space: nowrap;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .masechet-table-container {
    margin: 0 -1rem;
    border-radius: 0;
  }

  .masechet-table th,
  .masechet-table td {
    padding: 0.5rem;
    font-size: 0.9rem;
  }

  .section-name {
    font-size: 0.85rem;
  }

  .section-description {
    font-size: 0.75rem;
  }
}
</style>