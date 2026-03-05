import { iPanel } from "./iPanel";
import { iMenu } from "./iMenu";
import "../jscolor.min.js";
import Pickr from "../pickr.min.js";
import { alert, confirm, prompt, beep, toast } from "./dialogs";

var background_panel = new iPanel("background");
background_panel.template = `
  <div class="background_panel">
    <div class="background_panel_header">
      <div class="upload_background">
        <input type="file" id="input_background_file" accept=".png,.jpg,.jpeg" style="display: none">
        <button for="input_background_file" class="upload_background_btn">
          Upload background
        </button>
      </div>
    </div>

    <div class="background_panel_tabs">
      <button class="bg-tab btn" data-type="solid">Solid Color</button>
      <button class="bg-tab btn" data-type="gradient">Gradient</button>
      <button class="bg-tab btn active" data-type="image">Images</button>
    </div>

    <div class="background_panel_body">
<div class="background_tab_content" data-tab="solid" style="display:none;">
  <div class="section-title">Preset Colors</div>
  <div class="preset-swatches" id="presetSwatches"></div>

  <div class="section-title">Custom Color Picker</div>
  <div class="pickr-wrapper">
    <button id="pickr-button" class="pickr-button">Select Color</button>
    <div id="solidColorPreview" class="solid-color-preview"></div>
  </div>

  <button class="btn" id="applySolidColor">Apply</button>
</div>

      <div class="background_tab_content" data-tab="gradient" style="display:none;">
      <div class="section-title">Gradient Presets</div>
<div class="gradient-swatches" id="gradientSwatches"></div>
        <div id="grapick_container"></div>

        <div class="angle-picker-wrapper">
        <div class="angle-picker" id="anglePicker">
          <div class="angle-circle">
            <div class="angle-pointer" id="anglePointer"></div>
          </div>
        </div>
        <div class="angle-label">
          Angle: <span id="gradientAngleValue">0°</span>
        </div>
      </div>

        <div id="gradient_preview" style="width: 100%; height: 40px; margin-top: 10px; border-radius: 4px;"></div>
        <button class="btn" id="applyGradient">Apply</button>
      </div>

      <div class="background_tab_content" data-tab="image" style="display:block;">
        <div class="background_panel_categories"></div>
        <div class="backgrounds_container"></div>
      </div>
    </div>
  </div>
`;

var property_panel = document.querySelector(".property-panel");
var modifyBar = document.querySelector(".modifyBar");
const addBackgrounds = document.querySelector("#addBackgrounds");

var checkLoad = 0;
var background_panel_container = background_panel.selector;

