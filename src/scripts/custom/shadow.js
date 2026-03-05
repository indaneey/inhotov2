import "../jscolor.min.js";
import Pickr from "../pickr.min.js";

class Shadow {
  constructor(container) {
    this.container = container;
    this.id = Math.round(Math.random() * 100000);
    this.shadowState = {
      enabled: false,
      color: "#000000FF",
      offsetX: 5,
      offsetY: 5,
      blur: 5,
    };
    this.colorPickerElement = null;
    this.lastActiveState = { ...this.shadowState };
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

  htmlTemplate() {
    return `
      <div class="shadow-controls" id="shadow_controls_${this.id}">
        <style>
          @import url("../css/custom_css/nano.min.css");
          .pickr button {
            width: 30px !important;
            height: 30px !important;
          }
        
          .shadow-controls {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .control-group {
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          input[type=range] {
            width: 70%;
          }
          .range-value {
            min-width: 30px;
            text-align: right;
          }
          
          .enable-button-container {
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px 0;
            width: 100%;
          }
          .enable-button-center {
            padding: 9px 20px;
            font-size: .9rem;
            font-weight: bold;
            cursor: pointer;
            background-color: var(--primary-color, #3498db);
            color: var(--primary-text-color, #fff);
            border: none;
            border-radius: 5px;
            transition: background-color 0.2s;
          }
          .compact-toggle-group {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 10px;
            border-bottom: 1px solid #eee;
          }

          .tabbed-controls-container {
            margin-top: 10px;
          }
          .shadow-tabs {
            display: flex;
            border-bottom: 0.5px solid var(--primary-text-color, #ccc);
            margin-bottom: 5px;
          }
          .shadow-tab-button {
            padding: 8px 15px;
            cursor: pointer;
            background: none;
            border: none;
            position: relative;
            font-size: 0.8rem;
            font-weight: bold;
            color: var(--primary-text-color, #333);
            transition: color 0.2s;
          }
          .shadow-tab-button.active {
            color: var(--success-color, #3498db);
          }
          .shadow-tab-button.active::after {
            content: '';
            position: absolute;
            bottom: -2.7px;  
            left: 50%;
            transform: translateX(-50%);
            width: 6px;
            height: 6px;
            background-color: var(--primary-text-color, #3498db);
            border-radius: 50%;
          }
          .shadow-tab-content {
            padding: 5px 0;
            display: none;
          }
          .shadow-tab-content.active {
            display: block;
          }
          
          .show-full-ui { display: flex !important; flex-direction: column; }
          .hide-full-ui { display: none !important; }
          .show-center-button { display: flex !important; }
          .hide-center-button { display: none !important; }
        </style>

        <div class="shadow-dynamic-controls">
            
            <div class="enable-button-container hide-center-button" id="enableButtonContainer_${
              this.id
            }">
                <button class="enable-button-center" id="enableShadowCenter_${
                  this.id
                }">
                    Enable Shadow
                </button>
            </div>

            <div class="tabbed-controls-container hide-full-ui" id="tabbedControlsContainer_${
              this.id
            }">
                
                <div class="compact-toggle-group">
                    <span for="shadowEnabledCompact_${
                      this.id
                    }">Shadow Enabled</span>
                    <input type="checkbox" id="shadowEnabledCompact_${
                      this.id
                    }" class="shadow-enabled-toggle" ${
      this.shadowState.enabled ? "checked" : ""
    }>
                </div>

                <div class="shadow-tabs">
                    <button class="shadow-tab-button active" data-tab="color">Color</button>
                    <button class="shadow-tab-button" data-tab="position">Position</button>
                    <button class="shadow-tab-button" data-tab="blur">Blur</button>
                </div>

                <div class="shadow-tab-content active" data-content="color">
                    <div class="control-group">
                        <label>Shadow Color:</label>
                        <div class="color_picker shadow-color-picker">
                            
                        </div>
                    </div>
                </div>

                <div class="shadow-tab-content" data-content="position">
                    <div class="consolidated-controls-panel">
                        
                        <div class="control-group">
                            <label for="shadowOffsetXRange_${
                              this.id
                            }">Horizontal:</label>
                            <input type="range" id="shadowOffsetXRange_${
                              this.id
                            }" class="shadow-offset-x-range"
                                     min="-50" max="50" value="${
                                       this.shadowState.offsetX
                                     }" step="1">
                            <span class="range-value" id="shadowOffsetXValue_${
                              this.id
                            }">${this.shadowState.offsetX}</span>
                        </div>

                        <div class="control-group">
                            <label for="shadowOffsetYRange_${
                              this.id
                            }">Vertical:</label>
                            <input type="range" id="shadowOffsetYRange_${
                              this.id
                            }" class="shadow-offset-y-range"
                                     min="-50" max="50" value="${
                                       this.shadowState.offsetY
                                     }" step="1">
                            <span class="range-value" id="shadowOffsetYValue_${
                              this.id
                            }">${this.shadowState.offsetY}</span>
                        </div>
                    </div>
                </div>

                <div class="shadow-tab-content" data-content="blur">
                    <div class="consolidated-controls-panel">
                        
                        <div class="control-group">
                            <label for="shadowBlurRange_${
                              this.id
                            }">Blur:</label>
                            <input type="range" id="shadowBlurRange_${
                              this.id
                            }" class="shadow-blur-range"
                                     min="0" max="20" value="${
                                       this.shadowState.blur
                                     }" step="0.1">
                            <span class="range-value" id="shadowBlurValue_${
                              this.id
                            }">${this.shadowState.blur}</span>
                        </div>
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

    const shadowContainer = containerElement.querySelector(
      `#shadow_controls_${this.id}`
    );
    if (!shadowContainer) return;

    const enableButtonCenter = shadowContainer.querySelector(
      `#enableShadowCenter_${this.id}`
    );
    const enableButtonContainer = shadowContainer.querySelector(
      `#enableButtonContainer_${this.id}`
    );
    const enabledToggleCompact = shadowContainer.querySelector(
      `#shadowEnabledCompact_${this.id}`
    );
    const tabbedControlsContainer = shadowContainer.querySelector(
      `#tabbedControlsContainer_${this.id}`
    );
    const offsetXRange = shadowContainer.querySelector(
      `#shadowOffsetXRange_${this.id}`
    );
    const offsetYRange = shadowContainer.querySelector(
      `#shadowOffsetYRange_${this.id}`
    );
    const blurRange = shadowContainer.querySelector(
      `#shadowBlurRange_${this.id}`
    );
    const offsetXValueSpan = shadowContainer.querySelector(
      `#shadowOffsetXValue_${this.id}`
    );
    const offsetYValueSpan = shadowContainer.querySelector(
      `#shadowOffsetYValue_${this.id}`
    );
    const blurValueSpan = shadowContainer.querySelector(
      `#shadowBlurValue_${this.id}`
    );
    const tabButtons = shadowContainer.querySelectorAll(".shadow-tab-button");
    const tabContents = shadowContainer.querySelectorAll(".shadow-tab-content");

    // 1. Initialize Pickr
    this.colorPickerElement = Pickr.create({
      el: shadowContainer.querySelector(".shadow-color-picker"),
      theme: "nano",
      comparison: false,
      default: this.shadowState.color,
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
    });

    this.colorPickerElement.on("change", (color) => {
      this.shadowState.color = color.toHEXA().toString();
      this.applyShadowToActiveObject();
    });

    // 2. Initialize Toggles and Sliders

    const handleToggle = (enabled) => {
      this.shadowState.enabled = enabled;

      if (enabled) {
        this.shadowState = { ...this.lastActiveState, enabled: true };
        enabledToggleCompact.checked = true;
      } else {
        this.lastActiveState = { ...this.shadowState };
        this.shadowState.enabled = false;
      }

      this.syncUIFromState();
      this._updateUIVisibility(
        this.shadowState.enabled,
        enableButtonContainer,
        tabbedControlsContainer
      );
      this.applyShadowToActiveObject();
    };

    enableButtonCenter.addEventListener("click", () => handleToggle(true));
    enabledToggleCompact.addEventListener("change", (e) =>
      handleToggle(e.target.checked)
    );

    [
      { range: offsetXRange, span: offsetXValueSpan, prop: "offsetX" },
      { range: offsetYRange, span: offsetYValueSpan, prop: "offsetY" },
      { range: blurRange, span: blurValueSpan, prop: "blur" },
    ].forEach(({ range, span, prop }) => {
      range.addEventListener("input", (e) => {
        const value = parseInt(e.target.value);
        this.shadowState[prop] = value;
        span.textContent = value;
        this.applyShadowToActiveObject();
      });
    });

    // 3. Tab Navigation
    tabButtons.forEach((button) => {
      button.addEventListener("click", (e) => {
        const tabName = e.target.getAttribute("data-tab");

        tabButtons.forEach((btn) => btn.classList.remove("active"));
        tabContents.forEach((content) => content.classList.remove("active"));

        e.target.classList.add("active");
        shadowContainer
          .querySelector(`[data-content="${tabName}"]`)
          .classList.add("active");
      });
    });

    this._updateUIVisibility(
      this.shadowState.enabled,
      enableButtonContainer,
      tabbedControlsContainer
    );
  }

