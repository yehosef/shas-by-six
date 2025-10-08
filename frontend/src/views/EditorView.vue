<template>
  <div class="editor-view">
    <div class="editor-header">
      <h1>Section Editor</h1>
      <p class="subtitle">Create and manage the 6 sections for each amud</p>
    </div>
    
    <!-- Amud Selection -->
    <AmudSelector 
      @amud-loaded="onAmudLoaded"
      @loading-change="onLoadingChange"
    />
    
    <!-- Main Editor Interface -->
    <div v-if="selectedAmud" class="editor-container">
      <!-- Visual Editor Layout -->
      <div class="visual-editor-layout">
        <VisualTextEditor
          :amud="selectedAmud"
          @sections-changed="onSectionsChanged"
        />
      </div>

      <!-- Legacy Form Editor (Hidden by default, can be toggled) -->
      <div v-if="showLegacyEditor" class="legacy-editor-layout">
        <!-- Desktop Layout -->
        <div class="desktop-layout">
          <div class="text-panel">
            <TextDisplay :amud="selectedAmud" />
          </div>

          <div class="editor-panel">
            <SectionManager
              :amud="selectedAmud"
              @sections-changed="onSectionsChanged"
            />
          </div>
        </div>

        <!-- Mobile Layout -->
        <div class="mobile-layout">
          <div class="mobile-tabs">
            <button
              class="tab-button"
              :class="{ active: activeTab === 'editor' }"
              @click="activeTab = 'editor'"
            >
              Editor
            </button>
            <button
              class="tab-button"
              :class="{ active: activeTab === 'text' }"
              @click="activeTab = 'text'"
            >
              Text
            </button>
          </div>

          <div v-if="activeTab === 'editor'" class="mobile-tab-content">
            <SectionManager
              :amud="selectedAmud"
              @sections-changed="onSectionsChanged"
            />
          </div>

          <div v-if="activeTab === 'text'" class="mobile-tab-content">
            <TextDisplay :amud="selectedAmud" />
          </div>
        </div>
      </div>

      <!-- Editor Mode Toggle -->
      <div class="editor-mode-toggle">
        <button
          class="toggle-btn"
          :class="{ active: !showLegacyEditor }"
          @click="showLegacyEditor = false"
        >
          Visual Editor
        </button>
        <button
          class="toggle-btn"
          :class="{ active: showLegacyEditor }"
          @click="showLegacyEditor = true"
        >
          Form Editor
        </button>
      </div>
    </div>
    
    <!-- Loading State -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-content">
        <div class="spinner"></div>
        <p>Loading...</p>
      </div>
    </div>
    
    <!-- Welcome Message -->
    <div v-if="!selectedAmud && !loading" class="welcome-message">
      <div class="welcome-content">
        <h2>Welcome to the Section Editor</h2>
        <p>Use this tool to create and manage the 6 sections for each amud in the Talmud.</p>
        <div class="instructions">
          <h3>How it works:</h3>
          <ol>
            <li>Select a masechet, daf number, and side (a or b) above</li>
            <li>Click "Load Amud" to view the text and existing sections</li>
            <li>Create or edit the 6 sections using the forms on the right</li>
            <li>Each section can span across amud boundaries if needed</li>
            <li>Save your changes to make them available to students</li>
          </ol>
        </div>
        <div class="features">
          <h3>Features:</h3>
          <ul>
            <li>✓ Hebrew text display with Rashi and Tosfos</li>
            <li>✓ Exactly 6 sections per amud (strict requirement)</li>
            <li>✓ Cross-amud boundary support</li>
            <li>✓ Individual section saving and editing</li>
            <li>✓ Mobile-responsive interface</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onBeforeUnmount } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import AmudSelector from '../components/AmudSelector.vue';
import TextDisplay from '../components/TextDisplay.vue';
import SectionManager from '../components/SectionManager.vue';
import VisualTextEditor from '../components/VisualTextEditor.vue';