let gp = null;
let gradientAngle = 0;
function addBackgroundsFnc() {
  if (checkLoad === 0) {
    background_panel.init({
      tab_name: "Backgrounds",
      panel_icon: '<i  class="mdi mdi-image"></i>',
    });
    checkLoad = 1;
    background_panel_container = background_panel.selector;
    background_panel.show();

    switchTab("image");

    let updatePreview;
    function initGrapick() {
      const container =
        background_panel_container.querySelector("#grapick_container");
      if (!container || gp) return;

      gp = new Grapick({
        el: container,
        colorEl: '<input id="colorpicker"/>',
        direction: "to right",
        min: 0,
        max: 100,
      });

      gp.addHandler(0, "#ffffff");
      gp.addHandler(100, "#000000");

      gp.setColorPicker((handler) => {
        const el = handler.getEl().querySelector("#colorpicker");
        const $el = $(el);

        Pickr.create({
          el: $el[0],
          theme: "nano", // or 'monolith', or 'nano'
          comparison: false,

          swatches: [
            "rgba(244, 67, 54, 1)",
            "rgba(233, 30, 99, 0.95)",
            "rgba(156, 39, 176, 0.9)",
            "rgba(103, 58, 183, 0.85)",
            "rgba(63, 81, 181, 0.8)",
            "rgba(33, 150, 243, 0.75)",
            "rgba(3, 169, 244, 0.7)",
            "rgba(0, 188, 212, 0.7)",
            "rgba(0, 150, 136, 0.75)",
            "rgba(76, 175, 80, 0.8)",
            "rgba(139, 195, 74, 0.85)",
            "rgba(205, 220, 57, 0.9)",
            "rgba(255, 235, 59, 0.95)",
            "rgba(255, 193, 7, 1)",
          ],

          components: {
            // Main components
            preview: true,
            // opacity: true,
            hue: true,

            // Input / output Options
            interaction: {
              hex: true,
              rgba: true,
              input: true,
              // clear: true,
              // save: true
            },
          },
        }).on("change", (color, source, instance) => {
          //set color to gp
          handler.setColor(color.toHEXA());
        });
      });

      const preview =
        background_panel_container.querySelector("#gradient_preview");

      updatePreview = function () {
        if (!gp) return;
        if (!gp) return;
        const cssAngle = (gradientAngle + 90) % 360;
        const cssGradient = `linear-gradient(${cssAngle}deg, ${gp
          .getHandlers()
          .map((h) => `${h.color} ${h.position}%`)
          .join(", ")})`;
        background_panel_container.querySelector(
          "#gradient_preview"
        ).style.background = cssGradient;
      };

      gp.on("change", updatePreview);
      updatePreview();
    }
    initGrapick();

    function initAnglePicker() {
      const pointer = background_panel_container.querySelector("#anglePointer");
      const circle = background_panel_container.querySelector(".angle-circle");
      const angleLabel = background_panel_container.querySelector(
        "#gradientAngleValue"
      );

      let center = { x: 0, y: 0 };

      function updatePointerPosition(angle) {
        const radius = circle.offsetWidth / 2 - 10;
        const rad = (angle * Math.PI) / 180;
        const x = radius * Math.cos(rad);
        const y = radius * Math.sin(rad);

        pointer.style.transform = `translate(${x}px, ${-y}px) rotate(${angle}deg)`;
        angleLabel.textContent = `${Math.round(angle)}°`;
        gradientAngle = angle;
        updatePreview();
      }

      circle.addEventListener("mousedown", startDrag);
      circle.addEventListener("touchstart", startDrag);

      function startDrag(e) {
        e.preventDefault();
        const rect = circle.getBoundingClientRect();
        center = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };

        document.addEventListener("mousemove", moveDrag);
        document.addEventListener("mouseup", stopDrag);
        document.addEventListener("touchmove", moveDrag);
        document.addEventListener("touchend", stopDrag);
      }

      function stopDrag() {
        document.removeEventListener("mousemove", moveDrag);
        document.removeEventListener("mouseup", stopDrag);
        document.removeEventListener("touchmove", moveDrag);
        document.removeEventListener("touchend", stopDrag);
      }

      function moveDrag(e) {
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const dx = clientX - center.x;
        const dy = center.y - clientY;

        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const fixedAngle = (angle + 360) % 360;
        updatePointerPosition(fixedAngle);
      }

      updatePointerPosition(0); // Init
    }
    initAnglePicker();
    let pickr;
    function initPickr() {
      const preview =
        background_panel_container.querySelector("#solidColorPreview");

      const pickr = Pickr.create({
        el: "#pickr-button",
        theme: "nano",
        comparison: false,
        swatches: [],
        components: {
          preview: true,
          opacity: true,
          hue: true,
          interaction: {
            hex: true,
            rgba: true,
            input: true,
          },
        },
      });

      pickr.on("change", (color) => {
        const rgbaColor = color.toRGBA().toString();
        preview.style.background = rgbaColor;
        preview.dataset.color = rgbaColor;
      });

      createPresetSwatches(pickr);

      background_panel_container
        .querySelector("#applySolidColor")
        .addEventListener("click", () => {
          const rgba = preview.dataset.color || "rgba(255,255,255,1)";
          canvas.setBackgroundColor(rgba, canvas.renderAll.bind(canvas));
          canvas.setBackgroundImage(null);
          canvas.renderAll();
          background_panel.hide();
        });
    }

    initPickr();
    function createPresetSwatches(pickr) {
      const colors = [
        "#000000",
        "#ffffff",
        "#f44336",
        "#e91e63",
        "#9c27b0",
        "#673ab7",
        "#3f51b5",
        "#2196f3",
        "#03a9f4",
        "#00bcd4",
        "#009688",
        "#4caf50",
        "#8bc34a",
        "#cddc39",
        "#ffeb3b",
        "#ffc107",
        "#ff9800",
        "#ff5722",
        "#795548",
        "#607d8b",
      ];

      const container =
        background_panel_container.querySelector("#presetSwatches");
      const preview =
        background_panel_container.querySelector("#solidColorPreview");

      colors.forEach((color) => {
        const swatch = document.createElement("div");
        swatch.className = "preset-swatch";
        swatch.style.background = color;
        swatch.title = color;

        swatch.addEventListener("click", () => {
          // Set color to preview
          preview.style.background = color;
          preview.dataset.color = color;

          // Sync Pickr UI
          pickr.setColor(color);

          // Directly apply to canvas
          canvas.setBackgroundColor(color, canvas.renderAll.bind(canvas));
          canvas.setBackgroundImage(null);
          canvas.renderAll();
          background_panel.hide(); // Optional: close panel after click
        });

        container.appendChild(swatch);
      });
    }

    function createGradientSwatches() {
      const gradients = [
        ["#ff9a9e", "#fad0c4"],
        ["#a18cd1", "#fbc2eb"],
        ["#fbc2eb", "#a6c1ee"],
        ["#fad0c4", "#ffd1ff"],
        ["#ffecd2", "#fcb69f"],
        ["#ff8177", "#ff867a"],
        ["#69eacb", "#eaccf8", "#6654f1"],
        ["#13547a", "#80d0c7"],
        ["#ff6e7f", "#bfe9ff"],
        ["#00c3ff", "#ffff1c"],
      ];

      const container =
        background_panel_container.querySelector("#gradientSwatches");
      const preview =
        background_panel_container.querySelector("#solidColorPreview");

      gradients.forEach((stops, index) => {
        const swatch = document.createElement("div");
        swatch.className = "gradient-swatch";
        swatch.title = `Gradient ${index + 1}`;

        const gradientCSS = `linear-gradient(90deg, ${stops.join(", ")})`;
        swatch.style.background = gradientCSS;

        swatch.addEventListener("click", () => {
          preview.style.background = gradientCSS;
          preview.dataset.gradientStops = JSON.stringify(stops);
          preview.dataset.gradientAngle = "90";

          applyGradientToCanvas(stops, 90);
          updateGrapickFromPreset(stops, 90); // ✅ sync gp editor
          background_panel.hide();
        });

        container.appendChild(swatch);
      });
    }
    createGradientSwatches();

    attachTabListeners();
    attachApplyHandlers();
    uploadBackground();
    loadCategories();
    loadBackgrounds();

    initBackgroundScroll();

    window.addEventListener("online", () => {
      uploadBackground();
      loadCategories();
      loadBackgrounds();
    });
  } else {
    background_panel.show();
  }
}
addBackgrounds.addEventListener("click", addBackgroundsFnc);

