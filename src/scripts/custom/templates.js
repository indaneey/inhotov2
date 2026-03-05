import imagesLoaded from "imagesloaded";
import Masonry from "masonry-layout";
import { alert, confirm, prompt, beep } from "./dialogs";

//CONFIGURATIONS
window.activeTemplate = null;
let activeCategory = null;
let isFavorite = false;
let isUserModifiedTemplate = false;
let activeUserModifiedTemplate = null;

let page = 1;
let perPage = 15;
let totalTemplates = 0;
let isLoadingTemplates = false;

//FETCH TEMPLATES DATA FROM PROJECT
(async () => {
  //ON DOCUMENT READY
  const htmlData = {
    template: (template, isFavorite, fromFavorites) => {
      if (!template) return "";
      const premiumBadge =
        template.license === "premium"
          ? '<i class="premium-badge fas fa-crown"></i>'
          : "";
      if (isFavorite && fromFavorites) {
        return `
                        <div class="template" data-id="${template.templateId}" data-license="${template.license}">
                            <img src="${env.app_url}${template.src}" alt="${template.src}">
                            ${premiumBadge}
                            <i class="favoriteBtn fas fa-heart active"></i>
                        </div>
                    `;
      } else {
        return `
                    <div class="template" data-id="${template.id}" data-license="${template.license}">
                       <img src="${env.app_url}/t/${template.shortURLCode}.json?view=true" alt="${template.title}">
                       ${premiumBadge}
                       <i class="favoriteBtn fas fa-heart ${isFavorite}"></i>
                   </div>
               `;
      }
    },
    userModifiedTemplate: (template) => {
      if (!template) return "";
      return `
                    <div class="template userModifiedTemplate" data-id="${template.id}" data-license="${template.license}">
                        <img src="${template.thumbnail}" alt="...">
                        <i class="deleteUserModifiedTemplate mdi mdi-delete"></i>
                    </div>
                `;
    },
    loader: (text) => {
      return `<div class="w-full loader text-center text-muted font-14 d-flex align-items-center justify-content-center w-100" style> 
                                <i class="mdi mdi-loading mdi-spin me-2"></i> ${
                                  text || "Please wait"
                                }
                            </div>`;
    },
    historyTemplate: (template) => {
      if (!template) return "";
      const premiumBadge =
        template.license === "premium"
          ? '<i class="premium-badge fas fa-crown"></i>'
          : "";
      return `
                    <div class="template historyTemplate" data-id="${
                      template.id
                    }" data-license="${template.license}">
                        <img src="${template.thumbnail}" alt="...">
                        ${premiumBadge}
                        <span class="modified-date">${formatDate(
                          template.date_updated
                        )}</span>
                    </div>
                `;
    },
    skeletonTemplate: () => {
      return `
        <div class="template skeleton">
          <div class="skeleton-img"></div>
          <i class="favoriteBtn fas fa-heart"></i>
        </div>
      `;
    },
  };

  const templateContainer = document.querySelector(".templates");
  const backButtons = document.querySelector(".templates .backButton");
  const userModifiedTemplatesDiv = document.querySelector(
    ".userModifiedTemplates-templates"
  );

  let activeCategory = null;

  function toggleFavorite(e) {
    e.preventDefault();
    e.stopPropagation();
    const templateElement = e.currentTarget.closest(".template");
    const templateId = templateElement.getAttribute("data-id");
    const templateSrc = templateElement
      .querySelector("img")
      .src?.replace(env.app_url, "");
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    const favoriteIndex = favorites.findIndex(
      (fav) => fav.templateId === templateId
    );

    if (favoriteIndex !== -1) {
      favorites.splice(favoriteIndex, 1);
      e.currentTarget.classList.remove("active");
    } else {
      favorites.push({ templateId, src: templateSrc });
      e.currentTarget.classList.add("active");
    }

    localStorage.setItem("favorites", JSON.stringify(favorites));
    document.dispatchEvent(new Event("favoritesUpdated"));
  }

  //CREATE YOUR OWN BLANK TEMPLATE
  const createTemplateBtn = templateContainer.querySelector(
    ".createYourOwnTemplate"
  );
  if (createTemplateBtn) {
    createTemplateBtn.addEventListener("click", () => {
      // 🔹 Open your component builder or navigate to template creation page
      window.create_project_panel?.createProject(null, true); // FROM create_project.js
    });
  }

  //CHECK IF URL HAS CATEGORY PARAMETER
  const urlParams = new URLSearchParams(window.location.search);
  const category = urlParams.get("category");
  const templateQuery = urlParams.get("templates");
  // if(urlParams.has('templates')){
  //     toggleTemplates()
  //     loadTemplates(category)
  // }

  //GET ALL elementS
  async function getTemplates(category, page = 1) {
    try {
      if (category === "1234") category = "";
      const response = await fetch(
        `${env.app_url}/api/templates?category=${
          category || ""
        }&page=${page}&limit=${perPage}`,
        { credentials: "include" }
      );
      const data = await response.json();
      if (data.success) {
        totalTemplates = data.total || data.templates.length;
        return data.templates || [];
      }
      return [];
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  window.getTemplates = getTemplates; // Expose for use in home.js

  //LOAD Templates
  // Masonry Instance
  var msnry = new Masonry(".templatesItems", {
    itemSelector: ".template",
    columnWidth: ".template",
    gutter: 5,
    percentPosition: true,
    fitWidth: true,
    transitionDuration: 0,
    containerStyle: {
      position: "relative",
      height: "50px",
      width: "100%",
      textAlign: "center",
    },
  });
  window.msnry = msnry;

  // Ensure images load before layout
  function layoutMasonry() {
    imagesLoaded(".templatesItems", () => {
      msnry.layout();
    });
  }

  async function loadTemplates(category, category_title, reset = true) {
    const templates_container =
      templateContainer.querySelector(".templatesItems");
    const loadingDiv = templateContainer.querySelector(
      ".templatesWrapper .templatesLoading"
    );

    if (reset) {
      page = 1;
      templates_container.innerHTML = ``;
      loadingDiv.innerHTML = htmlData.loader(
        `Loading ${category_title || ""} templates`
      );
      //SCROLL TO TOP
      templates_container.scrollTop = 0;
      msnry.layout();
    } else {
      // Show skeleton loaders for next page
      const skeletonHTML = Array(6).fill(0).map(() => htmlData.skeletonTemplate()).join("");
      loadingDiv.innerHTML = skeletonHTML;
    }

    if (!reset) {
      // remove loader from bottom
      loadingDiv
        .querySelectorAll(".loader")
        .forEach((loader) => loader.remove());
    }

    isLoadingTemplates = true;

    // Update Load More button visibility
    if (window.updateLoadMoreButton) {
      window.updateLoadMoreButton();
    }

    let templates = await getTemplates(category, page);

    activeCategory = category;

    if (!templates || templates.error) {
      if (reset) {
        loadingDiv.innerHTML = `<div class="element_panel_error">
          <i class="mdi mdi-alert-circle-outline"></i>
          ${
            templates.error ||
            "It looks like your internet connection is not active"
          }
        </div>`;
        templates_container.innerHTML = "";
      }
      isLoadingTemplates = false;
      return;
    }

    if (!templates.length && reset) {
      loadingDiv.innerHTML = `
      <div class="element_panel_error">
      <div>
      <i class="mdi mdi-alert-circle-outline"></i>
      No templates found!
      </div>
      <p>Let's create one to get started 🎉</p>
      <button id="createTemplateBtn" class="create-template-btn">
        + Create New Template
      </button>
    </div>
      `;
      templates_container.innerHTML = "";
      isLoadingTemplates = false;

      const createBtn = document.getElementById("createTemplateBtn");
      if (createBtn) {
        createBtn.addEventListener("click", () => {
          // 🔹 Open your component builder or navigate to template creation page
          window.create_project_panel?.createProject(null, true); // FROM create_project.js
        });
      }

      return;
    }

    const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    templates_container.insertAdjacentHTML(
      "beforeend",
      templates
        .map((template) => {
          const isFavorite =
            favorites.findIndex((fav) => fav.templateId === template.id) !== -1
              ? "active"
              : "";
          return htmlData.template(template, isFavorite);
        })
        .join("")
    );

    // Select items just added
    const newElems = Array.from(
      templates_container.querySelectorAll(".template")
    ).slice(-templates.length);

    // Pass new items to Masonry
    msnry.appended(newElems);
    msnry.layout();

    layoutMasonry(); // ensure images loaded before layout

    templates_container.querySelectorAll(".favoriteBtn").forEach((btn) => {
      btn.addEventListener("click", toggleFavorite);
    });

    templates_container.querySelectorAll(".template").forEach((template) => {
      template.addEventListener("click", templateClick);
    });

    isLoadingTemplates = false;
    
    // Update Load More button visibility
    if (window.updateLoadMoreButton) {
      window.updateLoadMoreButton();
    }
  }
  window.loadTemplates = loadTemplates;

  function initTemplateScroll() {
    const templates_container =
      templateContainer.querySelector(".templatesWrapper");
    const templatesItems = templates_container.querySelector(".templatesItems");
    const loadingDiv = templates_container.querySelector(".templatesLoading");
    const loadMoreContainer = document.getElementById("loadMoreContainer");
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    const backToTopBtn = document.getElementById("backToTopBtn");

    // Function to update Load More button visibility
    function updateLoadMoreButton() {
      const loadedCount = templates_container.querySelectorAll(".template").length;
      
      // Hide while loading
      if (isLoadingTemplates) {
        if (loadMoreContainer) loadMoreContainer.style.display = "none";
        return;
      }
      
      if (loadedCount >= totalTemplates) {
        // All templates loaded - show create template message
        if (loadMoreContainer) loadMoreContainer.style.display = "none";
        loadingDiv.innerHTML = ` <div>
            <p>Can't find the perfect template?</p>
            <div>Let's design a new one together 🎉</div>
            <button id="createTemplateBtn" class="create-template-btn">
              + Create New Template
            </button>
          </div>`;

        const createBtn = document.getElementById("createTemplateBtn");
        if (createBtn) {
          createBtn.addEventListener("click", () => {
            window.create_project_panel?.createProject(null, true);
          });
        }
      } else if (loadedCount > 0) {
        // More templates available - show Load More button
        if (loadMoreContainer) loadMoreContainer.style.display = "flex";
        loadingDiv.innerHTML = "";
      }
    }

    // Load More button click handler
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", async () => {
        if (isLoadingTemplates) return;
        
        // Show loading state on button
        loadMoreBtn.disabled = true;
        loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Loading...</span>';
        
        isLoadingTemplates = true;
        page++;
        
        await loadTemplates(activeCategory, null, false);
        
        // Reset button state
        loadMoreBtn.disabled = false;
        loadMoreBtn.innerHTML = '<i class="fas fa-plus-circle"></i> <span>Load More Templates</span>';
        isLoadingTemplates = false;
        
        // Update button visibility after loading
        updateLoadMoreButton();
      });
    }

    // Show/hide back-to-top button on scroll
    templates_container.addEventListener("scroll", () => {
      if (backToTopBtn) {
        if (templates_container.scrollTop > 500) {
          backToTopBtn.style.display = "flex";
        } else {
          backToTopBtn.style.display = "none";
        }
      }
    });

    // Back to top button click handler
    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        templates_container.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      });
    }

    // Expose updateLoadMoreButton for use after initial load
    window.updateLoadMoreButton = updateLoadMoreButton;
  }

  initTemplateScroll();

  //ELEMENT CLICK EVENT
  async function templateClick(e, templateData) {
    const loader = document.querySelector("#templateLoader");
    const abortTemplateRequestContainer = loader.querySelector(
      ".abortTemplateRequestContainer"
    );
    abortTemplateRequestContainer.style.display = "none";
    const abortBtn = abortTemplateRequestContainer.querySelector(
      ".cancel-uploading-template-btn"
    );

    const element_id = e?.currentTarget?.getAttribute("data-id") || templateData?.id;
      console.log(element_id, window.activeTemplate);

    if(!window.activeTemplate){
      window.activeTemplate = element_id;
    } else if(element_id === window.activeTemplate){
      window.AppNavigation.hideAllPages();
      return;
    } else {
      window.activeTemplate = element_id;
    }

    try {
      const license =
        e?.currentTarget?.getAttribute("data-license") || templateData.license;
      // if (license == "premium") {
      //   //CHECK IF USER IS LOGGED IN
      //   if (!window?.Auth?.currentUser) return window.showPremiumContainer();

      //   //CHECK IF USER IS SUBSCRIBE
      //   if (!window.Premium?.isUserPremium)
      //     return window.showPremiumContainer();
      // }

      loader.style.display = "flex"; // Show loader
      //GET LOADER IMAGE FOR TEMPLATE IMAGE
      let loaderImage = loader.querySelector("img");
      const loaderText = loader.querySelector(".loader-text");
      //LOAD TEMPLATE IMAGE
      loaderImage.src =
        e?.currentTarget?.querySelector("img")?.src || templateData?.src;

      //ADD LOADER TO CANVAS CONTAINER
      const canvas_container = document.querySelector(".canvas-container");
      canvas_container.appendChild(loader);

      // SOURCE URL
      const src =
        e?.currentTarget?.querySelector("img")?.src || templateData?.src;

      //CLOSE TEMPLATES
      window.AppNavigation.hideAllPages();

      // Add to recent templates
      window.addToRecentTemplates(
        templateData || {
          id: e?.currentTarget?.getAttribute("data-id"),
          src: src,
          license:
            e?.currentTarget?.getAttribute("data-license") ||
            templateData.license,
        }
      );

      //GET TEMPLATE URL
      const url = new URL(src);
      url.search = "";

      //CREATE ABORTIONCONTROLLER
      const templateRequestAbort = new AbortController();
      const templateRequestAbortSignal = templateRequestAbort.signal;

      //CREATE A TIMEOUT
      const abortTimeout = setTimeout(() => {
        abortTemplateRequestContainer.style.display = "block";
        abortBtn.addEventListener("click", () => {
          templateRequestAbort.abort(`Request cancelled!`);
          loader.style.display = "none"; // Hide loader
          window.AppNavigation.navigate("homepage");
          clearTimeout(abortTimeout);
        });
      }, 5000);

      // GET ELEMENT DATA
      const response =
        !templateData?.isEditedTemplate &&
        (await fetch(url.href, {
          credentials: "include",
          signal: templateRequestAbortSignal,
          headers: {
            'x-app-version': window.VersionGate?.getAppVersion() || env.app_version,
            'x-platform': window.VersionGate?.getPlatform() || 'unknown'
          }
        }));
      let data = !templateData?.isEditedTemplate && (await response.json());

      clearTimeout(abortTimeout);

      // Handle UPDATE_REQUIRED error for legacy apps
      if (data?.error === 'UPDATE_REQUIRED') {
        loader.style.display = "none";
        window.VersionGate?.showUpdateRequiredModal();
        //GO BACK TO PREVIOUS PAGE
        history.back();
        return;
      }

      //IF DATA CONTAINER MESSAGE THEN SHOW IT
      if (data?.message && !data.success) throw { message: data.message };

      if (!data)
        data =
          templateData?.isEditedTemplate &&
          (await getTemplateFromIndexedDB(templateData?.id));


      //SET CURRENT TEMPLATE GLOBAL
      window.currentTemplate = data;
      // CREATE CANVAS -- THIS FUNCTION IS IN THE CREATE_PROJECT.JS FILE
      window.toCreateCanvasDimension(
        canvas,
        data.dimension?.width,
        data.dimension?.height,
        (result) => {
          if (result.success) {
            // ADD OBJECTS TO CANVAS -- THIS FUNCTION IS IN THE CREATE_PROJECT.JS FILE
            window.enlivenObjectsToCanvas(canvas, data.objects, data);

            //SET ACTIVE TEMPLATE
            window.activeTemplate = element_id;
            activeUserModifiedTemplate = null;
            //SET CURRENT TEMPLATE FOR WATERMARK
            window.setCurrentTemplateForWatermark(data);
          } else {
            console.log(result.message);
            throw {
              message: result.message,
            };
          }
        }
      );

      // Track template load
      if (window.Analytics && element_id) {
        window.Analytics.trackTemplateLoad(element_id);
      }

      //LOADING FONTS
      document.addEventListener("fontsLoading", (e) => {
        loader.style.display = "flex";
        if (e.detail.isComponent) {
          loaderImage.style.display = "none";
          loaderText.textContent = "Please wait while component is loading";
        } else {
          loaderText.textContent = "Please wait while fonts are loading";
        }
        abortTemplateRequestContainer.style.display = "none";
      });
      document.addEventListener("fontsLoaded", (e) => {
        loaderText.textContent = "Loading template...";
        loader.style.display = "none";
        loaderImage.style.display = "block";
      });

      //LOADING BACKGROUND IMAGE
      document.addEventListener("backgroundImageLoading", (e) => {
        loaderText.textContent =
          "Please wait while background image is loading";
        loader.style.display = "flex";
        abortTemplateRequestContainer.style.display = "none";
      });
      document.addEventListener("backgroundImageLoaded", async (e) => {
        loaderText.textContent = "Loading template...";
        loader.style.display = "none";
        loaderImage.style.display = "block";
        if (!e.detail.success) {
          //TELL USER THAT THE BACKGROUND IMAGE COULD NOT BE LOADED
          if (
            await confirm(
              "Background image could not be loaded. Do you want to reload the template?",
              null,
              "Background Failed to Load",
              ["Reload", "Cancel"]
            )
          ) {
            templateClick;
          }
        }
        loader.style.display = "none";
      });

      loader.style.display = "none"; // Hide loader

      // CLOSE PANEL
      // history.back();
    } catch (error) {
      console.log(error);
      loader.style.display = "none"; // Hide loader
      alert(
        error.message
          ? error.message
          : "Something went wrong, when loading template. Please try again"
      );
      window.AppNavigation.navigate("homepage");
    }
  }
  window.templateClick = templateClick;
  window.templateClickEdited = templateClick;

  backButtons.addEventListener("click", () => {
    if (window.activeTemplate) {
      window.AppNavigation.hideAllPages();
    } else {
      window.AppNavigation.navigate("homepage");
    }
  });

  // Save user history every 2 minutes
  typeof cordova !== "undefined" &&
    document.addEventListener("pause", onAppPause);
  async function onAppPause() {
    // Handle the pause event
    if (!canvas.getObjects().length > 3) return;

    await window.save_image_file(
      `user_history_${Date.now()}`,
      ".json",
      async (templatesData) => {
        if (!templatesData) return;
        const data = {
          ...templatesData,
          thumbnail: canvas.toDataURL(),
          date_updated: new Date().toISOString(),
          templateId: window.activeTemplate,
          id: `TMP-${Date.now()}`,
        };
        //GET ALL USER MODIFIED TEMPLATES
        const userModifiedTemplates = await getTemplatesFromIndexedDB();
        if (window.activeTemplate || activeUserModifiedTemplate) {
          //CHECK IF TEMPLATE EXISTS BY ID
          let template = userModifiedTemplates.find(
            (template) =>
              template.id === activeUserModifiedTemplate ||
              template.templateId === window.activeTemplate
          );
          if (template) {
            //DELETE SOME PROPERTIES
            template.date_updated = new Date().toISOString();
            template.thumbnail = data.thumbnail;
            template.objects = data.objects;
            template.dimension = data.dimension;

            //UPDATE TEMPLATE
            await updateTemplateInIndexedDB(template.id, template);
          } else {
            activeUserModifiedTemplate = data.id;
            //SAVE TEMPLATE
            await saveTemplateToIndexedDB(data);
          }
        } else {
          //CHECK IF THERE IS MANY OBJETCS IN CANVAS
          if (canvas.getObjects().length > 3) {
            activeUserModifiedTemplate = data.id;
            //SAVE TEMPLATE
            await saveTemplateToIndexedDB(data);
          }
        }
      },
      true
    );
  }

  // Click event for user modified templates
  async function clickModifiedTemplate(e) {
    const loader = document.querySelector("#templateLoader");
    loader.style.display = "flex"; // Show loader
    //GET LOADER IMAGE FOR TEMPLATE IMAGE
    let loaderImage = loader.querySelector("img");
    //LOAD TEMPLATE IMAGE
    loaderImage.src = e.currentTarget.querySelector("img").src;

    //ADD LOADER TO CANVAS CONTAINER
    const canvas_container = document.querySelector(".canvas-container");
    canvas_container.appendChild(loader);

    const element_id = e.currentTarget.getAttribute("data-id");

    // SOURCE URL
    const src = e.currentTarget.querySelector("img").src;
    // REMOVE URL PARAMETERS

    //CLOSE TEMPLATES
    window.AppNavigation.hideAllPages();

    // GET ELEMENT DATA
    const data = await getTemplateFromIndexedDB(element_id);

    // CREATE CANVAS -- THIS FUNCTION IS IN THE CREATE_PROJECT.JS FILE
    window.toCreateCanvasDimension(
      canvas,
      data.dimension?.width,
      data.dimension?.height,
      (result) => {
        if (result.success) {
          // ADD OBJECTS TO CANVAS -- THIS FUNCTION IS IN THE CREATE_PROJECT.JS FILE
          window.enlivenObjectsToCanvas(canvas, data.objects, data);

          activeUserModifiedTemplate = element_id;
          window.activeTemplate = null;
        } else {
          console.log(result.message);
        }
      }
    );

    loader.style.display = "none"; // Hide loader
  }
  // Delete user modified template
  function deleteModifiedTemplate(e) {
    e.preventDefault();
    e.stopPropagation();
    const templateElement = e.currentTarget.closest(".template");
    const templateId = templateElement.getAttribute("data-id");
    const templateSrc = templateElement.querySelector("img").src;
    deleteTemplateFromIndexedDB(templateId).then(() => {
      templateElement.remove();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const likeButtons = document.querySelectorAll(".templatesItems .like-btn");

    // Load favorites from localStorage
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    // Initialize like buttons
    likeButtons.forEach((button) => {
      const templateItem = button.closest(".template-item");
      const templateData = {
        id: templateItem.dataset.id,
        imgSrc: templateItem.querySelector("img").src,
        category: templateItem.dataset.category,
      };

      // Check if template is already favorited
      updateLikeButton(
        button,
        favorites.some((fav) => fav.id === templateData.id)
      );

      button.addEventListener("click", () => {
        const isLiked = button.querySelector("i").classList.contains("fas");

        if (!isLiked) {
          // Add to favorites
          favorites.push(templateData);
          button.querySelector("i").classList.remove("far");
          button.querySelector("i").classList.add("fas");
        } else {
          // Remove from favorites
          favorites = favorites.filter((fav) => fav.id !== templateData.id);
          button.querySelector("i").classList.remove("fas");
          button.querySelector("i").classList.add("far");
        }

        // Save to localStorage
        // Save to localStorage
        localStorage.setItem("favorites", JSON.stringify(favorites));
        document.dispatchEvent(new Event("favoritesUpdated"));
      });
    });
  });

  function updateLikeButton(button, isLiked) {
    const icon = button.querySelector("i");
    if (isLiked) {
      icon.classList.remove("far");
      icon.classList.add("fas");
    } else {
      icon.classList.remove("fas");
      icon.classList.add("far");
    }
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else {
      return `${diffDays} days ago`;
    }
  }

  // Add this new function to load history templates
  async function loadHistoryTemplates() {
    const historyTemplatesDiv = document.querySelector(".history-templates");
    if (!historyTemplatesDiv) return;

    const templates = await getTemplatesFromIndexedDB();
    // Sort templates by date_updated
    const sortedTemplates = templates.sort(
      (a, b) => new Date(b.date_updated) - new Date(a.date_updated)
    );

    // Take only the last 10 templates
    const recentTemplates = sortedTemplates.slice(0, 10);

    historyTemplatesDiv.innerHTML = recentTemplates
      .map((template) => htmlData.historyTemplate(template))
      .join("");

    // Add click handlers
    historyTemplatesDiv.querySelectorAll(".template").forEach((template) => {
      template.addEventListener("click", clickModifiedTemplate);
    });
  }

  // Add search functionality
  const searchInput = document.querySelector(".templates .searchBar input");
  const templatesContainer = document.querySelector(".templatesItems");

  if (searchInput && templatesContainer) {
    let searchTimeout;
    searchInput.addEventListener("input", (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        window.handleTemplateSearch(e.target.value, templatesContainer, {
          onEmpty: () => loadTemplates(), // Reset to default templates view
        });
      }, 500);
    });
  }

})();

function initIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("TemplatesDB", 1);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains("userModifiedTemplates")) {
        db.createObjectStore("userModifiedTemplates", {
          keyPath: "id",
          autoIncrement: true,
        });
      }
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
}

async function saveTemplateToIndexedDB(template) {
  return initIndexedDB().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        ["userModifiedTemplates"],
        "readwrite"
      );
      const store = transaction.objectStore("userModifiedTemplates");
      const request = store.add(template);

      request.onsuccess = () => {
        // Increment save count and trigger local notification
        let saveCount = parseInt(localStorage.getItem('design_save_count') || '0');
        saveCount++;
        localStorage.setItem('design_save_count', saveCount.toString());

        if (saveCount === 2) {
            if (window.NotificationManager) {
                window.NotificationManager.showNotification(
                    "Enjoying inHoto?",
                    "You've already created 2 amazing designs! Would you like to rate us and share your feedback?",
                    { link: "https://play.google.com/store/apps/details?id=com.indaneey.inhoto" }
                );
            }
        }

        resolve();
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  });
}

async function getTemplatesFromIndexedDB() {
  return initIndexedDB().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(["userModifiedTemplates"], "readonly");
      const store = transaction.objectStore("userModifiedTemplates");
      const request = store.getAll();

      request.onsuccess = (event) => {
        resolve(event.target.result);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  });
}
window.getTemplatesFromIndexedDB = getTemplatesFromIndexedDB;

async function deleteTemplateFromIndexedDB(templateId) {
  return initIndexedDB().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        ["userModifiedTemplates"],
        "readwrite"
      );
      const store = transaction.objectStore("userModifiedTemplates");
      const request = store.delete(templateId);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  });
}

async function updateTemplateInIndexedDB(templateId, template) {
  // delete template.id
  return initIndexedDB().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        ["userModifiedTemplates"],
        "readwrite"
      );
      const store = transaction.objectStore("userModifiedTemplates");
      const request = store.put(template);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  });
}

async function getTemplateFromIndexedDB(templateId) {
  return initIndexedDB().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(["userModifiedTemplates"], "readonly");
      const store = transaction.objectStore("userModifiedTemplates");
      const request = store.get(templateId);

      request.onsuccess = (event) => {
        resolve(event.target.result);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  });
}

window.saveTemplateToIndexedDB = saveTemplateToIndexedDB;
window.deleteTemplateFromIndexedDB = deleteTemplateFromIndexedDB;
window.updateTemplateInIndexedDB = updateTemplateInIndexedDB;
window.getTemplateFromIndexedDB = getTemplateFromIndexedDB;
