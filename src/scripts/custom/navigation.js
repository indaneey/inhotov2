import { alert, confirm, prompt } from "./dialogs";

// Create a global navigation object
window.AppNavigation = {
  currentPage: "homepage",
  availablePages: [
    "homepage",
    "profile",
    "templates",
    "favorites",
    "categories",
  ],
  pages: {},
  navigationHistory: [],
  maxHistoryLength: 4,

  // Initialize pages on load
  initializePages: function () {
    this.availablePages.forEach((pageId) => {
      this.pages[pageId] =
        pageId == "categories"
          ? document.querySelector(`.categories-page`)
          : document.querySelector(`.${pageId}`);
    });
  },

  hideAllPages: function (tryingToGoAnotherPage) {
    Object.values(this.pages).forEach((page) => {
      if (page) {
        this.availablePages.forEach((pageId) => {
          page.classList.remove(`show-${pageId}`);
        });
        page.style.display = "none";
      }
    });

    if (!tryingToGoAnotherPage) {
      this.currentPage = "editor";
      window.history.replaceState({ page: "editor" }, "", window.location.href);
      this.navigationHistory.push("editor");
    }

    document.dispatchEvent(
      new CustomEvent("routeChange", {
        detail: {
          currentPage: !tryingToGoAnotherPage ? "editor" : "homepage",
          params: "",
        },
      })
    );
  },

  // Main navigation function
  navigate: function (pageId, params = {}) {
    this.hideAllPages(true);

    const selectedPage = this.pages[pageId];
    if (selectedPage) {
      selectedPage.style.display = "block";
      selectedPage.classList.add(`show-${pageId}`);

      this.addToHistory(pageId);

      this.currentPage = pageId;

      document.dispatchEvent(
        new CustomEvent("routeChange", {
          detail: {
            currentPage: pageId,
            params: params,
            history: this.navigationHistory,
          },
        })
      );

      switch (pageId) {
        case "templates":
          this.handleTemplatesPage(params);
          break;
        case "favorites":
          this.handleFavoritesPage(params);
          break;
        case "profile":
          this.handleProfilePage(params);
          break;
        case "categories":
          this.handleCategoriesPage();
          break;
      }
    }

    const navLinks = document.querySelectorAll(".footer a");
    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("data-page") === pageId) {
        link.classList.add("active");
      }
    });
  },

  // Page-specific handlers
  handleTemplatesPage: function (params) {
    const { categoryId, categoryTitle } = params;
    if (categoryId && categoryTitle) {
      const categoryTitleElement = document.querySelector(
        ".templates .category-title"
      );
      if (categoryTitleElement) {
        categoryTitleElement.textContent = categoryTitle + " Templates";
      }
      this.loadTemplates(categoryId, categoryTitle);
    }
    else{
      if(window.msnry){
        window.msnry.layout();
      }
    }
  },

  handleFavoritesPage: function (params) {
    if (params.reload) {
      document.dispatchEvent(new CustomEvent("favoritesUpdated"));
    }
  },

  handleProfilePage: async function () {
    const profilePage = document.querySelector(".profile");
    const currentUser = window.Auth?.currentUser;

    if (profilePage) {
      if (!window.Auth?.isLoggedIn) {
        profilePage.querySelector(".login-prompt").style.display = "flex";
        profilePage.querySelector(".logged-in-content").style.display = "none";
      } else {
        profilePage.querySelector(".login-prompt").style.display = "none";
        profilePage.querySelector(".logged-in-content").style.display = "block";

        const avatarEl = profilePage.querySelector(".profile-avatar img");
        if (avatarEl) {
          avatarEl.src = currentUser?.avatar || "../assets/user-avatar.png";
        }

        const profileInfo = profilePage.querySelector(".profile-info");
        if (profileInfo) {
          profileInfo.querySelector("h1").textContent =
            currentUser?.firstname + " " + currentUser?.lastname || "...";
          profileInfo.querySelector("p").textContent = `@${
            currentUser?.username?.toLowerCase().replace(/\s+/g, "") || "..."
          }`;
        }

        profilePage.querySelectorAll(".tab-btn").forEach((tab) => {
          tab.addEventListener("click", () => {
            profilePage
              .querySelectorAll(".tab-btn")
              .forEach((btn) => btn.classList.remove("active"));
            tab.classList.add("active");

            profilePage.querySelectorAll(".tab-content").forEach((section) => {
              section.style.display = "none";
            });

            const tabName = tab.getAttribute("data-tab");
            const content = profilePage.querySelector(`#${tabName}-content`);
            if (content) content.style.display = "block";
          });
        });

        const subscriptionBadge = document.querySelector(".subscription-badge");
      if (window.Premium?.checkPremiumAccess) {
        const isPremium = await window.Premium.checkPremiumAccess();
        if (isPremium) {
          subscriptionBadge.classList.add("premium");
          subscriptionBadge.innerHTML = '<i class="fas fa-crown"></i> Premium';
        } else {
          subscriptionBadge.classList.add("free");
          subscriptionBadge.innerHTML = '<i class="fas fa-user"></i> Free';
        }
      }
    }
  }
},

  handleCategoriesPage: function () {
    const searchInput = document.querySelector(
      ".categories-page .searchBar input"
    );
    const categoriesGrid = document.querySelector(".categories-grid");

    if (!searchInput || !categoriesGrid) return;

    let searchTimeout;
    searchInput.addEventListener("input", (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        window.handleTemplateSearch(e.target.value, categoriesGrid, {
          groupByCategory: true,
          onEmpty: () => window.initializeCategories(),
        });
      }, 300);
    });
  },

  // Helper function to load templates
  loadTemplates: function (categoryId, categoryTitle) {
    window.loadTemplates(categoryId, categoryTitle);
  },

  // History handling
  addToHistory: function (pageId) {
    if (this.navigationHistory[this.navigationHistory.length - 1] !== pageId) {
      this.navigationHistory.push(pageId);
      history.pushState({ page: pageId }, "", "");
    }

    if (this.navigationHistory.length > this.maxHistoryLength) {
      this.navigationHistory.shift();
    }
  },

  handleBackButton: async function () {
    if (this.navigationHistory.length > 1) {
      this.navigationHistory.pop(); // remove current
      const previousPage =
        this.navigationHistory[this.navigationHistory.length - 1] || "homepage";
      this.hideAllPages(true);
      this.navigate(previousPage);
      return;
    }

    if (
      this.currentPage == "homepage" &&
      document.querySelector(".homepage")?.classList.contains("show-homepage")
    ) {
      if (window.activeTemplate) {
        if (
          await confirm(
            "Are you sure you want to exit? Any unsaved changes will be lost."
          )
        ) {
          navigator.app?.exitApp();
        }
        return;
      } else navigator.app?.exitApp();
    }

    this.navigate("homepage");
  },
};

