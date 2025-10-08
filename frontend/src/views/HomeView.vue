<template>
  <div class="home-view">
    <div class="hero">
      <h1>Welcome to Shas by Six</h1>
      <p class="subtitle">Master the Gemara through structured learning</p>
      <p class="description">
        Break down each amud into six manageable sections for easier review and retention.
        Track your progress and build consistency in your Talmud study.
      </p>
      <div class="cta-buttons">
        <router-link to="/masechtot" class="btn btn-primary">
          Browse Masechtot
        </router-link>
        <router-link v-if="!isAuthenticated" to="/register" class="btn btn-secondary">
          Create Account
        </router-link>
      </div>
    </div>
    
    <div class="features">
      <div class="feature-grid grid grid-3">
        <div class="feature-card card">
          <h3>Structured Learning</h3>
          <p>Each amud divided into six clear sections with names and descriptions</p>
        </div>
        <div class="feature-card card">
          <h3>Progress Tracking</h3>
          <p>Monitor your learning journey with visual progress indicators</p>
        </div>
        <div class="feature-card card">
          <h3>Complete Text Access</h3>
          <p>View Gemara, Rashi, and Tosfos commentary all in one place</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue';
import { useAuthStore } from '../stores/auth';

export default {
  name: 'HomeView',
  setup() {
    const authStore = useAuthStore();
    const isAuthenticated = computed(() => authStore.isAuthenticated);
    
    return {
      isAuthenticated
    };
  }
};
</script>

<style scoped>
.hero {
  text-align: center;
  padding: 3rem 0;
}

.hero h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: var(--primary-color);
}

.subtitle {
  font-size: 1.25rem;
  color: var(--secondary-color);
  margin-bottom: 1rem;
}

.description {
  max-width: 600px;
  margin: 0 auto 2rem;
  line-height: 1.6;
}

.cta-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.features {
  margin-top: 3rem;
}

.feature-card {
  text-align: center;
}

.feature-card h3 {
  color: var(--primary-color);
  margin-bottom: 0.5rem;
}
</style>