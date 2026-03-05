// border.js
import "../jscolor.min.js";
import Pickr from "../pickr.min.js";

class Border {
  constructor(container) {
    this.container = container;
    this.id = Math.round(Math.random() * 100000);
    this.borderState = {
      enabled: false,
      color: "#000000FF", // Default color (HEXA)
      width: 2.0, // Default width (float)
      lastActiveWidth: 2.0, // Store last width (float)
    };
    this.colorPickerElement = null;
  }

  _getContainerElement() {
    if (this.container instanceof HTMLElement) {
      return this.container;
    }
    if (typeof this.container === "string") {
      return document.querySelector(this.container);
    }
    return null;
  } // HTML Template (Omitting for brevity; assumed identical)

  htmlTemplate() {
    return `
      <div class="border-controls" id="border_controls_${this.id}">
        <style>
          /* ... (Styles omitted for brevity) ... */
          @import url("../css/custom_css/nano.min.css");
        </style>

        <div class="border-dynamic-controls">
            
            <div class="enable-button-container hide-center-button" id="enableButtonContainer_${
              this.id
            }">
                <button class="enable-button-center" id="enableBorderCenter_${
                  this.id
                }">
                    Enable Border
                </button>
            </div>

            <div class="consolidated-panel-container hide-full-ui" id="consolidatedPanelContainer_${
              this.id
            }">
                
                <div class="compact-toggle-group">
                    <span for="borderEnabledCompact_${
                      this.id
                    }">Border Enabled</span>
                    <input type="checkbox" id="borderEnabledCompact_${
                      this.id
                    }" class="border-enabled-toggle" ${
      this.borderState.enabled ? "checked" : ""
    }>
                </div>

                <div class="consolidated-controls-panel">
                    
                    <div class="control-group">
                        <label>Color:</label>
                        <div class="color_picker border-color-picker">
                            </div>
                    </div>

                    <div class="control-group">
                        <label for="borderWidthRange_${this.id}">Width:</label>
                        <input type="range" id="borderWidthRange_${
                          this.id
                        }" class="border-width-range"
                                 min="0.1" max="20" value="${
                                   this.borderState.width
                                 }" step="0.1">
                        <span class="range-value" id="borderWidthValue_${
                          this.id
                        }">${this.borderState.width.toFixed(1)}</span>
                    </div>

                </div>

            </div>
        </div>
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

    const borderContainer = containerElement.querySelector(
      `#border_controls_${this.id}`
    );
    if (!borderContainer) return; // UI Element references

    const enableButtonCenter = borderContainer.querySelector(
      `#enableBorderCenter_${this.id}`
    );
    const enableButtonContainer = borderContainer.querySelector(
      `#enableButtonContainer_${this.id}`
    );
    const enabledToggleCompact = borderContainer.querySelector(
      `#borderEnabledCompact_${this.id}`
    );
    const consolidatedPanelContainer = borderContainer.querySelector(
      `#consolidatedPanelContainer_${this.id}`
    );
    const widthRange = borderContainer.querySelector(
      `#borderWidthRange_${this.id}`
    );
    const widthValueSpan = borderContainer.querySelector(
      `#borderWidthValue_${this.id}`
    ); // ------------------------------------ // 1. Initialize Pickr // ------------------------------------

    this.colorPickerElement = Pickr.create({
      el: borderContainer.querySelector(".border-color-picker"),
      theme: "nano",
      comparison: false,
      default: this.borderState.color,
      swatches: [
        "rgba(244, 67, 54, 1)",
        "rgba(33, 150, 243, 0.75)",
        "rgba(0, 150, 136, 0.75)",
        "rgba(255, 193, 7, 1)",
      ],
      components: {
        preview: true,
        hue: true,
        opacity: true,
        interaction: { hex: true, rgba: true, input: true },
      },
    });

    this.colorPickerElement.on("change", (color) => {
      this.borderState.color = color.toHEXA().toString();
      this.applyBorderToActiveObject();
    }); // ------------------------------------ // 2. Initialize Toggles and Sliders // ------------------------------------

    const handleToggle = (enabled) => {
      this.borderState.enabled = enabled;

      if (enabled) {
        // Restore width, ensuring minimum 0.1
        this.borderState.width = Math.max(
          0.1,
          this.borderState.lastActiveWidth
        );
        enabledToggleCompact.checked = true;
      } else {
        if (parseFloat(widthRange.value) > 0.1) {
          this.borderState.lastActiveWidth = parseFloat(widthRange.value);
        }
        this.borderState.width = 0;
        enabledToggleCompact.checked = false;
      }

      this._updateUIVisibility(
        this.borderState.enabled,
        enableButtonContainer,
        consolidatedPanelContainer
      );
      this.applyBorderToActiveObject();
    }; // Central Button Click (Enables border)

    enableButtonCenter.addEventListener("click", () => handleToggle(true)); // Compact Toggle Change (Enables/Disables border)

    enabledToggleCompact.addEventListener("change", (e) =>
      handleToggle(e.target.checked)
    ); // Width Slider

