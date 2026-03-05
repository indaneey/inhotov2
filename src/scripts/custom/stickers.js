import { iPanel } from "./iPanel";
import { iMenu } from "./iMenu";
import "../jscolor.min.js";
import { alert, confirm, prompt, beep, toast } from "./dialogs";

var property_panel = document.querySelector(".property-panel");
var modifyBar = document.querySelector(".modifyBar");
const addStickers = document.querySelector("#addStickers");
var panel = document.querySelector(".panel");
var cancel_panel_header_icon = document.querySelector(
  ".cancel_panel_header_icon"
);

var sticker_panel = new iPanel("sticker");

sticker_panel.template = `
    <div class="sticker_panel">
        <div class="sticker_panel_header">
            <div class="upload_sticker">
                <input type="file" id="input_sticker_file" accept=".svg" style="display: none">
                <button for="input_sticker_file" class="upload_sticker_btn">
                    Upload sticker
                </button>
            </div>
        </div>
        <div class="sticker_panel_body">
            <div class="sticker_panel_categories"></div>
            <div class="stickers_container"></div>
        </div>
    </div>
`;

var checkLoad = 0;
var sticker_panel_container = sticker_panel.selector;

// Pagination state
let activeCategory = null;
let stickerPage = 1; // page starts at 1
const STICKER_LIMIT = 15;
let isLoadingStickers = false;
let totalStickers = 0;

function addStickersFnc(event) {
  if (checkLoad == 0) {
    sticker_panel.init({
      tab_name: "Stickers",
      panel_icon: '<i class="mdi mdi-sticker"></i>',
    });
    sticker_panel_container = sticker_panel.selector;
    sticker_panel.show();
    checkLoad = 1;

    //UPLOAD STICKER FUNCTION
    function uploadSticker() {
      var input_sticker_file = sticker_panel_container.querySelector("#input_sticker_file");
      var upload_sticker_btn = sticker_panel_container.querySelector(".upload_sticker_btn");

      upload_sticker_btn.addEventListener("click", function () {
        input_sticker_file.click();
      });
      input_sticker_file.addEventListener("input", function (e) {
        var file = e.target.files[0];

        if (file?.type !== "image/svg+xml") {
          alert("Please upload SVG file");
          return;
        }

        var reader = new FileReader();
        reader.onload = function (e) {

          fabric.loadSVGFromString(
            e.target.result,
            function (objects, options) {
              //RETURN IF OBJECT ARE GREATER THAN 250 OBJECTS
              if (objects.length > 550) {
                alert(
                  `Your SVG file is too big. Please try to reduce the number of objects[${objects.length}].`
                );
                return;
              }
              var obj = fabric.util.groupSVGElements(objects, {
                ...options,
                noScaleCache: true,
                objectCaching: true,
              });
              //set prototype to group for svg shape
              if (obj.isType("group")) {
                obj.fromSVG = true
                // obj.isEditable = true; //TODO: ENABLE EDITING
              } else {
                obj.fromSVG = false;
              }
              obj
                .set({
                  left: 0,
                  top: 0,
                  scaleX: 1,
                  scaleY: 1,
                })
                .setCoords();

              //BASED ON THE CANVAS SIZE SET THE SCALE FACTOR
              var min_dimension = Math.min(obj.width, obj.height);
              var max_dimension = Math.max(obj.width, obj.height);
              var min_canvas_dimension = Math.min(
                canvas.getWidth(),
                canvas.getHeight()
              );
              var max_canvas_dimension = Math.max(
                canvas.getWidth(),
                canvas.getHeight()
              );
              var scale_factor = 200 / min_dimension;

              obj.scale(scale_factor);

              canvas.add(obj);
              canvas.centerObject(obj);
              canvas.requestRenderAll();
              canvas.renderAll.bind(canvas);

              sticker_panel.hide();

            }
          );
        };
        reader.readAsText(file);
      });
    }
    uploadSticker();

    loadCategories();
    loadStickers();
    initStickerScroll();

    window.addEventListener("online", function () {
      uploadSticker();
      loadCategories();
      loadStickers();
    });
    window.addEventListener("offline", function () {
      console.log("offline");
    });
  } else {
    sticker_panel.show();
  }
}

addStickers.addEventListener("click", addStickersFnc);

const htmlData = {
  category: (category) => {
    if (!category) return "";
    return `
      <div data-id="${category.id}" class="sticker_category btn">
          <span class="category_icon">${category.icon}</span>
          <span class="category_title">
              ${
                category.title
                  ? category.title[0].toUpperCase() + category.title.slice(1)
                  : "Uncategorized"
              }
          </span>
      </div>
    `;
  },
  sticker: async (sticker) => {
    if (!sticker) return "";
    const sticker_url = `${env.app_url}/s/${sticker.shortURLCode}.svg`;
    const response = await fetch(sticker_url, { credentials: "include" });
    const data = await response.text();
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(data, "image/svg+xml");
    const svg = svgDoc.querySelector("svg");  
    const premiumBadge =
        sticker.license === "premium"
          ? '<i class="premium-badge fas fa-crown"></i>'
          : "";
    return `
      <div class="sticker" data-id="${sticker.id}" data-svgurl="${sticker_url}" data-license="${sticker.license}">
          ${svg.outerHTML}
          ${premiumBadge}
      </div>
    `;
  },
  loader: () => {
    return `<div class="w-full loader text-center text-muted font-14 d-flex align-items-center justify-content-center w-100"> 
              <i class="mdi mdi-loading mdi-spin me-2"></i> Please wait
            </div>`;
  },
};

