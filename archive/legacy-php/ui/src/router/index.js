import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Shas from '../views/Shas.vue'
import Amud from "../views/Amud";
import Tractate from "../views/Tractate";
import AmudEditor from "../views/AmudEditor";

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },

  {
    path: '/amud/:id?',
    name: 'Amud',
    component: Amud
  },
  {
    path: '/amud-edit/:id?',
    name: 'AmudEditor',
    component: AmudEditor
  },
  {
    path: '/tractate/:id?',
    name: 'Tractate',
    component: Tractate
  },
  {
    path: '/shas',
    name: 'Shas',
    component: Shas
  },
  {
    path: '/about',
    name: 'About',
    // route level code-splitting
    // this generates a separate chunk (about.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () => import(/* webpackChunkName: "about" */ '../views/About.vue')
  }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router
