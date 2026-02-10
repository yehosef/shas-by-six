<template>
  <div class="admin-view">
    <h1>Admin Dashboard</h1>

    <div v-if="loading" class="text-center">Loading...</div>
    <div v-else-if="error" class="error">{{ error }}</div>

    <div v-else>
      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">{{ stats.users }}</div>
          <div class="stat-label">Users</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.amudim }}</div>
          <div class="stat-label">Amudim</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.sections }}</div>
          <div class="stat-label">Sections</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.completedProgress }}</div>
          <div class="stat-label">Completions</div>
        </div>
      </div>

      <!-- Section Coverage -->
      <div class="panel" v-if="stats.sectionsByMasechet?.length">
        <h2>Section Coverage</h2>
        <div class="coverage-list">
          <div v-for="m in stats.sectionsByMasechet" :key="m.name_english" class="coverage-row">
            <span class="coverage-name">{{ m.name_english }} ({{ m.name_hebrew }})</span>
            <span class="coverage-stat">{{ m.section_count }} sections / {{ m.amudim_with_sections }} amudim</span>
          </div>
        </div>
      </div>

      <!-- User Management -->
      <div class="panel">
        <h2>Users</h2>
        <table class="users-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>{{ user.username }}</td>
              <td>{{ user.email }}</td>
              <td>
                <span class="role-badge" :class="`role-${user.role}`">{{ user.role }}</span>
              </td>
              <td>{{ formatDate(user.created_at) }}</td>
              <td>
                <select
                  :value="user.role"
                  @change="changeRole(user.id, $event.target.value)"
                  :disabled="user.id === currentUserId"
                  class="role-select"
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                </select>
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
import { useAuthStore } from '../stores/auth';
import axios from 'axios';

export default {
  name: 'AdminView',
  setup() {
    const authStore = useAuthStore();
    const stats = ref({});
    const users = ref([]);
    const loading = ref(true);
    const error = ref(null);

    const currentUserId = computed(() => authStore.user?.id);

    const fetchData = async () => {
      try {
        loading.value = true;
        const [statsRes, usersRes] = await Promise.all([
          axios.get('/api/admin/stats'),
          axios.get('/api/admin/users')
        ]);
        stats.value = statsRes.data;
        users.value = usersRes.data;
      } catch (err) {
        error.value = err.response?.data?.message || 'Failed to load admin data';
      } finally {
        loading.value = false;
      }
    };

    const changeRole = async (userId, newRole) => {
      try {
        await axios.put(`/api/admin/users/${userId}/role`, { role: newRole });
        const user = users.value.find(u => u.id === userId);
        if (user) user.role = newRole;
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to update role');
      }
    };

    const formatDate = (dateStr) => {
      return new Date(dateStr).toLocaleDateString();
    };

    onMounted(fetchData);

    return { stats, users, loading, error, currentUserId, changeRole, formatDate };
  }
};
</script>

<style scoped>
.admin-view {
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
}

.admin-view h1 {
  text-align: center;
  color: var(--primary-color);
  margin-bottom: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary-color);
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
  margin-top: 0.25rem;
}

.panel {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.panel h2 {
  color: var(--primary-color);
  margin-bottom: 1rem;
  font-size: 1.3rem;
}

.coverage-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.coverage-row {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f0f0f0;
}

.coverage-stat {
  color: #666;
  font-size: 0.9rem;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th,
.users-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--border-color);
}

.users-table th {
  background: var(--light-bg);
  font-weight: 600;
  color: var(--primary-color);
}

.role-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.role-viewer { background: #e3f2fd; color: #1565c0; }
.role-editor { background: #e8f5e9; color: #2e7d32; }
.role-admin { background: #fce4ec; color: #c62828; }

.role-select {
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 0.9rem;
}

.error {
  text-align: center;
  color: var(--danger-color);
  padding: 2rem;
  background-color: #fff5f5;
  border: 1px solid #fed7d7;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .users-table {
    font-size: 0.85rem;
  }

  .users-table th,
  .users-table td {
    padding: 0.5rem;
  }

  .coverage-row {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>