//GET CATEGORIES FROM SERVER
const categories = { sticker: [] };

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

//LOAD CATEGORY OPTIONS
async function loadCategories() {
  let categoriesData = await getCategories("sticker");
  const categories_container = sticker_panel_container.querySelector(
    ".sticker_panel_categories"
  );
  categories_container.innerHTML = ``;
  categories_container.insertAdjacentHTML(
    "beforeend",
    categoriesData.sticker
      .map((category) => htmlData.category(category))
      .join("")
  );

  sticker_panel_container
    .querySelectorAll(".sticker_category")
    .forEach((category) => {
      category.addEventListener("click", categoryClick);
    });
}

//GET STICKERS WITH PAGE + LIMIT
async function getStickers(category, page = 1, limit = 15) {
  try {
    const response = await fetch(
      `${env.app_url}/api/stickers?category=${
        category || ""
      }&page=${page}&limit=${limit}`,
      { credentials: "include" }
    );
    const data = await response.json();
    if (!data.success) throw data.message;
    if (data.success) {
      return { stickers: data.stickers || [], total: data.total || 0 };
    }
    return { stickers: [], total: 0 };
  } catch (error) {
    console.log(error);
    return {
      stickers: [],
      total: 0,
      error: error || "Connect to the internet and try again",
    };
  }
}

//LOAD STICKERS WITH PAGINATION
async function loadStickers(category, reset = true) {
  const stickers_container = sticker_panel_container.querySelector(
    ".stickers_container"
  );

  if (reset) {
    stickers_container.innerHTML = htmlData.loader(); // initial loader
    stickerPage = 1;
    activeCategory = category;
    totalStickers = 0;
  } else {
    // 👇 append loader at end for infinite scroll
    stickers_container.insertAdjacentHTML(
      "beforeend",
      `<div class="sticker_loader">${htmlData.loader()}</div>`
    );
  }

  if (isLoadingStickers) return;
  isLoadingStickers = true;

  let { stickers, total, error } = await getStickers(
    activeCategory,
    stickerPage,
    STICKER_LIMIT
  );

  // remove inline loader (if exists)
  const loaderEl = stickers_container.querySelector(".sticker_loader");
  if (loaderEl) loaderEl.remove();

  if (reset) stickers_container.innerHTML = "";

  if (error) {
    stickers_container.innerHTML = `<div class="sticker_panel_error">
      <i class="mdi mdi-alert-circle-outline"></i> ${error}
    </div>`;
    isLoadingStickers = false;
    return;
  }

  if (!stickers.length && reset) {
    stickers_container.innerHTML = `<div class="sticker_panel_error">
      <i class="mdi mdi-alert-circle-outline"></i> No stickers found
    </div>`;
    isLoadingStickers = false;
    return;
  }

  if (reset) totalStickers = total;

  const stickerHTML = await Promise.all(
    stickers.map((sticker) => htmlData.sticker(sticker))
  );

  stickers_container.insertAdjacentHTML("beforeend", stickerHTML.join(""));

  stickers_container.querySelectorAll(".sticker").forEach((sticker) => {
    sticker.addEventListener("click", stickerClick);
  });

  stickerPage++;
  isLoadingStickers = false;
}

//INFINITE SCROLL
function initStickerScroll() {
  const stickers_container = sticker_panel_container.querySelector(
    ".stickers_container"
  );

  stickers_container.addEventListener("scroll", () => {
    if (isLoadingStickers) return;

    const loadedCount = stickers_container.querySelectorAll(".sticker").length;

    if (loadedCount >= totalStickers) return; // stop fetching when all loaded

    if (
      stickers_container.scrollLeft + stickers_container.clientWidth >=
      stickers_container.scrollWidth - 50
    ) {
      loadStickers(activeCategory, false); // load next page
    }
  });
}

//CATEGORY CLICK EVENT
function categoryClick(e) {
  const category_id = e.currentTarget.getAttribute("data-id");
  loadStickers(category_id, true);
}

//STICKER CLICK EVENT
async function stickerClick(e) {
  const src = e.currentTarget.getAttribute("data-svgurl");
  const url = new URL(src);
  url.search = "";
  var svgSrc = url.href;

   const license =
        e?.currentTarget?.getAttribute("data-license");
  if (license == "premium") {
    //CHECK IF USER IS SUBSCRIBE
    if (!window.Premium?.isUserPremium) {
      window.showPremiumContainer();
      toast("You need to be a premium user to use this sticker");
      return;
    }
  }

  fabric.loadSVGFromURL(svgSrc, function (objects, options) {
    var group = fabric.util.groupSVGElements(objects, options);
    if (group.isType("group")) {
      group.fromSVG = true;
    } else {
      group.fromSVG = false;
    }

    group.scaleToWidth(canvas.width / 3);
    group.scaleToHeight(canvas.height / 3);
    canvas.add(group);
    canvas.centerObject(group);
  });

  canvas.renderAll();
  sticker_panel.hide();
}
