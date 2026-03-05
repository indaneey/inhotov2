// gradient.js
import "../jscolor.min.js";
import Pickr from "../pickr.min.js";

class Gradient {
  constructor(container) {
    this.container = container;
    this.id = Math.round(Math.random() * 100000);
    this.grapickInstance = null;
    this.activeGradientData = null;
    this.gradientState = {
      enabled: false,
      type: "linear",
      coords: { x1: 0, y1: 0, x2: 1, y2: 0 }, // Default linear horizontal
      colorStops: [
        { offset: 0, color: "red" },
        { offset: 1, color: "blue" },
      ],
    };
    this.lastActiveState = { ...this.gradientState };

    // Define standard radial coordinates for easy switching
    this.RADIAL_COORDS = { x1: 0.5, y1: 0.5, r1: 0, x2: 0.5, y2: 0.5, r2: 0.5 };
    this.LINEAR_COORDS = { x1: 0, y1: 0, x2: 1, y2: 0 }; // Default linear horizontal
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

  // Helper to create a fabric.Gradient instance
  _createFabricGradient() {
    // Fabric.js handles the necessary coord properties based on the 'type'.
    // We pass the full coords object and let Fabric ignore the radial/linear extras.
    return new fabric.Gradient({
      type: this.gradientState.type,
      gradientUnits: "percentage",
      coords: this.gradientState.coords,
      colorStops: this.gradientState.colorStops,
    });
  }

  // UPDATED: Checks if the active object is capable of having a fill.
  _isFillableObject(element) {
    if (!element) return false;
    return !!element.set;
  }

  // HTML Template (same as before)
  htmlTemplate() {
    return `
      <div class="gradient-controls" id="gradient_controls_${this.id}">
        <style>
          @import url("../css/grapick.min.css");
          @import url("../css/custom_css/nano.min.css");
          .pickr button {
            width: 30px !important;
            height: 30px !important;
          }
          .gradient-controls {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .control-group {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 5px;
          }
          .gradient_wrapper {
              height: auto;  
              width: 100%;
              border: 1px solid var(--primary-text-color, #ccc);
              border-radius: 4px;
              margin-bottom: 15px;
          }
          
          .enable-button-container { display: flex; justify-content: center; align-items: center; padding: 20px 0; width: 100%; }
          .enable-button-center { padding: 9px 20px; font-size: .9rem; font-weight: bold; cursor: pointer; background-color: var(--primary-color, #3498db); color: var(--primary-text-color, #fff); border: none; border-radius: 5px; }
          .compact-toggle-group { display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; border-bottom: 1px solid #eee; }

          .tabbed-controls-container { margin-top: 10px; }
          .gradient-tabs { display: flex; border-bottom: 0.5px solid var(--primary-text-color, #ccc); margin-bottom: 10px; }
          .gradient-tab-button { padding: 8px 15px; cursor: pointer; background: none; border: none; position: relative; font-size: 0.8rem; font-weight: bold; color: var(--primary-text-color, #333); transition: color 0.2s; }
          .gradient-tab-button.active { color: var(--success-color, #3498db); }
          .gradient-tab-button.active::after { content: ''; position: absolute; bottom: -2.7px; left: 50%; transform: translateX(-50%); width: 6px; height: 6px; background-color: var(--primary-text-color, #3498db); border-radius: 50%; }
          .gradient-tab-content { padding: 5px 0; display: none; }
          .gradient-tab-content.active { display: block; }
          
          .show-full-ui { display: flex !important; flex-direction: column; }
          .hide-full-ui { display: none !important; }
          .show-center-button { display: flex !important; }
          .hide-center-button { display: none !important; }
        </style>

        <div class="dynamic-controls">
            
            <div class="enable-button-container hide-center-button" id="enableButtonContainer_${
              this.id
            }">
                <button class="enable-button-center" id="enableGradientCenter_${
                  this.id
                }">
                    Enable Gradient
                </button>
            </div>

            <div class="tabbed-controls-container hide-full-ui" id="tabbedControlsContainer_${
              this.id
            }">
                
                <div class="compact-toggle-group">
                    <span for="gradientEnabledCompact_${
                      this.id
                    }">Gradient Enabled</span>
                    <input type="checkbox" id="gradientEnabledCompact_${
                      this.id
                    }" class="gradient-enabled-toggle" ${
      this.gradientState.enabled ? "checked" : ""
    }>
                </div>

                <div class="gradient-tabs">
                    <button class="gradient-tab-button active" data-tab="stops">Color Stops</button>
                    <button class="gradient-tab-button" data-tab="type">Type & Direction</button>
                </div>

                <div class="gradient-tab-content active" data-content="stops">
                    <div class="gradient_wrapper" id="gradientWrapper_${
                      this.id
                    }">
                    </div>
                </div>

                <div class="gradient-tab-content" data-content="type">
                    <div class="control-group">
                        <label for="gradientType_${
                          this.id
                        }">Gradient Type:</label>
                        <select id="gradientType_${this.id}">
                            <option value="linear">Linear</option>
                            <option value="radial">Radial</option>
                        </select>
                    </div>

                    <div id="linearCoordsGroup_${
                      this.id
                    }" class="control-group">
                        <label for="linearDirection_${
                          this.id
                        }">Direction:</label>
                        <select id="linearDirection_${this.id}">
                            <option value="0,0,1,0">Left to Right</option>
                            <option value="0,1,0,0">Bottom to Top</option>
                            <option value="0,0,0,1">Top to Bottom</option>
                            <option value="0,0,1,1">Diagonal TL-BR</option>
                        </select>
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

    const gradientContainer = containerElement.querySelector(
      `#gradient_controls_${this.id}`
    );
    if (!gradientContainer) return;

    // Element References
    const enableButtonCenter = gradientContainer.querySelector(
      `#enableGradientCenter_${this.id}`
    );
    const enableButtonContainer = gradientContainer.querySelector(
      `#enableButtonContainer_${this.id}`
    );
    const enabledToggleCompact = gradientContainer.querySelector(
      `#gradientEnabledCompact_${this.id}`
    );
    const tabbedControlsContainer = gradientContainer.querySelector(
      `#tabbedControlsContainer_${this.id}`
    );
    const gradientWrapper = gradientContainer.querySelector(
      `#gradientWrapper_${this.id}`
    );
    const gradientTypeSelect = gradientContainer.querySelector(
      `#gradientType_${this.id}`
    );
    const linearDirectionSelect = gradientContainer.querySelector(
      `#linearDirection_${this.id}`
    );

    // ------------------------------------
    // 1. Initialize Grapick
    // ------------------------------------
    if (typeof Grapick === "undefined" || typeof $ === "undefined") {
      console.error(
        "Grapick and/or jQuery libraries are not defined. Cannot initialize gradient editor."
      );
      return;
    }

    this.grapickInstance = new Grapick({
      el: gradientWrapper,
      colorEl: '<input id="colorpicker"/>',
    });

    // Set initial stops
    this.gradientState.colorStops.forEach((stop) => {
      this.grapickInstance.addHandler(stop.offset * 100, stop.color);
    });

    this._setupGrapickColorPicker();
    this._setupGrapickChangeListener();

    // ------------------------------------
    // 2. Initialize Toggles and Selects
    // ------------------------------------

    // Gradient Type/Direction setup
    gradientTypeSelect.value = this.gradientState.type;
    linearDirectionSelect.value = Object.values(this.gradientState.coords).join(
      ","
    );
    // Initial visibility check for linear coords group
    gradientContainer.querySelector(
      `#linearCoordsGroup_${this.id}`
    ).style.display = this.gradientState.type === "linear" ? "flex" : "none";

    // Type change handler
    gradientTypeSelect.addEventListener("change", (e) => {
      this.gradientState.type = e.target.value;

      // >>> FIX START: Reset coords based on type <<<
      if (this.gradientState.type === "radial") {
        // Use radial coordinates (x1, y1, r1, x2, y2, r2)
        this.gradientState.coords = this.RADIAL_COORDS;
      } else {
        // Use linear coordinates (x1, y1, x2, y2)
        this.gradientState.coords = this.LINEAR_COORDS;
        // Also reset the direction selector to the default linear state
        linearDirectionSelect.value = Object.values(this.LINEAR_COORDS).join(
          ","
        );
      }
      // >>> FIX END <<<

      this.applyGradientToActiveObject();

      const coordsGroup = gradientContainer.querySelector(
        `#linearCoordsGroup_${this.id}`
      );
      // Toggle linear direction controls visibility
      coordsGroup.style.display =
        this.gradientState.type === "linear" ? "flex" : "none";
    });

    // Direction change handler (Only affects linear type)
    linearDirectionSelect.addEventListener("change", (e) => {
      if (this.gradientState.type === "linear") {
        const [x1, y1, x2, y2] = e.target.value
          .split(",")
          .map((v) => parseFloat(v));
        this.gradientState.coords = { x1, y1, x2, y2 };
        this.applyGradientToActiveObject();
      }
    });

    // Enable/Disable Toggle Logic
    const handleToggle = (enabled) => {
      this.gradientState.enabled = enabled;

      if (enabled) {
        this.gradientState = { ...this.lastActiveState, enabled: true };
        enabledToggleCompact.checked = true;
      } else {
        this.lastActiveState = { ...this.gradientState };
        this.gradientState.enabled = false;
      }

      this._updateUIVisibility(
        this.gradientState.enabled,
        enableButtonContainer,
        tabbedControlsContainer
      );
      this.applyGradientToActiveObject();
    };

    enableButtonCenter.addEventListener("click", () => handleToggle(true));
    enabledToggleCompact.addEventListener("change", (e) =>
      handleToggle(e.target.checked)
    );

    // ------------------------------------
    // 3. Tab Navigation
    // ------------------------------------
    this._setupTabNavigation(gradientContainer);

    this._updateUIVisibility(
      this.gradientState.enabled,
      enableButtonContainer,
      tabbedControlsContainer
    );
  }