// Initialize navigation
document.addEventListener("DOMContentLoaded", function () {
  AppNavigation.initializePages();

  window.history.replaceState({ page: "homepage" }, "", "");

  document.querySelectorAll("[data-page]").forEach((link) => {
    if (link.tagName == "A") {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const pageId = link.getAttribute("data-page");

        if (link.classList.contains("category")) {
          AppNavigation.navigate("templates", {
            categoryId: link.dataset.id,
            categoryTitle: link.querySelector("span").textContent,
          });
        } else {
          AppNavigation.navigate(pageId);
        }
      });
    }
  });

  // Browser back button
  window.addEventListener("popstate", (e) => {
    if (
      e.state?.actionModal ||
      window.isModalOpened ||
      window.Premium.isModalOpened()
    )
      return;
    AppNavigation.handleBackButton();
  });

  // Cordova back button
  document.addEventListener(
    "backbutton",
    (e) => {
      e.preventDefault();
      if (
        history.state?.actionModal ||
        window.isModalOpened ||
        window.Premium.isModalOpened()
      )
        return;
      AppNavigation.handleBackButton();
    },
    false
  );

  backToEditor.init();
});

// BACK TO EDITOR BUTTON
const backToEditor = {
  buttonContainer: function () {
    const container = document.createElement("div");
    container.className = "back-to-editor-container";
    container.style.display = "none";

    const button = document.createElement("button");
    button.className = "back-to-editor-btn";
    button.innerHTML = '<i class="fas fa-arrow-left"></i> Back to Editor';

    button.addEventListener("click", () => {
      if (window.activeTemplate || canvas.getObjects().length > 3) {
        AppNavigation.hideAllPages();
        container.style.display = "none";
      }
    });

    container.appendChild(button);
    document.body.appendChild(container);
    return container;
  },

  init: function () {
    const container = this.buttonContainer();

    document.addEventListener("routeChange", (event) => {
      const { currentPage } = event.detail;
      if (
        (window.activeTemplate || canvas.getObjects().length > 3) &&
        currentPage !== "editor"
      ) {
        container.style.display = "flex";
      } else {
        container.style.display = "none";
      }
    });
  },
};
