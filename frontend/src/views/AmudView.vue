<template>
  <div class="amud-view">
    <div v-if="loading" class="text-center">Loading...</div>

    <div v-else-if="error" class="error">{{ error }}</div>

    <div v-else-if="amud">
      <div class="amud-header">
        <div class="amud-navigation">
          <button
            v-if="previousAmud"
            @click="navigateToAmud(previousAmud.daf, previousAmud.side)"
            class="nav-btn nav-prev"
          >
            ← {{ amud.name_english }} {{ previousAmud.daf }}{{ previousAmud.side }}
          </button>
          <div v-else class="nav-spacer"></div>

          <div class="amud-title">
            <h1>
              <router-link :to="`/masechet/${route.params.masechetName}`" class="masechet-link">
                {{ amud.name_english }}
              </router-link>
              {{ amud.daf_number }}{{ amud.amud_side }}
            </h1>
            <h2 class="hebrew">
              <router-link :to="`/masechet/${route.params.masechetName}`" class="masechet-link hebrew-link">
                {{ amud.name_hebrew }}
              </router-link>
              {{ amud.daf_number }}{{ amud.amud_side === 'a' ? '.' : ':' }}
            </h2>
          </div>

          <button
            v-if="nextAmud"
            @click="navigateToAmud(nextAmud.daf, nextAmud.side)"
            class="nav-btn nav-next"
          >
            {{ amud.name_english }} {{ nextAmud.daf }}{{ nextAmud.side }} →
          </button>
          <div v-else class="nav-spacer"></div>
        </div>
      </div>

      <!-- Text Display with Three-Column Layout -->
        <div class="text-panel">
          <div class="text-controls">
            <h3>Text</h3>
          </div>

          <div class="text-content">
            <!-- Column Headers - swap based on amud side -->
            <div class="column-headers">
              <!-- 'a' pages: Tosafot (outside) | Gemara | Rashi (inside) -->
              <!-- 'b' pages: Rashi (inside) | Gemara | Tosafot (outside) -->
              <div class="column-header" :class="amud.amud_side === 'a' ? 'tosfos-header' : 'rashi-header'">
                {{ amud.amud_side === 'a' ? 'תוספות' : 'רש"י' }}
              </div>
              <div class="column-header gemara-header">Gemara</div>
              <div class="column-header" :class="amud.amud_side === 'a' ? 'rashi-header' : 'tosfos-header'">
                {{ amud.amud_side === 'a' ? 'רש"י' : 'תוספות' }}
              </div>
            </div>

            <!-- Segment Rows - swap left/right columns based on amud side -->
            <div v-if="visibleSegments.length > 0" class="segments-grid">
              <div
                v-for="segmentData in visibleSegments"
                :key="`row-${segmentData.index}`"
                class="segment-row"
              >
                <!-- Left Cell: Tosafot on 'a' pages, Rashi on 'b' pages -->
                <div v-if="amud.amud_side === 'a'" class="tosfos-cell commentary-cell">
                  <!-- Show button if commentary exists (visible on hover) -->
                  <button
                    v-if="getTosfosForSegment(segmentData.index) && !segmentsWithTosfos.has(segmentData.index)"
                    class="commentary-show-btn tosfos-show-btn"
                    :class="getSectionForSegment(segmentData.index) ? `section-${getSectionForSegment(segmentData.index).section_number}` : ''"
                    @click="toggleTosfosForSegment(segmentData.index)"
                  >
                    תוס'
                  </button>

                  <!-- Show commentary text if toggled on -->
                  <div
                    v-if="segmentsWithTosfos.has(segmentData.index) && getTosfosForSegment(segmentData.index)"
                    class="commentary-block tosfos-block"
                  >
                    <button
                      class="commentary-hide-btn"
                      @click="toggleTosfosForSegment(segmentData.index)"
                      title="Hide Tosafot"
                    >
                      ✕
                    </button>
                    <div
                      v-for="(tosfosText, tosfosIdx) in getTosfosForSegment(segmentData.index)"
                      :key="`tosfos-${segmentData.index}-${tosfosIdx}`"
                      class="commentary-text hebrew"
                      v-html="tosfosText"
                    ></div>
                  </div>
                </div>
                <div v-else class="rashi-cell commentary-cell">
                  <!-- Show button if commentary exists (visible on hover) -->
                  <button
                    v-if="getRashiForSegment(segmentData.index) && !segmentsWithRashi.has(segmentData.index)"
                    class="commentary-show-btn rashi-show-btn"
                    :class="getSectionForSegment(segmentData.index) ? `section-${getSectionForSegment(segmentData.index).section_number}` : ''"
                    @click="toggleRashiForSegment(segmentData.index)"
                  >
                    רש"י
                  </button>

                  <!-- Show commentary text if toggled on -->
                  <div
                    v-if="segmentsWithRashi.has(segmentData.index) && getRashiForSegment(segmentData.index)"
                    class="commentary-block rashi-block"
                  >
                    <button
                      class="commentary-hide-btn"
                      @click="toggleRashiForSegment(segmentData.index)"
                      title="Hide Rashi"
                    >
                      ✕
                    </button>
                    <div
                      v-for="(rashiText, rashiIdx) in getRashiForSegment(segmentData.index)"
                      :key="`rashi-${segmentData.index}-${rashiIdx}`"
                      class="commentary-text hebrew"
                      v-html="rashiText"
                    ></div>
                  </div>
                </div>

                <!-- Gemara Cell (always in center) -->
                <div
                  class="gemara-cell segment gemara-segment"
                  :class="getSegmentClasses(segmentData.index)"
                  @click="onSegmentClick(segmentData.index)"
                >
                  <div v-if="isSegmentStart(segmentData.index)" class="section-header">
                    <span class="section-number">{{ getSectionForSegment(segmentData.index)?.section_number }}</span>
                    <div class="section-info">
                      <span class="section-name">{{ getSectionForSegment(segmentData.index)?.name }}</span>
                      <span v-if="getSectionForSegment(segmentData.index)?.description" class="section-description">{{ getSectionForSegment(segmentData.index)?.description }}</span>
                    </div>
                    <button
                      v-if="isAuthenticated"
                      class="progress-toggle-btn"
                      :class="{ completed: isCompleted(getSectionForSegment(segmentData.index)?.id) }"
                      @click.stop="toggleProgress(getSectionForSegment(segmentData.index)?.id)"
                      :title="isCompleted(getSectionForSegment(segmentData.index)?.id) ? 'Mark incomplete' : 'Mark complete'"
                    >
                      {{ isCompleted(getSectionForSegment(segmentData.index)?.id) ? '✓' : '○' }}
                    </button>
                  </div>
                  <div class="segment-text hebrew" v-html="segmentData.segment"></div>
                </div>

                <!-- Right Cell: Rashi on 'a' pages, Tosafot on 'b' pages -->
                <div v-if="amud.amud_side === 'a'" class="rashi-cell commentary-cell">
                  <!-- Show button if commentary exists (visible on hover) -->
                  <button
                    v-if="getRashiForSegment(segmentData.index) && !segmentsWithRashi.has(segmentData.index)"
                    class="commentary-show-btn rashi-show-btn"
                    :class="getSectionForSegment(segmentData.index) ? `section-${getSectionForSegment(segmentData.index).section_number}` : ''"
                    @click="toggleRashiForSegment(segmentData.index)"
                  >
                    רש"י
                  </button>

                  <!-- Show commentary text if toggled on -->
                  <div
                    v-if="segmentsWithRashi.has(segmentData.index) && getRashiForSegment(segmentData.index)"
                    class="commentary-block rashi-block"
                  >
                    <button
                      class="commentary-hide-btn"
                      @click="toggleRashiForSegment(segmentData.index)"
                      title="Hide Rashi"
                    >
                      ✕
                    </button>
                    <div
                      v-for="(rashiText, rashiIdx) in getRashiForSegment(segmentData.index)"
                      :key="`rashi-${segmentData.index}-${rashiIdx}`"
                      class="commentary-text hebrew"
                      v-html="rashiText"
                    ></div>
                  </div>
                </div>
                <div v-else class="tosfos-cell commentary-cell">
                  <!-- Show button if commentary exists (visible on hover) -->
                  <button
                    v-if="getTosfosForSegment(segmentData.index) && !segmentsWithTosfos.has(segmentData.index)"
                    class="commentary-show-btn tosfos-show-btn"
                    :class="getSectionForSegment(segmentData.index) ? `section-${getSectionForSegment(segmentData.index).section_number}` : ''"
                    @click="toggleTosfosForSegment(segmentData.index)"
                  >
                    תוס'
                  </button>

                  <!-- Show commentary text if toggled on -->
                  <div
                    v-if="segmentsWithTosfos.has(segmentData.index) && getTosfosForSegment(segmentData.index)"
                    class="commentary-block tosfos-block"
                  >
                    <button
                      class="commentary-hide-btn"
                      @click="toggleTosfosForSegment(segmentData.index)"
                      title="Hide Tosafot"
                    >
                      ✕
                    </button>
                    <div
                      v-for="(tosfosText, tosfosIdx) in getTosfosForSegment(segmentData.index)"
                      :key="`tosfos-${segmentData.index}-${tosfosIdx}`"
                      class="commentary-text hebrew"
                      v-html="tosfosText"
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Fallback to old text display if no segments -->
            <div
              v-else
              class="hebrew text-body"
            >
              {{ amud.gemara_text || 'Loading text...' }}
            </div>
          </div>
        </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useProgressStore } from '../stores/progress';