  _setupGrapickColorPicker() {
    const gp = this.grapickInstance;

    gp.setColorPicker((handler) => {
      const el = handler.getEl().querySelector("#colorpicker");
      const $el = $(el);

      const pickrInstance = Pickr.create({
        el: $el[0],
        theme: "nano",
        comparison: false,
        default: handler.getColor(),
        swatches: [
          "rgba(244, 67, 54, 1)",
          "rgba(33, 150, 243, 0.75)",
          "rgba(0, 150, 136, 0.75)",
          "rgba(255, 193, 7, 1)",
        ],
        components: {
          preview: true,
          opacity: true,
          hue: true,
          interaction: { hex: true, rgba: true, input: true },
        },
      }).on("change", (color) => {
        handler.setColor(color.toHEXA().toString());
      });

      return pickrInstance;
    });
  }

  _setupGrapickChangeListener() {
    this.grapickInstance.on("change", async () => {
      const gp = this.grapickInstance;
      const active_item = canvas.getActiveObject();

      if (!this._isFillableObject(active_item)) return;

      // 1. Update colorStops in state from Grapick handlers
      let handlers = await gp.getHandlers();
      this.gradientState.colorStops = handlers.map((handler) => ({
        offset: handler.position / 100,
        color: handler.getColor()?.toString(),
      }));

      // 2. Apply the gradient
      this.applyGradientToActiveObject(active_item);
    });
  }

