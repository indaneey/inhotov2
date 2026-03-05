// mask.js

class Mask {
  constructor(container, clipCanvasInstance) {
    this.container = container; // Selector or element for the UI container
    this.clipCanvas = clipCanvasInstance; // The canvas used for the clipping path (if different from main canvas)
    this.id = Math.round(Math.random() * 100000);
    this.maskState = {
      enabled: false,
      imageSource: "../assets/imageholder.png", // Default image source
    };

    // Initialize image holder now, outside the event listener
    this.imageHolder = new Image();
    this.imageHolder.src = this.maskState.imageSource;
  }

  _getContainerElement() {
    if (this.container instanceof HTMLElement) {
      return this.container;
    }
    if (typeof this.container === "string") {
      return document.querySelector(this.container);
    }
    return null;
  }

  // HTML Template for the Mask Button, now with Subtitle
  htmlTemplate() {
    const buttonText = this.maskState.enabled
      ? "Remove Mask"
      : "Convert to Mask Element";

    return `
      <div class="mask-controls" id="mask_controls_${this.id}">
        <style>
          .mask-controls {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          /* --- NEW SUBTITLE STYLE --- */
          .mask-subtitle {
              font-size: 0.8em;
              font-weight: 600;
              margin-bottom: 10px;
              color: var(--primary-text-color, #333);
              padding-bottom: 5px;
              border-bottom: 1px solid var(--primary-text-color, #ccc);
          }
          /* -------------------------- */
          .mask-button {
            padding: 10px 15px;
            font-size: 0.9rem;
            font-weight: bold;
            cursor: pointer;
            border: 1px solid var(--primary-color, #ccc);
            border-radius: 4px;
            background-color: var(--secondary-color, #f0f0f0);
            color: var(--primary-text-color, #333);
            width: 100%;
            transition: background-color 0.2s;
          }
         
          .mask-button.active {
             background-color: var(--warning-color, #e74c3c); 
             color: white;
          }
        </style>
        
        <button id="maskActionButton_${this.id}" class="mask-button">
          ${buttonText}
        </button>
        
      </div>
    `;
  }

  render() {
    const containerElement = this._getContainerElement();
    if (!containerElement) {
      console.error(`Container not found or invalid: ${this.container}`);
      return;
    }
    containerElement.innerHTML = this.htmlTemplate();
    this.init();
  }

  init() {
    const containerElement = this._getContainerElement();
    if (!containerElement) return;

    const maskContainer = containerElement.querySelector(
      `#mask_controls_${this.id}`
    );
    if (!maskContainer) return;

    const actionButton = maskContainer.querySelector(
      `#maskActionButton_${this.id}`
    );

    // Button Click Handler
    actionButton.addEventListener("click", () => {
      const newState = !this.maskState.enabled;
      this.maskState.enabled = newState;

      this._applyMaskToggle(newState);
      this._updateButtonUI(actionButton);
    });

    this.syncUI();
  }

  // Helper to update the button text and appearance
  _updateButtonUI(buttonElement) {
    if (!buttonElement) {
      buttonElement = this._getContainerElement().querySelector(
        `#maskActionButton_${this.id}`
      );
      if (!buttonElement) return;
    }

    if (this.maskState.enabled) {
      buttonElement.textContent = "Remove Mask";
      buttonElement.classList.add("active");
    } else {
      buttonElement.textContent = "Convert to Mask Element";
      buttonElement.classList.remove("active");
    }
  }

  // Core logic to apply or remove the mask
  _applyMaskToggle(enabled) {
    const active_item = canvas.getActiveObject();

    if (!active_item) {
      console.warn("No active object selected for masking.");
      return;
    }

    if (enabled) {
      if (typeof window.clipPathImage !== "function") {
        console.error(
          "Window function 'clipPathImage' is not defined. Cannot apply mask."
        );
        return;
      }

      const imageplaceholder = new fabric.Image(this.imageHolder);

      window.clipPathImage(canvas, clip_canvas, imageplaceholder, active_item, {
        active: true,
        target: imageplaceholder,
      });
    } else {
      if (typeof window.unclipPathImage === "function") {
        window.unclipPathImage(canvas, active_item);
      } else {
        active_item.set({ clipPath: undefined });
        canvas.renderAll();
      }
    }
  }

  // Sync UI state from the active Fabric object
  syncUI() {
    const active_item = canvas.getActiveObject();
    const containerElement = this._getContainerElement();

    if (!containerElement) return;

    const isMasked = active_item && active_item.clipPath;

    this.maskState.enabled = isMasked;

    const actionButton = containerElement.querySelector(
      `#maskActionButton_${this.id}`
    );
    if (actionButton) {
      this._updateButtonUI(actionButton);
    }
  }
}

export default Mask;
