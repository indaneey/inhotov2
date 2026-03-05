import { alert, confirm, prompt, toast } from "./dialogs";

// Main Initialization Function
function initProfile() {
  const profilePage = document.querySelector(".profile");
  const menuTrigger = document.querySelector(".menu-trigger");
  const menuDropdown = document.querySelector(".menu-dropdown");
  const logoutBtn = document.querySelector(".menu-item.logout-btn");
  const loginBtn = document.querySelector(".menu-item.login-btn");

  // Update menu visibility based on auth state
  const updateMenuState = async () => {
    const isLoggedIn = window.Auth?.isLoggedIn;
    
    // Toggle Content Visibility
    const loggedInContent = document.querySelector(".logged-in-content");
    const loginPrompt = document.querySelector(".login-prompt");
    
    if (isLoggedIn) {
        if(loggedInContent) loggedInContent.style.display = "block";
        if(loginPrompt) loginPrompt.style.display = "none";
        
        updateUserStats();
        loadUserDesigns();
        
        if (window.Auth?.currentUser) {
            updateProfileUI(window.Auth.currentUser);
        }
    } else {
        if(loggedInContent) loggedInContent.style.display = "none";
        if(loginPrompt) loginPrompt.style.display = "flex";
    }

    if(logoutBtn) logoutBtn.style.display = isLoggedIn ? "flex" : "none";
    if(loginBtn) loginBtn.style.display = isLoggedIn ? "none" : "flex";
  };

  // Listen for auth state changes
  document.addEventListener("userLoggedIn", () => {
    updateMenuState();
    // Refresh profile UI with current user data
    if (window.Auth?.currentUser) {
      updateProfileUI(window.Auth.currentUser);
    }
  });
  document.addEventListener("userLoggedOut", updateMenuState);
  
  // Initial check
  updateMenuState();

  // Handle logout click
  logoutBtn?.addEventListener("click", async () => {
    await window.Auth?.logout();
    menuDropdown?.classList.remove("show");
  });

  // Handle login click
  loginBtn?.addEventListener("click", () => {
    window.Auth?.requestLogin();
    menuDropdown?.classList.remove("show");
  });

  // Toggle menu
  menuTrigger?.addEventListener("click", (e) => {
    e.stopPropagation();
    menuDropdown?.classList.toggle("show");
  });

  // Close menu when clicking outside
  document.addEventListener("click", (e) => {
    if (!menuDropdown?.contains(e.target) && !menuTrigger?.contains(e.target)) {
      menuDropdown?.classList.remove("show");
    }
  });

  // TABS LOGIC
  const tabLinks = document.querySelectorAll(".tab-link");
  const tabContents = document.querySelectorAll(".tab-content");

  tabLinks.forEach(link => {
      link.addEventListener("click", () => {
          // Remove active class from all
          tabLinks.forEach(btn => btn.classList.remove("active"));
          tabContents.forEach(content => content.classList.remove("active"));

          // Add active to current
          link.classList.add("active");
          const tabId = link.getAttribute("data-tab");
          const content = document.getElementById(`${tabId}-content`);
          if(content) content.classList.add("active");

          // Lazy load content if needed
          if(tabId === "designs") loadUserDesigns();
          if(tabId === "liked") loadLikedTemplates();
      });
  });

  // BUTTON EVENT LISTENERS
  const goPremiumBtn = document.querySelector(".go-premium-btn");
  if(goPremiumBtn) {
      goPremiumBtn.addEventListener("click", () => {
          if(window.showPremiumContainer) {
              window.showPremiumContainer();
          } else {
              console.error("showPremiumContainer not found");
          }
      });
  }

  const createNewBtns = document.querySelectorAll(".create-new-btn, .browse-templates-btn");
  createNewBtns.forEach(btn => {
      btn.addEventListener("click", () => {
         // If browse templates, go home
         if(btn.classList.contains("browse-templates-btn")) {
             window.AppNavigation.navigate("homepage");
         } else {
             // Create New Project panel
             // Check if create_project_panel is available
             if(window.create_project_panel?.createProject) {
                 window.create_project_panel.createProject(null, true);
             } else {
                  // Fallback: click the hidden button or navigation
                  const createProjectBtn = document.querySelector("#create_project_btn");
                  if(createProjectBtn) createProjectBtn.click();
             }
         }
      });
  });

  // Manage Subscription Button (Cancel Flow)
  const manageSubBtn = document.querySelector(".toggle-renewal-btn");
  if(manageSubBtn) {
      manageSubBtn.addEventListener("click", () => {
          if(window.Premium?.cancelUserSubscription) {
              window.Premium.cancelUserSubscription();
          } else {
              console.error("Premium module logic not loaded");
          }
      });
  }

  //SUBSCRIPTION LOGIC
  const subscriptionTab = async () => {
    const isPremium = await window.Premium.isUserPremium;
    const subscriptionData = window.Premium?.subscriptionData;

    const subContent = document.getElementById("subscription-content");
    const freeCard = subContent.querySelector(".subscription-card:not(.premium-active)");
    const premiumCard = subContent.querySelector(".subscription-card.premium-active");

    const userSubscription = {
      plan: isPremium ? "premium" : "free",
      nextBillingDate: subscriptionData?.nextBilling,
      autoRenewal: subscriptionData?.status === "active",
      planType: subscriptionData?.plan,
    };

    function formatDate(dateStr) {
        if(!dateStr) return "--/--/----";
        const options = { year: "numeric", month: "long", day: "numeric" };
        return new Date(dateStr).toLocaleDateString("en-US", options);
    }

    if (isPremium) {
      if(freeCard) freeCard.style.display = "none";
      if(premiumCard) {
          premiumCard.style.display = "block";
          
          // Populate Info
          const subTypeEl = document.getElementById("sub-type");
          if(subTypeEl) subTypeEl.textContent = userSubscription.internal == "yearly" ? "Yearly" : userSubscription.internal == "monthly" ? "Monthly" : "Weekly";
          
          const subDateEl = document.getElementById("sub-date");
          if(subDateEl) subDateEl.textContent = formatDate(userSubscription.nextBillingDate);

          const subStatusEl = document.getElementById("sub-status");
          if(subStatusEl) {
              subStatusEl.innerHTML = userSubscription.autoRenewal 
                ? '<span class="text-success"><i class="fas fa-check-circle"></i> Active (Auto-renew)</span>'
                : '<span class="text-warning"><i class="fas fa-exclamation-circle"></i> Expiring Soon</span>';
          }
      }
    } else {
      if(premiumCard) premiumCard.style.display = "none";
      if(freeCard) freeCard.style.display = "block";
    }
  };
  
  subscriptionTab();
  document.addEventListener("premiumAccess", subscriptionTab);
}