  _setupTabNavigation(container) {
    const tabButtons = container.querySelectorAll(".gradient-tab-button");
    const tabContents = container.querySelectorAll(".gradient-tab-content");

    tabButtons.forEach((button) => {
      button.addEventListener("click", (e) => {
        const tabName = e.target.getAttribute("data-tab");

        tabButtons.forEach((btn) => btn.classList.remove("active"));
        tabContents.forEach((content) => content.classList.remove("active"));

        e.target.classList.add("active");
        container
          .querySelector(`[data-content="${tabName}"]`)
          .classList.add("active");
      });
    });
  }

  applyGradientToActiveObject(element = canvas.getActiveObject()) {
    if (!this._isFillableObject(element)) return;

    if (!this.gradientState.enabled) {
      element.set("fill", "black").setCoords();
      this.activeGradientData = null;
    } else {
      // Create the fabric.Gradient instance based on current state
      this.activeGradientData = this._createFabricGradient();

      element.set("fill", this.activeGradientData).setCoords();

      // Recalculate size trick for text objects only
      if (
        element.isType("i-text") ||
        element.isType("text") ||
        element.isType("textbox")
      ) {
        let current_size = element.width;
        if (current_size) {
          element.set("width", 0).setCoords();
          element.set("width", current_size).setCoords();
        }
      }
    }
    canvas.renderAll();
  }