  applyShadowToActiveObject() {
    const element = canvas.getActiveObject();

    if (element && element.set) {
      if (!this.shadowState.enabled) {
        element.set({ shadow: null });
      } else {
        element.set({
          shadow: {
            color: this.shadowState.color,
            offsetX: this.shadowState.offsetX,
            offsetY: this.shadowState.offsetY,
            blur: this.shadowState.blur,
          },
        });
      }

      canvas.renderAll();
    }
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

  syncUIFromState() {
    const containerElement = this._getContainerElement();
    if (!containerElement) return;
    const shadowContainer = containerElement.querySelector(
      `#shadow_controls_${this.id}`
    );
    if (!shadowContainer) return;

    if (this.colorPickerElement) {
      this.colorPickerElement.setColor(this.shadowState.color);
    }

    const elements = [
      {
        id: "#shadowOffsetXRange_",
        spanId: "#shadowOffsetXValue_",
        prop: "offsetX",
      },
      {
        id: "#shadowOffsetYRange_",
        spanId: "#shadowOffsetYValue_",
        prop: "offsetY",
      },
      { id: "#shadowBlurRange_", spanId: "#shadowBlurValue_", prop: "blur" },
    ];

    elements.forEach(({ id, spanId, prop }) => {
      const range = shadowContainer.querySelector(id + this.id);
      const span = shadowContainer.querySelector(spanId + this.id);
      const value = this.shadowState[prop];

      if (range) range.value = value;
      if (span) span.textContent = value;
    });
  }

  syncUI() {
    const element = canvas.getActiveObject();
    const containerElement = this._getContainerElement();
    if (!containerElement) return;

    const shadowContainer = containerElement.querySelector(
      `#shadow_controls_${this.id}`
    );
    if (!shadowContainer) return;

    const enableButtonContainer = shadowContainer.querySelector(
      `#enableButtonContainer_${this.id}`
    );
    const enabledToggleCompact = shadowContainer.querySelector(
      `#shadowEnabledCompact_${this.id}`
    );
    const tabbedControlsContainer = shadowContainer.querySelector(
      `#tabbedControlsContainer_${this.id}`
    );

    if (element && element.shadow) {
      const shadow = element.shadow;

      this.shadowState.enabled = true;
      this.shadowState.color = shadow.color || this.shadowState.color;
      this.shadowState.offsetX = shadow.offsetX || 0;
      this.shadowState.offsetY = shadow.offsetY || 0;
      this.shadowState.blur = shadow.blur || 0;
      this.lastActiveState = { ...this.shadowState };

      if (enabledToggleCompact) enabledToggleCompact.checked = true;

      this.syncUIFromState();
      this._updateUIVisibility(
        true,
        enableButtonContainer,
        tabbedControlsContainer
      );
    } else {
      this.shadowState.enabled = false;

      if (enabledToggleCompact) enabledToggleCompact.checked = false;

      this.shadowState = { ...this.lastActiveState, enabled: false };
      this.syncUIFromState();

      this._updateUIVisibility(
        false,
        enableButtonContainer,
        tabbedControlsContainer
      );
    }
  }
}

export default Shadow;