    widthRange.addEventListener("input", (e) => {
      // Use parseFloat for step="0.1"
      this.borderState.width = parseFloat(e.target.value);
      this.borderState.lastActiveWidth = this.borderState.width; // Display only one decimal place
      widthValueSpan.textContent = this.borderState.width.toFixed(1);
      this.applyBorderToActiveObject();
    });
    // Ensure initial display uses one decimal place
    widthValueSpan.textContent = this.borderState.width.toFixed(1); // Initial visibility check (in case object is selected on load)

    this._updateUIVisibility(
      this.borderState.enabled,
      enableButtonContainer,
      consolidatedPanelContainer
    );
  } // Applies all current border state properties to the active object (same logic)

  applyBorderToActiveObject() {
    const element = canvas.getActiveObject();

    if (element && element.set) {
      // Ensure width is a float for comparison
      const currentWidth = parseFloat(this.borderState.width);
      if (!this.borderState.enabled || currentWidth < 0.1) {
        element.set({
          stroke: null, // Explicitly remove color
          strokeWidth: 0, // Explicitly remove width
        });
        this.borderState.enabled = false;
      } else {
        element.set({
          stroke: this.borderState.color,
          strokeWidth: currentWidth, // Ensure we use the float value
          dirty: true,
        });
      }

      // >>> AGGRESSIVE RECALCULATION FOR GROUPS AND SVGS <<<
      if (
        element.isType("group") ||
        element.isType("activeSelection") ||
        element.isType("path")
      ) {
        // This forces the group to re-read its components and redraw the bounding box.
        element.setCoords();
        element.set("dirty", true);
      }

      canvas.renderAll();
    }
  } // Updates the visibility of the UI based on the enabled state (modified element name)

  _updateUIVisibility(
    enabled,
    enableButtonContainer,
    consolidatedPanelContainer
  ) {
    if (enabled) {
      consolidatedPanelContainer.classList.remove("hide-full-ui");
      consolidatedPanelContainer.classList.add("show-full-ui");
      enableButtonContainer.classList.remove("show-center-button");
      enableButtonContainer.classList.add("hide-center-button");
    } else {
      consolidatedPanelContainer.classList.remove("show-full-ui");
      consolidatedPanelContainer.classList.add("hide-full-ui");
      enableButtonContainer.classList.remove("hide-center-button");
      enableButtonContainer.classList.add("show-center-button");
    }
  } // Utility method to sync UI from active object state (modified element name)

  syncUI() {
    const element = canvas.getActiveObject();
    const containerElement = this._getContainerElement();
    if (!containerElement) return;

    const borderContainer = containerElement.querySelector(
      `#border_controls_${this.id}`
    );
    if (!borderContainer) return;

    const enableButtonContainer = borderContainer.querySelector(
      `#enableButtonContainer_${this.id}`
    );
    const enabledToggleCompact = borderContainer.querySelector(
      `#borderEnabledCompact_${this.id}`
    );
    const consolidatedPanelContainer = borderContainer.querySelector(
      `#consolidatedPanelContainer_${this.id}`
    );
    const widthRange = borderContainer.querySelector(
      `#borderWidthRange_${this.id}`
    );
    const widthValueSpan = borderContainer.querySelector(
      `#borderWidthValue_${this.id}`
    );

    if (element) {
      const stroke = element.stroke;
      const strokeWidth = element.strokeWidth || 0;

      const isEnabled = strokeWidth > 0 && stroke !== null;

      this.borderState.enabled = isEnabled;
      this.borderState.width = strokeWidth;

      if (stroke) {
        this.borderState.color = stroke;

        this.borderState.lastActiveWidth =
          strokeWidth > 0.1 ? strokeWidth : this.borderState.lastActiveWidth;
      } // Update UI elements

      if (enabledToggleCompact) enabledToggleCompact.checked = isEnabled;

      if (this.colorPickerElement) {
        this.colorPickerElement.setColor(this.borderState.color);
      }

      const displayWidth = this.borderState.enabled
        ? this.borderState.width
        : this.borderState.lastActiveWidth; // Display logic: use toFixed(1) for consistent decimal display

      if (widthRange) widthRange.value = displayWidth;
      if (widthValueSpan) widthValueSpan.textContent = displayWidth.toFixed(1);

      this._updateUIVisibility(
        isEnabled,
        enableButtonContainer,
        consolidatedPanelContainer
      );
    } else {
      // Reset UI if no object is selected - Show the big 'Enable' button
      this.borderState.enabled = false;
      if (enabledToggleCompact) enabledToggleCompact.checked = false;
      if (this.colorPickerElement) {
        this.colorPickerElement.setColor(this.borderState.color);
      }
      const displayWidth = this.borderState.lastActiveWidth;
      if (widthRange) widthRange.value = displayWidth;
      if (widthValueSpan) widthValueSpan.textContent = displayWidth.toFixed(1);

      this._updateUIVisibility(
        false,
        enableButtonContainer,
        consolidatedPanelContainer
      );
    }
  }
}

export default Border;
