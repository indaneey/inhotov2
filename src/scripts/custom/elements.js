import { iPanel } from "./iPanel";
import { iMenu } from "./iMenu";
import "../jscolor.min.js";
import { alert, confirm, prompt, beep, toast } from "./dialogs";

var property_panel = document.querySelector(".property-panel");
var modifyBar = document.querySelector(".modifyBar");
const addElements = document.querySelector("#addElements");
var panel = document.querySelector(".panel");
var cancel_panel_header_icon = document.querySelector(
  ".cancel_panel_header_icon"
);

var element_panel = new iPanel("element");

element_panel.template = `
    <div class="element_panel">
        <div class="element_panel_header">
            <div class="upload_element">
                <input type="file" id="input_element_file" accept=".json" style="display: none">
                <button for="input_element_file" class="upload_element_btn">
                    Upload component
                </button>
            </div>
        </div>
        <div class="element_panel_body">
            <div class="element_panel_categories"></div>
            <div class="elements_container"></div>
        </div>
    </div>
`;

var checkLoad = 0;
var element_panel_container = element_panel.selector;

// pagination state
let elementPage = 1;
const ELEMENT_LIMIT = 15;
let totalElements = 0;
let isLoadingElements = false;
let activeCategory = null;

function addElementsFnc(event) {
  if (checkLoad == 0) {
    element_panel.init({
      tab_name: "Components",
      panel_icon: '<i class="mdi mdi-select-group"></i>',
    });
    element_panel_container = element_panel.selector;
    element_panel.show();
    checkLoad = 1;

    //UPLOAD ELEMENT FUNCTION
    function uploadElement() {
      var input_element_file = element_panel_container.querySelector("#input_element_file");
      var upload_element_btn = element_panel_container.querySelector(".upload_element_btn");

      upload_element_btn.addEventListener("click", function () {
        input_element_file?.click();
      });
      input_element_file.addEventListener("input", function (e) {
        var file = e.target.files[0];
        if (file.type !== "application/json") {
          alert("Please upload JSON file");
          return;
        }

        var reader = new FileReader();
        reader.onload = function (e) {
          const data = JSON.parse(e.target.result);
          window.enlivenObjectsToCanvas(canvas, [data]);
          canvas.renderAll();
          element_panel.hide();
        };
        reader.readAsText(file);
      });
    }
    uploadElement();

    loadCategories();
    loadElements();

    initElementScroll();

    window.addEventListener("online", function () {
      uploadElement();
      loadCategories();
      loadElements();
    });
    window.addEventListener("offline", function () {
      console.log("offline");
    });
  } else {
    element_panel.show();
  }
}

addElements.addEventListener("click", addElementsFnc);