import DOMPurify from 'dompurify';
import axios from 'axios';

const sanitize = (html) => DOMPurify.sanitize(html);

export default {
  name: 'AmudView',
  setup() {
    const route = useRoute();
    const router = useRouter();
    const authStore = useAuthStore();
    const progressStore = useProgressStore();

    const amud = ref(null);
    const loading = ref(true);
    const error = ref(null);
    const segmentsWithRashi = ref(new Set());
    const segmentsWithTosfos = ref(new Set());
    const activeSection = ref(null);

    const isAuthenticated = computed(() => authStore.isAuthenticated);
    const isEditor = computed(() => authStore.user?.role === 'editor' || authStore.user?.role === 'admin');

    // Filter segments to only show those included in this amud's sections
    const visibleSegments = computed(() => {
      if (!amud.value?.gemara_segments || !amud.value?.sections || amud.value.sections.length === 0) {
        // If no sections defined, show all segments (fallback)
        return (amud.value?.gemara_segments || []).map((segment, index) => ({ segment, index }));
      }

      // Get min and max segment indices from sections
      const minSegment = Math.min(...amud.value.sections.map(s => s.start_segment));
      const maxSegment = Math.max(...amud.value.sections.map(s => s.end_segment));

      // Filter to only include segments within the section range
      return amud.value.gemara_segments
        .map((segment, index) => ({ segment, index }))
        .filter(({ index }) => index >= minSegment && index <= maxSegment);
    });

    const fetchAmud = async () => {
      try {
        loading.value = true;
        const { masechetName, daf, side } = route.params;
        const name = masechetName.replace(/_/g, ' ');
        const response = await axios.get(`/api/amudim/${name}/${daf}/${side}`);
        const data = response.data;

        // Sanitize HTML content from Sefaria
        if (data.gemara_segments) {
          data.gemara_segments = data.gemara_segments.map(s => sanitize(s));
        }
        if (data.rashi_segments) {
          for (const key of Object.keys(data.rashi_segments)) {
            data.rashi_segments[key] = data.rashi_segments[key].map(s => sanitize(s));
          }
        }
        if (data.tosfos_segments) {
          for (const key of Object.keys(data.tosfos_segments)) {
            data.tosfos_segments[key] = data.tosfos_segments[key].map(s => sanitize(s));
          }
        }
        amud.value = data;

        if (data.userProgress) {
          progressStore.fetchProgressForAmud(data.sections, data.userProgress);
        }
      } catch (err) {
        error.value = err.response?.data?.message || 'Failed to load amud';
      } finally {
        loading.value = false;
      }
    };
    
    const isCompleted = (sectionId) => {
      return progressStore.isCompleted(sectionId);
    };

    const toggleProgress = async (sectionId) => {
      try {
        await progressStore.toggleProgress(sectionId);
      } catch (err) {
        console.error('Failed to update progress:', err);
      }
    };

    const highlightSection = (sectionId) => {
      if (activeSection.value === sectionId) {
        activeSection.value = null; // Toggle off if clicking the same section
      } else {
        activeSection.value = sectionId;
      }
    };

    // Get which section owns a particular segment index
    const getSectionForSegment = (segmentIndex) => {
      if (!amud.value?.sections) return null;

      return amud.value.sections.find(section => {
        const start = section.start_segment ?? 0;
        const end = section.end_segment ?? 0;
        return segmentIndex >= start && segmentIndex <= end;
      });
    };

    // Check if this segment is the first in its section
    const isSegmentStart = (segmentIndex) => {
      const section = getSectionForSegment(segmentIndex);
      return section && section.start_segment === segmentIndex;
    };

    // Get CSS classes for a segment based on its section
    const getSegmentClasses = (segmentIndex) => {
      const section = getSectionForSegment(segmentIndex);
      if (!section) return [];

      const classes = ['has-section', `section-${section.section_number}`];

      if (isCompleted(section.id)) {
        classes.push('completed');
      }

      if (activeSection.value === section.id) {
        classes.push('active');
      }

      return classes;
    };

    const onSegmentClick = (segmentIndex) => {
      const section = getSectionForSegment(segmentIndex);
      if (section) {
        highlightSection(section.id);

        // Close commentary from other sections
        const start = section.start_segment ?? 0;
        const end = section.end_segment ?? 0;

        // Close Rashi and Tosafot for segments NOT in this section
        const segmentsToClose = [];
        for (let i = 0; i < (amud.value?.gemara_segments?.length || 0); i++) {
          if (i < start || i > end) {
            segmentsToClose.push(i);
          }
        }

        // Remove segments from the open sets
        segmentsToClose.forEach(idx => {
          segmentsWithRashi.value.delete(idx);
          segmentsWithTosfos.value.delete(idx);
        });
      }
    };

    // Helper to highlight dibur hamatchil (opening words before the dash)
    const highlightDiburHamatchil = (text) => {
      if (!text || typeof text !== 'string') return text;

      try {
        // The dibur hamatchil is typically before the first " – " (space-dash-space)
        const dashIndex = text.indexOf(' – ');
        if (dashIndex > 0) {
          const diburHamatchil = text.substring(0, dashIndex);
          const rest = text.substring(dashIndex);
          return `<strong class="dibur-hamatchil">${diburHamatchil}</strong>${rest}`;
        }
      } catch (error) {
        console.error('Error highlighting dibur hamatchil:', error);
        return text;
      }

      return text;
    };

    // Get Rashi commentary for a specific Gemara segment
    const getRashiForSegment = (segmentIndex) => {
      try {
        if (!amud.value?.rashi_segments) return null;

        // rashi_segments is an object keyed by Gemara segment index
        if (typeof amud.value.rashi_segments === 'object' && !Array.isArray(amud.value.rashi_segments)) {
          const commentaries = amud.value.rashi_segments[segmentIndex.toString()];
          if (commentaries && Array.isArray(commentaries)) {
            // Apply dibur hamatchil highlighting to each commentary
            return commentaries.map(text => highlightDiburHamatchil(text));
          }
          return commentaries;
        }

        return null;
      } catch (error) {
        console.error('Error getting Rashi for segment', segmentIndex, error);
        return null;
      }
    };

    // Get Tosafot commentary for a specific Gemara segment
    const getTosfosForSegment = (segmentIndex) => {
      try {
        if (!amud.value?.tosfos_segments) return null;

        // tosfos_segments is an object keyed by Gemara segment index
        if (typeof amud.value.tosfos_segments === 'object' && !Array.isArray(amud.value.tosfos_segments)) {
          const commentaries = amud.value.tosfos_segments[segmentIndex.toString()];
          if (commentaries && Array.isArray(commentaries)) {
            // Apply dibur hamatchil highlighting to each commentary
            return commentaries.map(text => highlightDiburHamatchil(text));
          }
          return commentaries;
        }

        return null;
      } catch (error) {
        console.error('Error getting Tosafot for segment', segmentIndex, error);
        return null;
      }
    };

    // Toggle Rashi visibility for a specific segment
    const toggleRashiForSegment = (segmentIndex) => {
      if (segmentsWithRashi.value.has(segmentIndex)) {
        segmentsWithRashi.value.delete(segmentIndex);
      } else {
        segmentsWithRashi.value.add(segmentIndex);
      }
    };

    // Toggle Tosafot visibility for a specific segment
    const toggleTosfosForSegment = (segmentIndex) => {
      if (segmentsWithTosfos.value.has(segmentIndex)) {
        segmentsWithTosfos.value.delete(segmentIndex);
      } else {
        segmentsWithTosfos.value.add(segmentIndex);
      }
    };

    // Check if any Rashi commentary is visible
    const hasAnyRashiVisible = computed(() => segmentsWithRashi.value.size > 0);

    // Check if any Tosafot commentary is visible
    const hasAnyTosfosVisible = computed(() => segmentsWithTosfos.value.size > 0);

    // Navigation helpers
    const previousAmud = computed(() => {
      if (!amud.value) return null;
      const daf = amud.value.daf_number;
      const side = amud.value.amud_side;

      if (side === 'b') {
        return { daf, side: 'a' };
      } else if (daf > 2) {
        return { daf: daf - 1, side: 'b' };
      }
      return null;
    });

    const nextAmud = computed(() => {
      if (!amud.value) return null;
      const daf = amud.value.daf_number;
      const side = amud.value.amud_side;

      if (side === 'a') {
        return { daf, side: 'b' };
      } else {
        return { daf: daf + 1, side: 'a' };
      }
    });

    const navigateToAmud = (daf, side) => {
      const { masechetName } = route.params;
      // masechetName already has underscores from the URL
      router.push(`/amud/${masechetName}/${daf}/${side}`);
    };

    onMounted(() => {
      fetchAmud();
    });

    // Watch route changes to refetch data when navigating
    watch(
      () => route.params,
      () => {
        // Reset state when navigating to a new page
        segmentsWithRashi.value = new Set();
        segmentsWithTosfos.value = new Set();
        activeSection.value = null;

        // Fetch new amud data
        fetchAmud();
      }
    );

    return {
      amud,
      loading,
      error,
      route,
      segmentsWithRashi,
      segmentsWithTosfos,
      activeSection,
      visibleSegments,
      isAuthenticated,
      isEditor,
      isCompleted,
      toggleProgress,
      highlightSection,
      getSectionForSegment,
      isSegmentStart,
      getSegmentClasses,
      onSegmentClick,
      getRashiForSegment,
      getTosfosForSegment,
      toggleRashiForSegment,
      toggleTosfosForSegment,
      hasAnyRashiVisible,
      hasAnyTosfosVisible,
      previousAmud,
      nextAmud,
      navigateToAmud
    };
  }
};
</script>

