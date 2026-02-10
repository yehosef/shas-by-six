import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/masechtot',
    name: 'Masechtot',
    component: () => import('../views/MasechtotView.vue')
  },
  {
    path: '/masechet/:name',
    name: 'Masechet',
    component: () => import('../views/MasechetView.vue')
  },
  {
    path: '/amud/:masechetName/:daf/:side',
    name: 'Amud',
    component: () => import('../views/AmudView.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/RegisterView.vue')
  },
  {
    path: '/progress',
    name: 'Progress',
    component: () => import('../views/ProgressView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/editor',
    name: 'Editor',
    component: () => import('../views/EditorView.vue'),
    meta: { requiresAuth: true, requiresRole: 'editor' }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('../views/AdminView.vue'),
    meta: { requiresAuth: true, requiresRole: 'admin' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/HomeView.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      return next('/login');
    }

    // Ensure user data is loaded before checking roles
    await authStore.ensureUser();

    if (to.meta.requiresRole) {
      const userRole = authStore.user?.role;
      const requiredRole = to.meta.requiresRole;

      if (requiredRole === 'admin' && userRole !== 'admin') {
        return next('/');
      }

      if (requiredRole === 'editor' && userRole !== 'editor' && userRole !== 'admin') {
        return next('/');
      }
    }
  }

  next();
});

export default router;