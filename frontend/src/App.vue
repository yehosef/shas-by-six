<template>
  <div id="app">
    <nav class="navbar">
      <div class="nav-container">
        <router-link to="/" class="nav-brand">Shas by Six</router-link>
        <div class="nav-menu">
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
import { computed, onMounted } from 'vue';
import { useAuthStore } from './stores/auth';
import { useRouter } from 'vue-router';

export default {
  name: 'App',
  setup() {
    const authStore = useAuthStore();
    const router = useRouter();
    
    // Initialize auth state on app startup
    onMounted(() => {
      authStore.initializeAuth();
    });
    
    const isAuthenticated = computed(() => authStore.isAuthenticated);
    const isEditor = computed(() => authStore.user?.role === 'editor' || authStore.user?.role === 'admin');
    const isAdmin = computed(() => authStore.user?.role === 'admin');
    
    const logout = async () => {
      await authStore.logout();
      router.push('/');
    };
    
    return {
      isAuthenticated,
      isEditor,
      isAdmin,
      logout
    };
  }
};
</script>