<style scoped>
.amud-view {
  padding: 1rem;
  max-width: 1400px;
  margin: 0 auto;
}

.amud-header {
  margin-bottom: 2rem;
  border-bottom: 2px solid var(--border-color);
  padding-bottom: 1rem;
}

.amud-navigation {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  gap: 1rem;
  align-items: center;
}

.amud-title {
  text-align: center;
}

.amud-header h1 {
  color: var(--primary-color);
  margin-bottom: 0.5rem;
  font-size: 2rem;
}

.amud-header h2 {
  color: var(--secondary-color);
  font-size: 1.5rem;
  margin: 0;
}

.masechet-link {
  color: inherit;
  text-decoration: none;
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
  cursor: pointer;
}

.masechet-link:hover {
  border-bottom-color: var(--primary-color);
}

.hebrew-link:hover {
  border-bottom-color: var(--secondary-color);
}

.nav-btn {
  padding: 0.75rem 1.25rem;
  border: 2px solid var(--primary-color);
  background: white;
  color: var(--primary-color);
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  background: var(--primary-color);
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.nav-prev {
  justify-self: start;
}

.nav-next {
  justify-self: end;
}

.nav-spacer {
  width: 1px;
}

/* Full width text display */

/* Sections panel CSS removed - now using inline highlighting */

/* Text Panel: Full width */
.text-panel {
  background: white;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.text-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
  background: var(--light-bg);
}

.text-controls h3 {
  color: var(--primary-color);
  margin: 0;
  font-size: 1.3rem;
}

.view-options {
  display: flex;
  gap: 0.5rem;
}

.option-btn {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  color: #666;
  transition: all 0.2s ease;
}

.option-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.option-btn.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
}

