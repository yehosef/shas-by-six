<template>
  <div id="app">
    <nav class="navbar">
      <div class="nav-container">
        <router-link to="/" class="nav-brand">Shas by Six</router-link>
        <button class="hamburger" :class="{ active: menuOpen }" @click="menuOpen = !menuOpen" aria-label="Toggle menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div class="nav-menu" :class="{ open: menuOpen }">
          <router-link to="/masechtot" class="nav-link">Masechtot</router-link>
          <router-link v-if="isAuthenticated" to="/progress" class="nav-link">My Progress</router-link>
          <router-link v-if="isEditor" to="/editor" class="nav-link">Editor</router-link>
          <router-link v-if="isAdmin" to="/admin" class="nav-link">Admin</router-link>
          <router-link v-if="!isAuthenticated" to="/login" class="nav-link">Login</router-link>
          <button v-else @click="logout" class="nav-link logout-btn">Logout</button>
        </div>
      </div>
    </nav>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue';
import { useAuthStore } from './stores/auth';
import { useRouter, useRoute } from 'vue-router';

export default {
  name: 'App',
  setup() {
    const authStore = useAuthStore();
    const router = useRouter();
    const route = useRoute();
    const menuOpen = ref(false);

    onMounted(() => {
      authStore.initializeAuth();
    });

    // Close menu on route change
    watch(() => route.path, () => {
      menuOpen.value = false;
    });

    const isAuthenticated = computed(() => authStore.isAuthenticated);
    const isEditor = computed(() => authStore.user?.role === 'editor' || authStore.user?.role === 'admin');
    const isAdmin = computed(() => authStore.user?.role === 'admin');

    const logout = async () => {
      await authStore.logout();
      menuOpen.value = false;
      router.push('/');
    };

    return {
      menuOpen,
      isAuthenticated,
      isEditor,
      isAdmin,
      logout
    };
  }
};
</script>

<style scoped>
.hamburger {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  z-index: 1001;
}

.hamburger span {
  display: block;
  width: 24px;
  height: 2px;
  background: white;
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.hamburger.active span:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}

.hamburger.active span:nth-child(2) {
  opacity: 0;
}

.hamburger.active span:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

@media (max-width: 768px) {
  .hamburger {
    display: flex;
  }

  .nav-menu {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: var(--primary-dark, #1e3a8a);
    padding: 1rem;
    flex-direction: column;
    gap: 0.25rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }

  .nav-menu.open {
    display: flex;
  }
}
</style>