// Execute Initialization
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initProfile);
} else {
  initProfile();
}


// STATS FUNCTION
async function updateUserStats() {
    const designsCountEl = document.getElementById("stat-designs");
    const likesCountEl = document.getElementById("stat-likes");

    try {
        // Get designs from IndexedDB
        const templates = await window.getTemplatesFromIndexedDB?.() || [];
        if(designsCountEl) designsCountEl.textContent = templates.length;
        
        // Get likes from localStorage
        const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
        if(likesCountEl) likesCountEl.textContent = favorites.length;

    } catch (e) {
        console.log("Error loading stats", e);
    }
}

async function loadUserDesigns() {
    const container = document.querySelector(".designs-grid");
    const emptyState = document.querySelector("#designs-content .empty-state");
    
    if(!container) return;
    
    // Clear current except if already loaded? (Simple re-render for now)
    container.innerHTML = "";

    try {
        const templates = await window.getTemplatesFromIndexedDB?.() || [];
        
        if(templates.length === 0) {
            emptyState.style.display = "block";
            return;
        }
        
        emptyState.style.display = "none";
        
        templates?.reverse()?.forEach(t => {
            const item = document.createElement("div");
            item.className = "gallery-item";
            item.setAttribute("data-id", t.id);
            item.setAttribute("data-license", t.license || "free");
            item.innerHTML = `
                <img src="${t.thumbnail || '../assets/placeholder.png'}" loading="lazy">
                <div class="item-overlay">
                    <button class="overlay-btn delete-btn" title="Delete"><i class="fas fa-trash"></i></button>
                    &nbsp;
                    <button class="overlay-btn edit-btn" title="Edit"><i class="fas fa-pen"></i></button>
                </div>
            `;
            
            // Interaction
            const openDesign = (e) => {
                e.stopPropagation();
                // Ensure templateData has necessary flags
                const templateData = {
                    ...t,
                    isEditedTemplate: true,
                    src: t.thumbnail // Use thumbnail as preview source if needed
                };
                window.templateClickEdited(e, templateData);
            };

            item.querySelector(".edit-btn").addEventListener("click", openDesign);
            item.addEventListener("click", openDesign); // Also open on item click
            
             item.querySelector(".delete-btn").addEventListener("click", async (e) => {
                e.stopPropagation();
                if(await confirm("Delete this design?")) {
                    await window.deleteTemplateFromIndexedDB(t.id);
                    loadUserDesigns(); // Reload
                    updateUserStats();
                    toast("Design deleted");
                }
            });

            container.appendChild(item);
        });

    } catch (e) {
        console.error("Error loading designs", e);
    }
}

