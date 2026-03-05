/**
 * Smart View Controller
 * inHoto Editor
 *
 * Smart View:
 * - Disables drag, resize, rotate
 * - Limits toolbar props per object type
 * - Locks layout & advanced styling
 */

export const VIEW_MODES = {
  SMART: "SMART",
  ADVANCED: "ADVANCED",
};

class SmartView {
  constructor({ canvas, toolbar, template }) {
    this.canvas = canvas;
    this.toolbar = toolbar;
    this.template = template;
    this.mode = VIEW_MODES.SMART;

    this._bindCanvasEvents();
  }

  /* -------------------------
   * Mode Handling
   * ------------------------- */

  setMode(mode) {
    this.mode = mode;

    if (mode === VIEW_MODES.SMART) {
      this.enableSmartView();
    } else {
      this.disableSmartView();
    }

    this.toolbar.updateMode(mode);
  }

  isSmart() {
    return this.mode === VIEW_MODES.SMART;
  }

  /* -------------------------
   * Smart View Enable / Disable
   * ------------------------- */

  enableSmartView() {
    this.canvas.getObjects().forEach(obj => {
      this._lockObject(obj);
    });

    this.canvas.selection = false;
    this.canvas.renderAll();
  }

  disableSmartView() {
    this.canvas.getObjects().forEach(obj => {
      this._unlockObject(obj);
    });

    this.canvas.selection = true;
    this.canvas.renderAll();
  }

  /* -------------------------
   * Object Locking
   * ------------------------- */

  _lockObject(obj) {
    obj.selectable = true; // allow tap
    obj.evented = true;

    obj.lockMovementX = true;
    obj.lockMovementY = true;
    obj.lockScalingX = true;
    obj.lockScalingY = true;
    obj.lockRotation = true;

    obj.hasControls = false;
    obj.hasBorders = false;
  }

  _unlockObject(obj) {
    obj.lockMovementX = false;
    obj.lockMovementY = false;
    obj.lockScalingX = false;
    obj.lockScalingY = false;
    obj.lockRotation = false;

    obj.hasControls = true;
    obj.hasBorders = true;
  }

  /* -------------------------
   * Toolbar Filtering
   * ------------------------- */

  getSmartToolbarProps(object) {
    if (!object) return [];

    const type = object.type;

    switch (type) {
      case "text":
      case "textbox":
        return ["editText", "font", "color"];

      case "rect":
      case "path":
      case "circle":
        return ["color", "variant"];

      case "image":
        return ["replaceImage"];

      case "background":
        return ["changeBackground"];

      default:
        return [];
    }
  }

  /* -------------------------
   * Event Binding
   * ------------------------- */

  _bindCanvasEvents() {
    this.canvas.on("selection:created", e => this._onSelect(e));
    this.canvas.on("selection:updated", e => this._onSelect(e));
    this.canvas.on("selection:cleared", () => {
      this.toolbar.clear();
    });

    // Hard protection
    this.canvas.on("object:moving", e => this._preventTransform(e));
    this.canvas.on("object:scaling", e => this._preventTransform(e));
    this.canvas.on("object:rotating", e => this._preventTransform(e));
  }

  _onSelect(e) {
    if (!this.isSmart()) return;

    const object = e.selected?.[0];
    if (!object) return;

    const allowedProps = this.getSmartToolbarProps(object);
    this.toolbar.show(allowedProps, object);
  }

  _preventTransform(e) {
    if (!this.isSmart()) return;

    const obj = e.target;
    obj.left = obj._originalLeft ?? obj.left;
    obj.top = obj._originalTop ?? obj.top;
    obj.scaleX = 1;
    obj.scaleY = 1;
    obj.angle = 0;
  }
}

export default SmartView;
