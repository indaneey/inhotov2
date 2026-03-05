import { alert, confirm, prompt, beep } from "./dialogs";
import { ActionModal } from "./actionModal";

document.addEventListener("DOMContentLoaded", () => {
  //CONFIGURATIONS
  let categories = [];
  let trending = []; //NOT USED
  let sections = []; //NOT USED
  let recentTemplates = []; // Add this line to store recent templates

  // Add this near the top of the file, after imports
  window.addToRecentTemplates = (template) => {
    if (!template?.id) return;

    // Ensure we have the template source
    const templateSrc =
      template.src ||
      `${env.app_url}/t/${template.shortURLCode}.json?view=true`;

    // Create template object to save
    const templateToSave = {
      id: template.id,
      src: templateSrc,
      title: template.title,
      license: template.license, // Add license information
    };

    // Get existing recent templates
    let recentTemplates = JSON.parse(
      localStorage.getItem("recentTemplates") || "[]"
    );

    // Remove if already exists
    recentTemplates = recentTemplates.filter((t) => t.id !== template.id);

    // Add to beginning of array
    recentTemplates.unshift(templateToSave);

    // Keep only last 6 items
    recentTemplates = recentTemplates.slice(0, 6);

    // Save to localStorage
    localStorage.setItem("recentTemplates", JSON.stringify(recentTemplates));
  };

  async function home() {
    const homepage = document.querySelector(".homepage");

    // Helper function to format dates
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

    let left = 0;
    const htmlData = {
      category: (category) => {
        if (!category) return "";
        return `
                <div class="category btn" data-id="${category.id}">
                    <div class="category-icon">${category.icon}</div>
                    <span>${
                      category.title
                        ? category.title[0].toUpperCase() +
                          category.title.slice(1)
                        : "Uncategorized"
                    }</span>
                </div>`;
      },
      section: (category) => {
        if (!category) return "";
        return `
                <div class="section" data-id="${category.id}">
                    <div class="section-banner" style="--banner-color: ${
                      category.banner?.color
                    }">
                      <div class="icon">${category.banner?.icon}</div>
                      <div class="text">
                        <h2 class="title">${category.title}</h2>
                        <p class="subtext">${category.subtext}</p>
                      </div>
                    </div>
                                        <div class="section-header">
                        <h2>${
                          category.title
                            ? category.title[0].toUpperCase() +
                              category.title.slice(1)
                            : "Uncategorized"
                        }</h2>
                        <a href="#" class="see-all" data-category-id="${
                          category.id
                        }">See all</a>
                    </div>
                    <div class="items-wrapper">
                        ${(category.templates || [])
                          .slice(0, 5)
                          .map(
                            (template) => `
                            <div class="item" data-id="${template.id}">
                                ${
                                  template.license === "premium"
                                    ? '<i class="premium-badge fas fa-crown"></i>'
                                    : ""
                                }
                                <img alt="${
                                  template.title || "Template"
                                }" src="${env.app_url}/t/${
                              template.shortURLCode
                            }.json?view=true"/>
                            </div>
                        `
                          )
                          .join("")}
                    </div>
                </div>`;
      },
      skeletonSection: (category) => {
        if (!category) return "";
        return `
                <div class="section" data-id="${category.id}">
                    <div class="section-header skeleton">
                        <h2>${
                          category.title
                            ? category.title[0].toUpperCase() +
                              category.title.slice(1)
                            : "Uncategorized"
                        }</h2>
                        <a href="#" class="see-all" data-category-id="${
                          category.id
                        }">See all</a>
                    </div>
                    <div class="items-wrapper">
                        ${Array(5)
                          .fill(0)
                          .map(
                            () => `
                            <div class="item skeleton">
                                <div></div>
                            </div>
                        `
                          )
                          .join("")}
                    </div>
                </div>`;
      },
      skeletonCategory: () => `
                <div class="category skeleton">
                    <div class="category-icon"></div>
                    <span></span>
                </div>
            `,
      recentSections: (recentTemplates, recentEdits) => `
                <div class="recent-tabs-section">
                    <div class="tabs-header">
                        <button class="tab-btn active" data-tab="viewed">Recently Viewed</button>
                        <button class="tab-btn" data-tab="edited">Recent Edits</button>
                    </div>
                    
                    <div class="tab-content active" data-tab="viewed">
                        ${
                          recentTemplates?.length
                            ? `
                            <div class="recent-templates-scroll">
                                <div class="recent-templates">
                                    ${recentTemplates
                                      .slice(0, 5)
                                      .map(
                                        (template) => `
                                        <div class="template recent-template" data-id="${
                                          template.id
                                        }">
                                            <div class="template-preview">
                                                ${
                                                  template.license === "premium"
                                                    ? '<i class="premium-badge fas fa-crown"></i>'
                                                    : ""
                                                }
                                                <img src="${
                                                  template.src
                                                }" alt="${
                                          template.title || "Template"
                                        }">
                                            </div>
                                        </div>
                                    `
                                      )
                                      .join("")}
                                </div>
                            </div>
                        `
                            : '<div class="empty-state">No recently viewed templates</div>'
                        }
                    </div>
                    
                    <div class="tab-content" data-tab="edited">
                        ${
                          recentEdits?.length
                            ? `
                            <div class="recent-templates-scroll">
                                <div class="recent-templates">
                                    ${recentEdits
                                      .slice(0, 5)
                                      .map(
                                        (template) => `
                                        <div class="template recent-template edited-template" data-id="${
                                          template.id
                                        }">
                                            <div class="template-preview">
                                                ${
                                                  template.license === "premium"
                                                    ? '<i class="premium-badge fas fa-crown"></i>'
                                                    : ""
                                                }
                                                <img src="${
                                                  template.thumbnail
                                                }" alt="Recent edit">
                                                <span class="modified-date">${formatDate(
                                                  template.date_updated
                                                )}</span>
                                            </div>
                                            <div class="template-info">
                                                <span class="template-name">Edit ${formatDate(
                                                  template.date_updated
                                                )}</span>
                                            </div>
                                        </div>
                                    `
                                      )
                                      .join("")}
                                </div>
                            </div>
                        `
                            : '<div class="empty-state">No recent edits</div>'
                        }
                    </div>
                </div>
            `,
      trending: (trending) => {
        left += 110;
        return `<div class="trending-card item" data-id="${trending.id}" style="left: ${left}px">
        <div class="thumbnail">
          <img src="${env.app_url}/t/${trending.thumbnail}" alt="${trending.title}" />
          <span class="badge">${trending.badge}</span>
        </div>
      </div>`;
      },
      skeletonTrending: () => `<div class="trending-card skeleton">
        <div class="thumbnail">
          <div></div>
        </div>
        <div class="info">
          <h3></h3>
        </div>
      </div>`,
    };

    // Load categories with skeleton loading
    const categoriesWrapper = document.querySelector(".categories-wrapper");
    const trendingWrapper = document.querySelector(".trending-wrapper");
    const sectionsContainer = document.querySelector(".sections-container");

    if (categoriesWrapper) {
      // Show skeleton categories first (showing 6 placeholders)
      categoriesWrapper.innerHTML = Array(6)
        .fill(0)
        .map(() => htmlData.skeletonCategory())
        .join("");
    }

    if (trendingWrapper) {
      // Show skeleton trending first
      trendingWrapper.innerHTML = Array(6)
        .fill(0)
        .map(() => htmlData.skeletonTrending())
        .join("");
    }

  // SWR: Load from cache first for instant UI
  const cachedData = localStorage.getItem("homepage_data");
  if (cachedData) {
    try {
      const data = JSON.parse(cachedData);
      renderHomeData(data, {
        categoriesWrapper,
        trendingWrapper,
        sectionsContainer,
        homepage
      }, htmlData);
    } catch (e) {
      console.error("Home SWR error:", e);
    }
  }

  // Then fetch fresh data
  try {
    const response = await fetch(`${env.app_url}/api/homepage`, {
      credentials: "include",
    });
    const data = await response.json();
    if (data.success) {
      localStorage.setItem("homepage_data", JSON.stringify(data));
      renderHomeData(data, {
        categoriesWrapper,
        trendingWrapper,
        sectionsContainer,
        homepage
      }, htmlData);
    }
  } catch (error) {
    console.error("Home fetch error:", error);
  }
}

async function renderHomeData(data, containers, htmlData) {
  const { categoriesWrapper, trendingWrapper, sectionsContainer, homepage } = containers;
  if (!data || !data.success) return;

  let categories = data.popularCategories?.reverse() || [];
  let trending = data.trending || [];
  let sections = data.sections || [];

  // Replace skeleton with real categories
  if (categoriesWrapper) {
    categoriesWrapper.innerHTML = categories
      .map((category) => htmlData.category(category))
      .join("");
  }

  // Replace skeleton with real trending
  if (trendingWrapper) {
    // Reset left position for trending items
    let trendingLeft = 0;
    trendingWrapper.innerHTML = trending
      .map((item) => {
        trendingLeft += 110;
        return `<div class="trending-card item" data-id="${item.id}" style="left: ${trendingLeft}px">
        <div class="thumbnail">
          <img src="${env.app_url}/t/${item.thumbnail}" alt="${item.title}" />
          <span class="badge">${item.badge}</span>
        </div>
      </div>`;
      })
      .join("");
  }

  // Replace skeleton with real sections
  if (sectionsContainer) {
    sectionsContainer.innerHTML = sections
        .map((category) => htmlData.skeletonSection(category))
        .join("");
        
    for (let category of sections) {
      try {
        const skeletonSection = sectionsContainer.querySelector(`[data-id="${category.id}"]`);
        if (skeletonSection) {
          skeletonSection.outerHTML = htmlData.section(category);
        } else {
          sectionsContainer.innerHTML += htmlData.section(category);
        }
      } catch (error) {
        console.error("Section render error:", error);
      }
    }

    // Add recent sections
    const recentTemplates = JSON.parse(localStorage.getItem("recentTemplates") || "[]");
    const recentEdits = await window.getTemplatesFromIndexedDB();
    const sortedEdits = recentEdits.sort((a, b) => new Date(b.date_updated) - new Date(a.date_updated));

    if (recentTemplates.length || sortedEdits.length) {
      if(sectionsContainer.querySelector(".recent-tabs-section")) sectionsContainer.querySelector(".recent-tabs-section").remove()
      sectionsContainer.insertAdjacentHTML("afterbegin", htmlData.recentSections(recentTemplates, sortedEdits));
      setupRecentHandlers();
    }
  }
  
  // Re-attach event listeners
  setupHomeInteractions(homepage);
}

function setupRecentHandlers() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tabName = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.remove("active"));
      tabContents.forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      document.querySelector(`.tab-content[data-tab="${tabName}"]`)?.classList?.add("active");
    });
  });

  document.querySelectorAll(".recent-template").forEach((template) => {
    template.addEventListener("click", (e) => {
      const templateId = template.dataset.id;
      const templateSrc = template.querySelector("img").src;
      const templateLicense = template.dataset.license;
      if (template.classList.contains("edited-template")) {
        window.templateClickEdited(null, { id: templateId, src: templateSrc, isEditedTemplate: true, license: templateLicense });
      } else {
        window.templateClick(null, { id: templateId, src: templateSrc, isEditedTemplate: false, license: templateLicense });
      }
    });
  });
}