async function loadLikedTemplates() {
    const container = document.querySelector(".liked-grid");
    const emptyState = document.querySelector("#liked-content .empty-state");
    if(!container) return;
    
    container.innerHTML = "";
    
    const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    
    if(favorites.length === 0) {
        emptyState.style.display = "block";
        return;
    }
    emptyState.style.display = "none";
    
    favorites?.reverse()?.forEach(fav => {
        const item = document.createElement("div");
        item.className = "gallery-item";
        item.setAttribute("data-id", fav.templateId || fav.id);
        item.setAttribute("data-license", fav.license || "free");
         const imgSrc = fav.src || fav.imgSrc || fav.thumbnail;
         // Handle relative URLs
         const fullSrc = imgSrc?.startsWith("http") ? imgSrc : `${env.app_url || ''}${imgSrc}`;

        item.innerHTML = `
            <img src="${fullSrc}" loading="lazy">
            <div class="item-overlay">
                <button class="overlay-btn unlike-btn" title="Remove"><i class="fas fa-heart"></i></button>
                 &nbsp;
                <button class="overlay-btn open-btn" title="Use"><i class="fas fa-arrow-right"></i></button>
            </div>
        `;
        
        const openFavorite = (e) => {
            e.stopPropagation();
            const templateData = {
                id: fav.templateId || fav.id,
                src: fullSrc,
                license: fav.license || 'free'
            };
            if(window.templateClick) {
                window.templateClick(null, templateData);
            } else {
                console.error("templateClick not found");
            }
        };

        item.querySelector(".open-btn").addEventListener("click", openFavorite);
        item.addEventListener("click", openFavorite); // Also open on item click

        item.querySelector(".unlike-btn").addEventListener("click", (e) => {
            e.stopPropagation();
             // Import remove function logic or dispatch event?
             // Best to use existing Favorites logic if possible window.removeFromFavorites? 
             // Logic repeated here for simplicity or need to expose it globally.
             // Checking favorites.js... logic was standardized.
             // Let's just manually update LS and dispatch event.
             const favId = fav.templateId || fav.id;
             const newFavs = favorites.filter(f => (f.id || f.templateId) !== favId);
             localStorage.setItem("favorites", JSON.stringify(newFavs));
             document.dispatchEvent(new Event("favoritesUpdated"));
             loadLikedTemplates(); // Reload self
        });

        container.appendChild(item);
    });
}