export default {
  name: 'EditorView',
  components: {
    AmudSelector,
    TextDisplay,
    SectionManager,
    VisualTextEditor
  },
  setup() {
    const selectedAmud = ref(null);
    const loading = ref(false);
    const activeTab = ref('editor');
    const hasUnsavedChanges = ref(false);
    const showLegacyEditor = ref(false);
    
    const onAmudLoaded = (amud) => {
      selectedAmud.value = amud;
      if (amud) {
        // Reset to editor tab on mobile when new amud is loaded
        activeTab.value = 'editor';
      }
    };
    
    const onLoadingChange = (isLoading) => {
      loading.value = isLoading;
    };
    
    const onSectionsChanged = () => {
      // Reload amud data to get updated sections
      // This could be optimized to only update the sections
      hasUnsavedChanges.value = false;
    };
    
    // Navigation guard to warn about unsaved changes
    onBeforeRouteLeave((to, from, next) => {
      if (hasUnsavedChanges.value) {
        const answer = window.confirm(
          'You have unsaved changes. Are you sure you want to leave this page?'
        );
        if (answer) {
          next();
        } else {
          next(false);
        }
      } else {
        next();
      }
    });
    
    // Cleanup on component unmount
    onBeforeUnmount(() => {
      // Any cleanup needed
    });
    
    return {
      selectedAmud,
      loading,
      activeTab,
      showLegacyEditor,
      onAmudLoaded,
      onLoadingChange,
      onSectionsChanged
    };
  }
};
</script>

<style scoped>
.editor-view {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.editor-header {
  text-align: center;
  margin-bottom: 2rem;
}

.editor-header h1 {
  color: var(--primary-color);
  margin: 0 0 0.5rem 0;
  font-size: 2.5rem;
}

.subtitle {
  color: #666;
  font-size: 1.1rem;
  margin: 0;
}

.editor-container {
  margin-top: 2rem;
  position: relative;
}

/* Visual Editor Layout */
.visual-editor-layout {
  height: 800px;
  overflow: hidden;
}

/* Legacy Editor Layout */
.legacy-editor-layout {
  height: 800px;
  overflow: hidden;
}

/* Editor Mode Toggle */
.editor-mode-toggle {
  position: absolute;
  top: -3rem;
  right: 0;
  display: flex;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.toggle-btn {
  padding: 0.5rem 1rem;
  background: white;
  border: none;
  cursor: pointer;
  font-size: 0.875rem;
  color: #666;
  transition: all 0.2s ease;
  border-right: 1px solid var(--border-color);
}

.toggle-btn:last-child {
  border-right: none;
}

.toggle-btn:hover {
  background: var(--light-bg);
  color: var(--primary-color);
}

.toggle-btn.active {
  background: var(--primary-color);
  color: white;
  font-weight: bold;
}

/* Desktop Layout */
.desktop-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  min-height: 800px;
}

.text-panel,
.editor-panel {
  display: flex;
  flex-direction: column;
}

/* Mobile Layout */
.mobile-layout {
  display: none;
}

.mobile-tabs {
  display: flex;
  border-bottom: 2px solid var(--border-color);
  margin-bottom: 2rem;
}

.tab-button {
  flex: 1;
  padding: 1rem;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  color: #666;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  transition: all 0.2s ease;
}

.tab-button.active {
  color: var(--primary-color);
  border-bottom-color: var(--primary-color);
  background: var(--light-bg);
}

.tab-button:hover {
  background: var(--hover-bg);
}

.mobile-tab-content {
  min-height: 600px;
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-content {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Welcome Message */
.welcome-message {
  margin-top: 3rem;
  background: var(--light-bg);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 3rem;
}

.welcome-content {
  max-width: 800px;
  margin: 0 auto;
}

.welcome-content h2 {
  color: var(--primary-color);
  margin-bottom: 1rem;
}

.welcome-content p {
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 2rem;
}

.instructions,
.features {
  margin-bottom: 2rem;
}

.instructions h3,
.features h3 {
  color: var(--secondary-color);
  margin-bottom: 1rem;
}

.instructions ol {
  text-align: left;
  color: #555;
  line-height: 1.6;
}

.features ul {
  text-align: left;
  color: #555;
  line-height: 1.6;
  list-style: none;
  padding: 0;
}

.features li {
  margin-bottom: 0.5rem;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .desktop-layout {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

@media (max-width: 768px) {
  .editor-view {
    padding: 1rem;
  }
  
  .editor-header h1 {
    font-size: 2rem;
  }
  
  .subtitle {
    font-size: 1rem;
  }
  
  .desktop-layout {
    display: none;
  }
  
  .mobile-layout {
    display: block;
  }
  
  .welcome-message {
    padding: 2rem;
  }
  
  .welcome-content {
    text-align: left;
  }
  
  .instructions ol,
  .features ul {
    padding-left: 1.5rem;
  }
}

@media (max-width: 480px) {
  .editor-view {
    padding: 0.5rem;
  }
  
  .editor-header {
    margin-bottom: 1rem;
  }
  
  .welcome-message {
    padding: 1.5rem;
  }
}
</style>