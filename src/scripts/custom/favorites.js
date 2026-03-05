document.addEventListener("DOMContentLoaded", function () {
  loadFavorites();

  // Listen for favorites updates from templates page
  document.addEventListener("favoritesUpdated", loadFavorites);

  // Handle unlike and use template buttons
  document
    .querySelector(".favorites-grid")
    .addEventListener("click", function (e) {
      const favoriteItem = e.target.closest(".favorite-item");

      if (e.target.closest(".unlike-btn")) {
        removeFromFavorites(favoriteItem.dataset.id);
      } else if (e.target.closest(".use-btn")) {
        openTemplate(favoriteItem.dataset.id);
      }
    });
});

function loadFavorites() {
  const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  const favoritesGrid = document.querySelector(".favorites-grid");
  const emptyState = document.querySelector("#empty-favorites");

  if (favorites.length === 0) {
    emptyState.style.display = "flex";
    favoritesGrid.style.display = "none";
    return;
  }

  emptyState.style.display = "none";
  favoritesGrid.style.display = "grid";

  // Render favorites
  favoritesGrid.innerHTML = favorites
    .map(
      (template) => {
        const id = template.id || template.templateId;
        return `
        <div class="favorite-item" data-id="${id}">
            <img alt="Favorite Template" src="${env.app_url}${template.src || template.imgSrc}"/>
            <div class="favorite-overlay">
                <div class="favorite-info">
                    <span class="favorite-category">${
                      template.category || "Uncategorized"
                    }</span>
                </div>
                <div class="favorite-actions">
                    <button class="unlike-btn">
                        <i class="fas fa-heart"></i>
                    </button>
                    <button class="use-btn">Use Template</button>
                </div>
            </div>
        </div>
    `;
      })
    .join("");
}

function removeFromFavorites(templateId) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  favorites = favorites.filter((fav) => (fav.id || fav.templateId) !== templateId);
  localStorage.setItem("favorites", JSON.stringify(favorites));

  document.dispatchEvent(new Event("favoritesUpdated"));

  // Update both pages
  loadFavorites();

  // Update like button in templates page if it exists
  const templateLikeBtn = document.querySelector(
    `.template-item[data-id="${templateId}"] .like-btn i`
  );
  if (templateLikeBtn) {
    templateLikeBtn.classList.remove("fas");
    templateLikeBtn.classList.add("far");
  }
}

// Import openTemplate function
function openTemplate(templateId) {
  // This is the same function as in templates.js
  const modal = document.createElement("div");
  modal.className = "template-modal";

  modal.innerHTML = `
        <div class="template-modal-content">
            <div class="template-modal-header">
                <h2>Template Preview</h2>
                <button class="close-modal">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="template-modal-body">
                <img src="${getTemplateImage(
                  templateId
                )}" alt="Template Preview"/>
                <div class="template-actions">
                    <button class="download-btn">
                        <i class="fas fa-download"></i>
                        Download
                    </button>
                    <button class="edit-btn">
                        <i class="fas fa-edit"></i>
                        Edit Design
                    </button>
                </div>
            </div>
        </div>
    `;

  document.body.appendChild(modal);

  const closeBtn = modal.querySelector(".close-modal");
  closeBtn.addEventListener("click", () => {
    modal.classList.add("closing");
    setTimeout(() => {
      modal.remove();
    }, 300);
  });

  setTimeout(() => {
    modal.classList.add("show");
  }, 10);

  const downloadBtn = modal.querySelector(".download-btn");
  const editBtn = modal.querySelector(".edit-btn");

  downloadBtn.addEventListener("click", () => {
    console.log("Downloading template:", templateId);
  });

  editBtn.addEventListener("click", () => {
    // Close the modal
    modal.classList.add("closing");
    setTimeout(() => {
      modal.remove();
    }, 300);

    window.templateClick(null, {
      id: templateId,
      src: getTemplateImage(templateId),
    });
  });
}

function getTemplateImage(templateId) {
  return document.querySelector(`[data-id="${templateId}"] img`).src;
}