.text-content {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

/* Column Headers */
.column-headers {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.column-header {
  font-weight: bold;
  font-size: 1.1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--border-color);
  color: var(--primary-color);
  text-align: center;
}

/* Segments Grid - each row has 3 cells */
.segments-grid {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.segment-row {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  gap: 1rem;
  align-items: start;
  border-bottom: 1px solid #f0f0f0;
}

.segment-row:hover {
  background-color: rgba(25, 118, 210, 0.02);
}

.gemara-cell {
  min-width: 0;
}

.commentary-cell {
  min-width: 0;
  font-size: 1.08rem;
  padding: 0.75rem 0.5rem;
}

.commentary-block {
  position: relative;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  border-radius: 4px;
  line-height: 1.7;
}

.rashi-block {
  background-color: #e3f2fd;
  border-right: 3px solid #2196f3;
}

.tosfos-block {
  background-color: #f3e5f5;
  border-right: 3px solid #9c27b0;
}

.text-section {
  margin-bottom: 2rem;
}

.text-section:last-child {
  margin-bottom: 0;
}

.section-label {
  font-weight: bold;
  color: var(--primary-color);
  margin-bottom: 1rem;
  font-size: 1.1rem;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 0.5rem;
}

.text-body {
  line-height: 1.8;
  white-space: pre-wrap;
  font-size: 1.1rem;
  position: relative;
}


.hebrew {
  font-family: 'Times New Roman', serif;
  direction: rtl;
  text-align: right;
}

/* Segment-based display */
.segments-container {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.segment {
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border-left: 4px solid transparent;
}

.gemara-segment:hover {
  background-color: rgba(25, 118, 210, 0.05);
}

/* Commentary show buttons - slight opacity by default, full opacity on row hover */
.commentary-show-btn {
  padding: 0.5rem 1rem;
  border: 2px dashed #ccc;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  width: 100%;
  transition: all 0.2s ease;
  opacity: 0.25;
  visibility: visible;
}

.segment-row:hover .commentary-show-btn {
  opacity: 1;
}

.commentary-show-btn:hover {
  border-style: solid;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.rashi-show-btn {
  color: #2196f3;
  border-color: #2196f3;
}

.rashi-show-btn:hover {
  background: #e3f2fd;
}

.tosfos-show-btn {
  color: #9c27b0;
  border-color: #9c27b0;
}

.tosfos-show-btn:hover {
  background: #f3e5f5;
}

/* Section-colored commentary buttons */
.commentary-show-btn.section-1 {
  background-color: #fff3e0;
  border-color: #ff9800;
  color: #e65100;
}

.commentary-show-btn.section-1:hover {
  background: #ffe0b2;
}

.commentary-show-btn.section-2 {
  background-color: #e8f5e9;
  border-color: #4caf50;
  color: #1b5e20;
}

.commentary-show-btn.section-2:hover {
  background: #c8e6c9;
}

.commentary-show-btn.section-3 {
  background-color: #e3f2fd;
  border-color: #2196f3;
  color: #0d47a1;
}

.commentary-show-btn.section-3:hover {
  background: #bbdefb;
}

.commentary-show-btn.section-4 {
  background-color: #f3e5f5;
  border-color: #9c27b0;
  color: #4a148c;
}

.commentary-show-btn.section-4:hover {
  background: #e1bee7;
}

.commentary-show-btn.section-5 {
  background-color: #fff9c4;
  border-color: #ffeb3b;
  color: #f57f17;
}

.commentary-show-btn.section-5:hover {
  background: #fff59d;
}

.commentary-show-btn.section-6 {
  background-color: #fce4ec;
  border-color: #e91e63;
  color: #880e4f;
}

.commentary-show-btn.section-6:hover {
  background: #f8bbd0;
}

/* Hide button for commentary blocks */
.commentary-hide-btn {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #ccc;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  cursor: pointer;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.7;
  transition: all 0.2s ease;
  z-index: 10;
}

.commentary-hide-btn:hover {
  opacity: 1;
  background: white;
  transform: scale(1.1);
}

.segment.has-section {
  background-color: #fff3e0; /* Default orange tint */
  border-left-color: #ff9800;
}

.segment.section-1 {
  background-color: #fff3e0;
  border-left-color: #ff9800;
}

.segment.section-2 {
  background-color: #e8f5e9;
  border-left-color: #4caf50;
}

.segment.section-3 {
  background-color: #e3f2fd;
  border-left-color: #2196f3;
}

.segment.section-4 {
  background-color: #f3e5f5;
  border-left-color: #9c27b0;
}

.segment.section-5 {
  background-color: #fff9c4;
  border-left-color: #ffeb3b;
}

.segment.section-6 {
  background-color: #fce4ec;
  border-left-color: #e91e63;
}

.segment.completed {
  border-left-width: 6px;
  font-weight: 500;
}

.segment.active {
  box-shadow: inset 0 0 0 2px var(--primary-color);
  background-color: rgba(25, 118, 210, 0.1) !important;
}

.section-header {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid currentColor;
  font-weight: bold;
}

.section-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: var(--primary-color);
  color: white;
  border-radius: 50%;
  font-size: 0.875rem;
  font-weight: bold;
  flex-shrink: 0;
}

.section-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.section-name {
  color: var(--primary-color);
  font-size: 1.1rem;
  font-weight: bold;
}

.section-description {
  color: #666;
  font-size: 0.9rem;
  font-weight: normal;
  line-height: 1.3;
}

.progress-toggle-btn {
  margin-right: auto;
  margin-left: 0.5rem;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid #ccc;
  background: white;
  cursor: pointer;
  font-size: 1rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  color: #999;
}

.progress-toggle-btn:hover {
  border-color: #4caf50;
  color: #4caf50;
  transform: scale(1.1);
}

.progress-toggle-btn.completed {
  background: #4caf50;
  border-color: #4caf50;
  color: white;
}

.progress-toggle-btn.completed:hover {
  background: #e53935;
  border-color: #e53935;
}

.segment-text {
  line-height: 1.8;
  font-size: 1.32rem;
}

.commentary-text {
  line-height: 1.7;
  font-size: 1.08rem;
  margin-bottom: 0.5rem;
}

.commentary-text:last-child {
  margin-bottom: 0;
}

/* Dibur hamatchil (opening words) styling */
.commentary-text :deep(.dibur-hamatchil) {
  font-weight: 700;
  color: #1565c0;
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

/* Button Styles */
.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  text-decoration: none;
  display: inline-block;
  text-align: center;
  transition: all 0.2s ease;
}

.btn-primary {
  background: var(--primary-color);
  color: white;
}

.btn-primary:hover {
  background: var(--primary-color-dark);
}

.btn-sm {
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
}

/* Responsive Design */
@media (max-width: 768px) {
  .amud-view {
    padding: 0.5rem;
  }

  .text-panel {
    min-height: 500px;
  }

  .amud-header h1 {
    font-size: 1.5rem;
  }

  .amud-header h2 {
    font-size: 1.2rem;
  }

  .text-controls {
    padding: 0.75rem 1rem;
  }

  .text-content {
    padding: 1rem;
  }

  .amud-navigation {
    grid-template-columns: 1fr;
    gap: 0.5rem;
    text-align: center;
  }

  .nav-prev, .nav-next {
    justify-self: center;
  }

  /* Hide commentary columns on mobile */
  .segment-row {
    grid-template-columns: 1fr;
  }

  .commentary-cell {
    display: none;
  }

  .column-headers {
    display: none;
  }
}

@media (max-width: 480px) {
  .section-number {
    width: 24px;
    height: 24px;
    font-size: 0.8rem;
  }

  .progress-toggle-btn {
    width: 28px;
    height: 28px;
  }
}
</style>