function switchTab(tabType) {
  background_panel_container.querySelectorAll(".bg-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.getAttribute("data-type") === tabType);
  });

  background_panel_container
    .querySelectorAll(".background_tab_content")
    .forEach((content) => {
      content.style.display =
        content.getAttribute("data-tab") === tabType ? "block" : "none";
    });
}

function attachTabListeners() {
  background_panel_container.querySelectorAll(".bg-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      switchTab(tab.getAttribute("data-type"));
    });
  });
}

function attachApplyHandlers() {
  background_panel_container
    .querySelector("#applyGradient")
    .addEventListener("click", () => {
      if (!gp) return;

      // Correct the angle so 0deg = right
      const angleInCanvas = (gradientAngle - 90) % 360;
      const radians = (angleInCanvas * Math.PI) / 180;
      const radius = Math.max(canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      const x1 = cx - Math.cos(radians) * radius;
      const y1 = cy - Math.sin(radians) * radius;
      const x2 = cx + Math.cos(radians) * radius;
      const y2 = cy + Math.sin(radians) * radius;

      const colorStops = gp.getHandlers().map((h) => ({
        offset: h.position / 100,
        color: h.color,
      }));

      const gradient = new fabric.Gradient({
        type: "linear",
        coords: { x1, y1, x2, y2 },
        colorStops,
      });

      canvas.setBackgroundColor(gradient, canvas.renderAll.bind(canvas));
      background_panel.hide();
    });
}

function applyGradientToCanvas(colorStops, angle = 90) {
  const radians = ((angle - 90 + 360) % 360) * (Math.PI / 180);
  const radius = Math.max(canvas.width, canvas.height);
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  const x1 = cx - Math.cos(radians) * radius;
  const y1 = cy - Math.sin(radians) * radius;
  const x2 = cx + Math.cos(radians) * radius;
  const y2 = cy + Math.sin(radians) * radius;

  const stops = colorStops.map((color, i) => ({
    offset: i / (colorStops.length - 1),
    color,
  }));

  const gradient = new fabric.Gradient({
    type: "linear",
    coords: { x1, y1, x2, y2 },
    colorStops: stops,
  });

  canvas.setBackgroundColor(gradient, canvas.renderAll.bind(canvas));
  canvas.setBackgroundImage(null);
  canvas.renderAll();
}
function updateGrapickFromPreset(stops, angle = 90) {
  if (!gp) return;
  console.log("hello");

  gp.clear(); // Remove existing handles

  // Re-add each color stop
  stops.forEach((color, index) => {
    const pos = (index / (stops.length - 1)) * 100;
    gp.addHandler(pos, color);
  });

  // Set angle
  gp.setDirection(angle + "deg");
}

function uploadBackground() {
  const input_background_file = background_panel_container.querySelector(
    "#input_background_file"
  );
  const upload_background_btn = background_panel_container.querySelector(
    ".upload_background_btn"
  );

  upload_background_btn?.addEventListener("click", () => {
    input_background_file?.click();
  });

  input_background_file.addEventListener("input", function (e) {
    var file = e.target.files[0];
    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      alert("Please upload image file");
      return;
    }

    var reader = new FileReader();
    reader.onload = function (e) {
      const image = new Image();
      image.src = e.target.result;
      image.onload = async function () {
        canvas.setDimensions({
          width: image.width,
          height: image.height,
        });
        //SMALL CANVAS DIMENSIONS
        await window.smallerDimension(image.width, image.height, false); //THIS FUNCTION IS IN THE CREATE_PROJECT.JS FILE
        canvas.setBackgroundImage(image.src, canvas.renderAll.bind(canvas), {
          scaleX: canvas.width / image.width,
          scaleY: canvas.height / image.height,
        });
        canvas.requestRenderAll();

        //ANY ELEMENTS IN THE CANVAS THAT ARE OUTSIDE THE CANVAS DIMENSIONS WILL BE MOVED TO THE CENTER
        canvas.getObjects().forEach((obj) => {
          if (obj.left > canvas.width || obj.top > canvas.height) {
            obj.center();
          }
        });
        //this function is from editor_app.ejs which is page of the application
        resizeCanvas();
        canvas.fire("canvas:cleared");
      };

      background_panel.hide();
    };
    reader.readAsDataURL(file);
  });
}