const htmlData = {
  category: (category) => {
    if (!category) return "";
    return `
      <div data-id="${category.id}" class="element_category btn">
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
  element: (element) => {
    if (!element) return "";
    const premiumBadge =
        element.license === "premium"
          ? '<i class="premium-badge fas fa-crown"></i>'
          : "";
    return `
      <div class="element" data-id="${element.id}" data-license="${element.license}" >
        <img src="${env.app_url}/e/${element.shortURLCode}.json?view=true" alt="${element.title}">
        ${premiumBadge}
      </div>
    `;
  },
  loader: () => {
    return `<div class="w-full loader text-center text-muted font-14 d-flex align-items-center justify-content-center w-100"> 
      <i class="mdi mdi-loading mdi-spin me-2"></i> Please wait
    </div>`;
  },
  inlineLoader: () => {
    return `<div class="element_loader d-flex align-items-center justify-content-center w-100 p-2"> 
      <i class="mdi mdi-loading mdi-spin me-2"></i> Loading...
    </div>`;
  },
};

//GET CATEGORIES FROM SERVER
const categories = { element: [] };
async function getCategories(type) {
  const response = await fetch(`${env.app_url}/api/categories?type=${type}`, {
    credentials: "include",
  });
  const data = await response.json();
  if (data.success) categories[type] = data.categories || [];
  return categories;
}

async function loadCategories() {
  let categories = await getCategories("element");
  const categories_container = element_panel_container.querySelector(
    ".element_panel_categories"
  );
  categories_container.innerHTML = `<span data-id="" class="category btn text-xs p-3 btn-outline-primary">All</span>`;
  categories_container.insertAdjacentHTML(
    "beforeend",
    categories.element.map((category) => htmlData.category(category)).join("")
  );

  element_panel_container
    .querySelectorAll(".element_category")
    .forEach((category) => {
      category.addEventListener("click", categoryClick);
    });
}

//API call with page + limit
async function getElements(category, page = 1, limit = ELEMENT_LIMIT) {
  try {
    const response = await fetch(
      `${env.app_url}/api/elements?category=${
        category || ""
      }&page=${page}&limit=${limit}`,
      { credentials: "include" }
    );
    const data = await response.json();
    if (data.success) {
      return { elements: data.groupElements || [], total: data.total || 0 };
    }
    return { elements: [], total: 0 };
  } catch (error) {
    console.log(error);
    return {
      elements: [],
      total: 0,
      error: "Connect to the internet and try again",
    };
  }
}

//LOAD ELEMENTS
async function loadElements(category, reset = true) {
  const elements_container = element_panel_container.querySelector(
    ".elements_container"
  );

  if (reset) {
    elements_container.innerHTML = htmlData.loader();
    elementPage = 1;
    activeCategory = category;
    totalElements = 0;
  } else {
    elements_container.insertAdjacentHTML("beforeend", htmlData.inlineLoader());
  }

  if (isLoadingElements) return;
  isLoadingElements = true;

  let { elements, total, error } = await getElements(
    activeCategory,
    elementPage,
    ELEMENT_LIMIT
  );

  // remove inline loader
  const loaderEl = elements_container.querySelector(".element_loader");
  if (loaderEl) loaderEl.remove();

  if (reset) elements_container.innerHTML = "";

  if (error) {
    elements_container.innerHTML = `<div class="element_panel_error">
      <i class="mdi mdi-alert-circle-outline"></i> ${error}
    </div>`;
    isLoadingElements = false;
    return;
  }

  if (!elements.length && reset) {
    elements_container.innerHTML = `<div class="element_panel_error">
      <i class="mdi mdi-alert-circle-outline"></i> No elements found
    </div>`;
    isLoadingElements = false;
    return;
  }

  if (reset) totalElements = total;

  elements_container.insertAdjacentHTML(
    "beforeend",
    elements.map((element) => htmlData.element(element)).join("")
  );

  elements_container.querySelectorAll(".element").forEach((element) => {
    element.addEventListener("click", elementClick);
  });

  elementPage++;
  isLoadingElements = false;
}

// Infinite scroll init (horizontal)
function initElementScroll() {
  const elements_container = element_panel_container.querySelector(
    ".elements_container"
  );

  elements_container.addEventListener("scroll", () => {
    if (isLoadingElements) return;

    const loadedCount = elements_container.querySelectorAll(".element").length;
    if (loadedCount >= totalElements) return; // all loaded, stop

    if (
      elements_container.scrollLeft + elements_container.clientWidth >=
      elements_container.scrollWidth - 50
    ) {
      loadElements(activeCategory, false);
    }
  });
}

//CATEGORY CLICK EVENT
function categoryClick(e) {
  const category_id = e.currentTarget.getAttribute("data-id");
  loadElements(category_id);
}

//ELEMENT CLICK EVENT
async function elementClick(e) {
  const src = e.currentTarget.querySelector("img").src;
  const url = new URL(src);
  url.search = "";

   const license =
        e?.currentTarget?.getAttribute("data-license");
  if (license == "premium") {
    //CHECK IF USER IS SUBSCRIBE
    if (!window.Premium?.isUserPremium) {
      window.showPremiumContainer();
      toast("You need to be a premium user to use this component");
      return;
    }
  }

  const response = await fetch(url.href, { credentials: "include" });
  const data = await response.json();

  window.enlivenObjectsToCanvas(canvas, [data]);
  canvas.renderAll();
  element_panel.hide();
}
