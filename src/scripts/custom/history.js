/**
 * History Manager for Canvas Undo/Redo
 * Stores canvas states and allows undoing/redoing changes
 */

import { toast, alert } from "./dialogs";

(function() {
  // Configuration
  const MAX_HISTORY_STATES = 50;
  const DEBOUNCE_DELAY = 300; // ms to wait before saving state
  
  // State
  let historyStates = [];
  let currentIndex = -1;
  let isUndoRedo = false; // Flag to prevent saving during undo/redo
  let debounceTimer = null;
  let isInitialized = false;
  
  /**
   * History Manager object exposed globally
   */
  window.HistoryManager = {
    /**
     * Initialize history manager and set up event listeners
     */
    init() {
      if (isInitialized) return;
      
      // Wait for canvas to be ready
      if (!window.canvas) {
        setTimeout(() => this.init(), 100);
        return;
      }
      
      // Save initial state
      this.saveState();
      
      // Listen for object modifications
      canvas.on('object:modified', () => this.onCanvasChange());
      canvas.on('object:added', () => this.onCanvasChange());
      canvas.on('object:removed', () => this.onCanvasChange());
      
      // Set up button click listeners
      const undoBtn = document.getElementById('undo-btn');
      const redoBtn = document.getElementById('redo-btn');
      
      if (undoBtn) {
        undoBtn.addEventListener('click', () => this.undo());
      }
      if (redoBtn) {
        redoBtn.addEventListener('click', () => this.redo());
      }
      
      // Set up keyboard shortcuts
      document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Z = Undo
        if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          this.undo();
        }
        // Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y = Redo
        if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
          e.preventDefault();
          this.redo();
        }
      });
      
      // Update button states
      this.updateButtons();
      
      isInitialized = true;
    },
    
    /**
     * Handle canvas changes with debouncing
     */
    onCanvasChange() {
      if (isUndoRedo) return;
      
      // Debounce to avoid saving too frequently
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        this.saveState();
      }, DEBOUNCE_DELAY);
    },
    
    /**
     * Save current canvas state to history
     */
    saveState() {
      if (isUndoRedo) return;
      if (!canvas) return;
      
      try {
        // Get canvas JSON
        const state = JSON.stringify(canvas.toJSON([
         'lockMovementX', 'lockMovementY', 'lockRotation', 'lockScalingX', 'lockScalingY', 'lockUniScaling', 'selectable', 'perPixelTargetFind', 'allowTouchScrolling', 'clipData', 'fromSVG', 'maxTextChars', 'isEditable', 'src'
        ]));
        
        // Remove any future states if we're not at the end
        if (currentIndex < historyStates.length - 1) {
          historyStates = historyStates.slice(0, currentIndex + 1);
        }
        
        // Add new state
        historyStates.push(state);
        
        // Limit history size
        if (historyStates.length > MAX_HISTORY_STATES) {
          historyStates.shift();
        } else {
          currentIndex++;
        }
        
        // Update UI buttons
        this.updateButtons();
      } catch (error) {
        console.error('Failed to save history state:', error);
      }
    },
    
    /**
     * Undo to previous state
     */
    undo() {
      if (currentIndex <= 0) {
        toast?.('Nothing to undo');
        return;
      }
      
      isUndoRedo = true;
      currentIndex--;
      
      this.loadState(historyStates[currentIndex], () => {
        isUndoRedo = false;
        this.updateButtons();
        toast?.('Undo');
      });
    },
    
    /**
     * Redo to next state
     */
    redo() {
      if (currentIndex >= historyStates.length - 1) {
        toast?.('Nothing to redo');
        return;
      }
      
      isUndoRedo = true;
      currentIndex++;
      
      this.loadState(historyStates[currentIndex], () => {
        isUndoRedo = false;
        this.updateButtons();
        toast?.('Redo');
      });
    },
    
    /**
     * Load a state onto the canvas
     */
    loadState(stateJson, callback) {
      if (!canvas || !stateJson) return;
      
      try {
        const state = JSON.parse(stateJson);
        canvas.loadFromJSON(state, () => {
          canvas.renderAll();
          if (callback) callback();
        });
      } catch (error) {
        console.error('Failed to load history state:', error);
        isUndoRedo = false;
      }
    },
    
    /**
     * Clear all history (call when canvas is cleared)
     */
    clear() {
      historyStates = [];
      currentIndex = -1;
      this.updateButtons();
      
      // Save initial empty state
      setTimeout(() => {
        this.saveState();
      }, 100);
      
    },
    
    /**
     * Update undo/redo button states
     */
    updateButtons() {
      const undoBtn = document.querySelector('.undo-btn, #undo-btn, [data-action="undo"]');
      const redoBtn = document.querySelector('.redo-btn, #redo-btn, [data-action="redo"]');
      
      if (undoBtn) {
        undoBtn.disabled = currentIndex <= 0;
        undoBtn.classList.toggle('disabled', currentIndex <= 0);
      }
      
      if (redoBtn) {
        redoBtn.disabled = currentIndex >= historyStates.length - 1;
        redoBtn.classList.toggle('disabled', currentIndex >= historyStates.length - 1);
      }
    },
    
    /**
     * Check if undo is available
     */
    canUndo() {
      return currentIndex > 0;
    },
    
    /**
     * Check if redo is available
     */
    canRedo() {
      return currentIndex < historyStates.length - 1;
    },
    
    /**
     * Get current history info (for debugging)
     */
    getInfo() {
      return {
        totalStates: historyStates.length,
        currentIndex: currentIndex,
        canUndo: this.canUndo(),
        canRedo: this.canRedo()
      };
    }
  };
  
  // Auto-initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => window.HistoryManager.init(), 500);
    });
  } else {
    setTimeout(() => window.HistoryManager.init(), 500);
  }
})();
