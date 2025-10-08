import { defineStore } from 'pinia';
import axios from 'axios';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: localStorage.getItem('token') || null
    }),
    
    getters: {
        isAuthenticated: (state) => !!state.token,
        userRole: (state) => state.user?.role || null
    },
    
    actions: {
        async login(username, password) {
            try {
                const response = await axios.post('/api/auth/login', {
                    username,
                    password
                });
                
                this.token = response.data.token;
                this.user = response.data.user;
                
                localStorage.setItem('token', this.token);
                axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
                
                return response.data;
            } catch (error) {
                throw error.response?.data || error;
            }
        },
        
        async register(username, email, password) {
            try {
                const response = await axios.post('/api/auth/register', {
                    username,
                    email,
                    password
                });
                
                this.token = response.data.token;
                this.user = response.data.user;
                
                localStorage.setItem('token', this.token);
                axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
                
                return response.data;
            } catch (error) {
                throw error.response?.data || error;
            }
        },
        
        async logout() {
            try {
                await axios.post('/api/auth/logout');
            } catch (error) {
                console.error('Logout error:', error);
            } finally {
                this.token = null;
                this.user = null;
                localStorage.removeItem('token');
                delete axios.defaults.headers.common['Authorization'];
            }
        },
        
        async fetchUser() {
            if (!this.token) return;
            
            try {
                axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
                const response = await axios.get('/api/auth/me');
                this.user = response.data.user;
            } catch (error) {
                this.token = null;
                this.user = null;
                localStorage.removeItem('token');
                delete axios.defaults.headers.common['Authorization'];
            }
        },
        
        async initializeAuth() {
            if (this.token) {
                axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
                await this.fetchUser();
            }
        },

        async ensureUser() {
            // Wait for user to be fetched if we have a token but no user yet
            if (this.token && !this.user) {
                await this.fetchUser();
            }
        }
    }
});