const htmlData = {
  category: (category) => {
    if (!category) return "";
    return `
      <div data-id="${category.id}" class="background_category btn">
        <span class="category_icon">${category.icon}</span>
        <span class="category_title">${
          category.title?.[0].toUpperCase() + category.title?.slice(1) ||
          "Uncategorized"
        }</span>
      </div>
    `;
  },
  background: async (background) => {
    if (!background) return "";
    const premiumBadge =
        background.license === "premium"
          ? '<i class="premium-badge fas fa-crown"></i>'
          : "";
    const background_url = `${env.app_url}/b/${background.shortURLCode}.${background.extension}?view=true`;

    return `
      <div class="background" data-id="${background.id}" data-dimension="${background.width}x${background.height}" data-license="${background.license}" >
        <img src="${background_url}" alt="${background.title}" />
        ${premiumBadge}
      </div>
    `;
  },
  loader: () => {
    return `<div class="w-full loader text-center"> 
      <i class="mdi mdi-loading mdi-spin me-2"></i> Please wait...
    </div>`;
  },
};

const categories = { background: [] };
let page = 1;
let perPage = 15;
let totalBackgrounds = 0;
let isLoadingBackgrounds = false;
let activeCategory = null;

async function getCategories(type) {
  const response = await fetch(`${env.app_url}/api/categories?type=${type}`, {
    credentials: "include",
  });
  const data = await response.json();
  if (data.success) {
    categories[type] = data.categories || [];
  }
  return categories;
}

async function loadCategories() {
  let categoryData = await getCategories("background");
  const categories_container = background_panel_container.querySelector(
    ".background_panel_categories"
  );
  categories_container.innerHTML = categoryData.background
    .map((category) => htmlData.category(category))
    .join("");

  background_panel_container
    .querySelectorAll(".background_category")
    .forEach((category) => {
      category.addEventListener("click", categoryClick);
    });
}