let homeInteractionsInitialized = false;
function setupHomeInteractions(homepage) {
    if (!homepage) return;
    
    // Only attach listeners once to prevent duplicates
    if (homeInteractionsInitialized) return;
    homeInteractionsInitialized = true;

    // Handle category navigation
    homepage.addEventListener("click", (e) => {
      const category = e.target.closest(".category");
      const seeAllLink = e.target.closest(".see-all");

      if (category) {
        window.AppNavigation.navigate("templates", {
          categoryId: category.dataset.id,
          categoryTitle: category.querySelector("span").textContent,
        });
      } else if (seeAllLink) {
        e.preventDefault();
        window.AppNavigation.navigate("templates", {
          categoryId: seeAllLink.dataset.categoryId,
          categoryTitle: seeAllLink.closest(".section").querySelector("h2").textContent,
        });
      }
    });

    // Template click handler
    homepage.addEventListener("click", (e) => {
      const item = e.target.closest(".item");
      if (item) {
        e.preventDefault();
        window.templateClick(null, { 
          id: item.dataset.id, 
          src: item.querySelector("img").src, 
          isEditedTemplate: false, 
          license: item.dataset.license 
        });
      }
    });

    // Search functionality
    const searchInput = homepage.querySelector(".search-bar input");
    if (searchInput) {
      let searchTimeout;
      searchInput.addEventListener("input", (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
          if (e.target.value.length <= 0) return home();
          window.AppNavigation.navigate("categories");
          const targetSearch = document.querySelector(".categories-page .searchBar input");
          if (targetSearch) {
              targetSearch.value = e.target.value;
              targetSearch.dispatchEvent(new Event("input"));
              targetSearch.focus();
          }
        }, 500);
      });
    }

    // Premium state
    const premium_container = homepage.querySelector(".premium");
    async function updatePremiumState() {
      const isPremium = window.Premium.isUserPremium;
      if (premium_container) {
          premium_container.style.display = isPremium ? "none" : "flex";
      }
    }
    document.addEventListener("premiumAccess", updatePremiumState);
    updatePremiumState();

    const premium_button = homepage.querySelector(".premium-button");
    if (premium_button) {
      premium_button.addEventListener("click", () => window.showPremiumContainer());
    }

    // New project
    const newProjectBtn = homepage.querySelector(".new-project-btn");
    newProjectBtn?.addEventListener("click", () => window.create_project_panel?.createProject(null, true));
  }
  home();
  window.networkStatus.addRefreshItem(home);
});
