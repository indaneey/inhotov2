async function initializeCategories() {
  console.log("initializeCategories");
  const categoriesGrid = document.querySelector(".categories-grid");

  // Show skeleton loading first
  categoriesGrid.innerHTML = Array(6)
    .fill(0)
    .map(
      () => `
            <div class="category skeleton">
                <div class="category-icon"></div>
                <span></span>
            </div>
        `
    )
    .join("");

  // SWR Logic
  const cachedCategories = localStorage.getItem("categories_data");
  if (cachedCategories) {
    try {
      const data = JSON.parse(cachedCategories);
      renderCategories(data, categoriesGrid);
    } catch (e) {
      console.error("Categories SWR error:", e);
    }
  }

  // Load real categories
  try {
    const response = await fetch(`${env.app_url}/api/categories?type=template&include=templates`, {
      credentials: "include",
    });
    const data = await response.json();

    if (data.success) {
      localStorage.setItem("categories_data", JSON.stringify(data));
      renderCategories(data, categoriesGrid);
    }
  } catch (error) {
    console.error("Error loading categories:", error);
    if (!categoriesGrid.querySelector(".category")) {
        categoriesGrid.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-circle"></i>
                <p>Failed to load categories</p>
            </div>
        `;
    }
  }
}

function renderCategories(data, categoriesGrid) {
  const categories = data.categories || [];
  if (categories.length === 0) return;

  // Replace skeleton with real categories
  categoriesGrid.innerHTML = categories
    .map(
      (category) => `
            <div class="category" data-id="${category.id}">
                <div class="category-icon">${category.icon}</div>
                <span>${
                  category.title
                    ? category.title[0].toUpperCase() +
                      category.title.slice(1)
                    : "Uncategorized"
                }</span>
            </div>
        `
    )
    .join("");

  // Add click handlers
  document
    .querySelectorAll(".categories-grid .category")
    .forEach((category) => {
      category.addEventListener("click", () => {
        AppNavigation.navigate("templates", {
          categoryId: category.dataset.id,
          categoryTitle: category.querySelector("span").textContent,
        });
      });
    });
}
window.initializeCategories = initializeCategories;
// Initialize categories when page loads
document.addEventListener("DOMContentLoaded", async () => {
  await initializeCategories();
  //ADD REFRESH ITEMS TO NETWORK STATUS
  window.networkStatus.addRefreshItem(initializeCategories);
});