// Location data management
async function initLocationSelects() {
  const countrySelect = document.getElementById("country");
  const stateSelect = document.getElementById("state");
  const citySelect = document.getElementById("city");

  if(!countrySelect) return; // Guard

  try {
    // Fetch countries data
    const countriesResponse = await fetch(
      "https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/countries.json"
    );
    const countries = await countriesResponse.json();

    // Sort countries by name
    countries.sort((a, b) => a.name.localeCompare(b.name));

    // Populate countries
    countries.forEach((country) => {
      const option = new Option(country.name, country.iso2);
      countrySelect.add(option);
    });

    // Handle country change
    countrySelect.addEventListener("change", async (e) => {
      const selectedCountry = e.target.value;
      await updateStates(selectedCountry);
      citySelect.innerHTML = '<option value="">City</option>';
    });

    // Handle state change
    stateSelect.addEventListener("change", async (e) => {
      const selectedCountry = countrySelect.value;
      const selectedState = e.target.value;
      await updateCities(selectedCountry, selectedState);
    });

    async function updateStates(countryCode) {
      stateSelect.innerHTML = '<option value="">State</option>';
      if (!countryCode) return;

      try {
        // Fetch states data
        const statesResponse = await fetch(
          "https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/states.json"
        );
        const allStates = await statesResponse.json();

        // Filter states for selected country
        const states = allStates.filter(
          (state) => state.country_code === countryCode
        );

        // Sort states by name
        states.sort((a, b) => a.name.localeCompare(b.name));

        states.forEach((state) => {
          const option = new Option(state.name, state.state_code);
          stateSelect.add(option);
        });
      } catch (error) {
        console.error("Error fetching states:", error);
      }
    }

    async function updateCities(countryCode, stateCode) {
      citySelect.innerHTML = '<option value="">City</option>';
      if (!countryCode || !stateCode) return;

      try {
        // Fetch cities data
        const citiesResponse = await fetch(
          "https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/cities.json"
        );
        const allCities = await citiesResponse.json();

        // Filter cities for selected state and country
        const cities = allCities.filter(
          (city) =>
            city.country_code === countryCode && city.state_code === stateCode
        );

        // Sort cities by name
        cities.sort((a, b) => a.name.localeCompare(b.name));

        cities.forEach((city) => {
          const option = new Option(city.name, city.name);
          citySelect.add(option);
        });
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    }
  } catch (error) {
    console.error("Error initializing location selects:", error);
  }
}

// Add loading indicators
function showLoading(selectElement) {
  if(selectElement) {
      selectElement.disabled = true;
      selectElement.style.opacity = "0.7";
  }
}

function hideLoading(selectElement) {
  if(selectElement) {
      selectElement.disabled = false;
      selectElement.style.opacity = "1";
  }
}

// Update the populateFormWithUserData function
function populateFormWithUserData() {
  const currentUser = window.Auth?.currentUser;
  if (!currentUser) return;

  const fields = [
    "firstname",
    "lastname",
    "username",
    "email",
    "phone",
    "bio",
    "website",
  ];

  fields.forEach((field) => {
    const input = document.getElementById(field);
    if(input) {
         if (field === "bio" || field === "website" || field === "phone") {
            input.value = currentUser?.info?.[field] || "";
        } else {
            input.value = currentUser[field] || "";
        }
    }
  });

  // Handle location fields with loading states
  if (currentUser?.info?.country) {
    const countrySelect = document.getElementById("country");
    if(countrySelect) {
        showLoading(countrySelect);
        countrySelect.value = currentUser.info.country;
        countrySelect.dispatchEvent(new Event("change"));

        setTimeout(() => {
        hideLoading(countrySelect);
        if (currentUser?.info?.state) {
            const stateSelect = document.getElementById("state");
            if(stateSelect) {
                showLoading(stateSelect);
                stateSelect.value = currentUser?.info?.state;
                stateSelect.dispatchEvent(new Event("change"));

                setTimeout(() => {
                hideLoading(stateSelect);
                if (currentUser?.info?.city) {
                    const citySelect = document.getElementById("city");
                    if(citySelect) {
                        showLoading(citySelect);
                        citySelect.value = currentUser?.info?.city;
                        setTimeout(() => hideLoading(citySelect), 300);
                    }
                }
                }, 300);
            }
        }
        }, 300);
    }
  }
}

// Initialize when document is ready
document.addEventListener("DOMContentLoaded", () => {
    
  // --- Initialize Edit Modal Logic ---
  const editBtn = document.querySelector(".edit-profile-btn");
  const modal = document.querySelector(".edit-profile-modal");
  const closeBtn = modal?.querySelector(".close-button");
  const cancelBtn = modal?.querySelector(".cancel-btn");
  const form = modal?.querySelector(".edit-profile-form");
  let locationSelectsInitialized = false;

  if (editBtn && modal) {
      editBtn.addEventListener("click", () => {
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";

        if (!locationSelectsInitialized) {
          initLocationSelects();
          locationSelectsInitialized = true;
        }
        populateFormWithUserData();
      });

      const hideModal = () => {
        modal.style.display = "none";
        document.body.style.overflow = "";
        form?.reset();
      };

      closeBtn?.addEventListener("click", hideModal);
      cancelBtn?.addEventListener("click", hideModal);
      
      form?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector(".save-btn");
        if(submitBtn) submitBtn.textContent = "Saving...";

        try {
          const formData = new FormData(form);
          const userData = Object.fromEntries(formData);

          const user = {
            firstname: userData.firstname,
            lastname: userData.lastname,
            username: userData.username,
            info: {
              country: userData.country,
              state: userData.state,
              city: userData.city,
              phone: userData.phone,
              bio: userData.bio,
              website: userData.website,
            },
          };

          const response = await window.Auth.updateUser(user);

          if (response.success) {
            hideModal();
            updateProfileUI(response.user);
            toast("Profile updated successfully");
          } else {
            alert(response.message || "Failed to update profile");
          }
        } catch (error) {
          console.error("Error updating profile:", error);
          alert("An error occurred while updating your profile");
        } finally {
            if(submitBtn) submitBtn.textContent = "Save Changes";
        }
      });
  }
});


// Helper function to update UI after successful update
async function updateProfileUI(user) {
  const profileName = document.querySelector(".user-name");
  const profileUsername = document.querySelector(".user-handle");
  const profileAvatar = document.querySelector("#profile-avatar-img");
  const locationText = document.querySelector(".location-text");
  const locationBadge = document.querySelector(".location-badge");

  if (profileName) profileName.textContent = `${user.firstname} ${user.lastname}`.trim() || "User";
  if (profileUsername) profileUsername.textContent = `@${user.username}` || "@user";
  if (profileAvatar && user.avatar) profileAvatar.src = user.avatar;
  
  if(locationText && user.info?.country) {
      locationText.textContent = user.info.country;
      locationBadge.style.display = "inline-flex";
  }
  
  // also update fields in form if open? populateFormWithUserData already does this on open
  updateUserStats();
}