async function getBackgrounds(category, page = 1) {
  try {
    const response = await fetch(
      `${env.app_url}/api/backgrounds?category=${
        category || ""
      }&page=${page}&limit=${perPage}`,
      {
        credentials: "include",
      }
    );
    const data = await response.json();
    if (data.success) {
      totalBackgrounds = data.total || data.backgrounds.length;
      return data.backgrounds || [];
    }
    return [];
  } catch {
    return { backgrounds: [], error: "Connect to the internet and try again" };
  }
}

async function loadBackgrounds(category, reset = true) {
  const backgrounds_container = background_panel_container.querySelector(
    ".backgrounds_container"
  );

  if (reset) {
    page = 1;
    backgrounds_container.innerHTML = "";
  }

  isLoadingBackgrounds = true;
  backgrounds_container.insertAdjacentHTML("beforeend", htmlData.loader());

  let backgrounds = await getBackgrounds(category, page);
  activeCategory = category;

  backgrounds_container
    .querySelectorAll(".loader")
    .forEach((loader) => loader.remove());

  if (backgrounds.error) {
    if (reset) {
      backgrounds_container.innerHTML = `<div class="background_panel_error">
        <i class="mdi mdi-alert-circle-outline"></i>
        ${backgrounds.error}
      </div>`;
    }
    isLoadingBackgrounds = false;
    return;
  }

  if (!backgrounds.length && reset) {
    backgrounds_container.innerHTML = `<div class="background_panel_error">
      <i class="mdi mdi-alert-circle-outline"></i>
      No backgrounds found
    </div>`;
    isLoadingBackgrounds = false;
    return;
  }

  const backgroundHTML = await Promise.all(
    backgrounds.map((bg) => htmlData.background(bg))
  );
  backgrounds_container.insertAdjacentHTML(
    "beforeend",
    backgroundHTML.join("")
  );

  backgrounds_container
    .querySelectorAll(".background")
    .forEach((background) => {
      background.addEventListener("click", backgroundClick);
    });

  isLoadingBackgrounds = false;
}

function initBackgroundScroll() {
  const backgrounds_container = background_panel_container.querySelector(
    ".backgrounds_container"
  );

  backgrounds_container.addEventListener("scroll", () => {
    if (isLoadingBackgrounds) return;

    const loadedCount =
      backgrounds_container.querySelectorAll(".background").length;
    if (loadedCount >= totalBackgrounds) return; // all loaded, stop

    if (
      backgrounds_container.scrollLeft + backgrounds_container.clientWidth >=
      backgrounds_container.scrollWidth - 50
    ) {
      page++;
      loadBackgrounds(activeCategory, false);
    }
  });
}

function categoryClick(e) {
  const category_id = e.currentTarget.getAttribute("data-id");
  loadBackgrounds(category_id);
}

async function backgroundClick(e) {
  const imageDimension = e.currentTarget.getAttribute("data-dimension");
  const width = imageDimension.split("x")[0];
  const height = imageDimension.split("x")[1];
  const src = new URL(e.currentTarget.querySelector("img").src);
  src.search = "";
  const imgSrc = src.href;

  const license =
        e?.currentTarget?.getAttribute("data-license") ;
  if (license == "premium") {
    //CHECK IF USER IS SUBSCRIBE
    if (!window.Premium?.isUserPremium) {
      window.showPremiumContainer();
      toast("You need to be a premium user to use this background");
      return;
    }
  }

  canvas.setDimensions({
    width: width,
    height: height,
  });
  //SMALL CANVAS DIMENSIONS
  await window.smallerDimension(width, height, false); //THIS FUNCTION IS IN THE CREATE_PROJECT.JS FILE
  canvas.setBackgroundImage(imgSrc, canvas.renderAll.bind(canvas), {
    scaleX: canvas.width / width,
    scaleY: canvas.height / height,
    crossOrigin: "anonymous",
  });
  canvas.requestRenderAll();

  //ANY ELEMENTS IN THE CANVAS THAT ARE OUTSIDE THE CANVAS DIMENSIONS WILL BE MOVED TO THE CENTER
  canvas.getObjects().forEach((obj) => {
    if (obj.left > canvas.width || obj.top > canvas.height) {
      obj.center();
    }
  });
  //this function is from editor_app.ejs which is page of the application
  resizeCanvas();
  canvas.fire("canvas:cleared");

  background_panel.hide();
}
