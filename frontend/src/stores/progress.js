import { defineStore } from 'pinia';
import axios from 'axios';

export const useProgressStore = defineStore('progress', {
    state: () => ({
        // Map of sectionId -> boolean
        completedSections: {},
        // Map of masechetId -> { totalSections, completedCount }
        masechetStats: {},
        loading: false
    }),

    getters: {
        isCompleted: (state) => (sectionId) => {
            return !!state.completedSections[sectionId];
        },

        completionPercentage: (state) => (masechetId) => {
            const stats = state.masechetStats[masechetId];
            if (!stats || stats.totalSections === 0) return 0;
            return Math.round((stats.completedCount / stats.totalSections) * 100);
        }
    },

    actions: {
        async fetchProgressForMasechet(masechetId) {
            try {
                const response = await axios.get(`/api/progress/masechet/${masechetId}`);
                let totalSections = 0;
                let completedCount = 0;

                response.data.forEach(p => {
                    if (p.section_id) {
                        totalSections++;
                        if (p.completed) {
                            this.completedSections[p.section_id] = true;
                            completedCount++;
                        }
                    }
                });

                this.masechetStats[masechetId] = { totalSections, completedCount };
            } catch (err) {
                console.warn('Could not load progress:', err);
            }
        },

        async fetchProgressForAmud(amudSections, userProgress) {
            // Load from pre-fetched amud data
            if (userProgress) {
                userProgress.forEach(p => {
                    if (p.completed) {
                        this.completedSections[p.section_id] = true;
                    }
                });
            }
        },

        async toggleProgress(sectionId) {
            try {
                const response = await axios.post(`/api/progress/section/${sectionId}/toggle`);
                if (response.data.completed) {
                    this.completedSections[sectionId] = true;
                } else {
                    delete this.completedSections[sectionId];
                }

                // Update masechet stats if we have them
                for (const [masechetId, stats] of Object.entries(this.masechetStats)) {
                    if (response.data.completed) {
                        stats.completedCount++;
                    } else {
                        stats.completedCount = Math.max(0, stats.completedCount - 1);
                    }
                }

                return response.data.completed;
            } catch (err) {
                console.error('Failed to update progress:', err);
                throw err;
            }
        },

        clearProgress() {
            this.completedSections = {};
            this.masechetStats = {};
        }
    }
});