  _updateUIVisibility(enabled, enableButtonContainer, tabbedControlsContainer) {
    if (enabled) {
      tabbedControlsContainer.classList.remove("hide-full-ui");
      tabbedControlsContainer.classList.add("show-full-ui");
      enableButtonContainer.classList.remove("show-center-button");
      enableButtonContainer.classList.add("hide-center-button");
    } else {
      tabbedControlsContainer.classList.remove("show-full-ui");
      tabbedControlsContainer.classList.add("hide-full-ui");
      enableButtonContainer.classList.remove("hide-center-button");
      enableButtonContainer.classList.add("show-center-button");
    }
  }

  syncUI() {
    const element = canvas.getActiveObject();
    const containerElement = this._getContainerElement();
    if (!containerElement) return;

    const enableButtonContainer = containerElement.querySelector(
      `#enableButtonContainer_${this.id}`
    );
    const enabledToggleCompact = containerElement.querySelector(
      `#gradientEnabledCompact_${this.id}`
    );
    const tabbedControlsContainer = containerElement.querySelector(
      `#tabbedControlsContainer_${this.id}`
    );

    // Exit if no fillable object is selected
    if (!this._isFillableObject(element)) {
      this.gradientState.enabled = false;
      this._updateUIVisibility(
        false,
        enableButtonContainer,
        tabbedControlsContainer
      );
      return;
    }

    const fill = element.get("fill");
    const isGradient = fill && fill.colorStops && fill.type && fill.toObject;

    if (isGradient) {
      this.gradientState.enabled = true;
      this.gradientState.type = fill.type;

      // Sync Coords based on type
      if (fill.type === "radial") {
        // If the gradient is radial, update state to include radial coords
        this.gradientState.coords = {
          x1: fill.coords.x1 || 0,
          y1: fill.coords.y1 || 0,
          r1: fill.coords.r1 || 0,
          x2: fill.coords.x2 || 1,
          y2: fill.coords.y2 || 1,
          r2: fill.coords.r2 || 1,
        };
      } else {
        // If the gradient is linear, update state with linear coords
        this.gradientState.coords = {
          x1: fill.coords.x1 || 0,
          y1: fill.coords.y1 || 0,
          x2: fill.coords.x2 || 1,
          y2: fill.coords.y2 || 1,
        };
      }

      this.gradientState.colorStops = fill.colorStops;
      this.lastActiveState = { ...this.gradientState };
      this.activeGradientData = fill;

      // Update UI elements from state
      if (enabledToggleCompact) enabledToggleCompact.checked = true;

      const gradientTypeSelect = containerElement.querySelector(
        `#gradientType_${this.id}`
      );
      const linearDirectionSelect = containerElement.querySelector(
        `#linearDirection_${this.id}`
      );
      const coordsGroup = containerElement.querySelector(
        `#linearCoordsGroup_${this.id}`
      );

      if (gradientTypeSelect)
        gradientTypeSelect.value = this.gradientState.type;
      // Only set linear direction selector if the type is linear
      if (linearDirectionSelect && this.gradientState.type === "linear")
        linearDirectionSelect.value = Object.values(
          this.gradientState.coords
        ).join(",");

      // Hide linear controls if radial is selected
      if (coordsGroup)
        coordsGroup.style.display = fill.type === "linear" ? "flex" : "none";

      // Update Grapick UI
      this.grapickInstance.clear();
      this.gradientState.colorStops.forEach((stop) => {
        this.grapickInstance.addHandler(stop.offset * 100, stop.color);
      });

      this._updateUIVisibility(
        true,
        enableButtonContainer,
        tabbedControlsContainer
      );
    } else {
      // Element is selected but has a solid fill or null
      this.gradientState.enabled = false;
      if (enabledToggleCompact) enabledToggleCompact.checked = false;

      this.gradientState = { ...this.lastActiveState, enabled: false };

      this._updateUIVisibility(
        false,
        enableButtonContainer,
        tabbedControlsContainer
      );
    }
  }
}

export default Gradient;
