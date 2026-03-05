// GLOBAL CHECK IF ANY PANEL IS OPEN
window.isModalOpened = false;
export class iPanel {
  constructor(panel_name) {
    this.panel_name = panel_name || "dialog";
    this.template;
    this.active = false;
    this.variant = "";
    this.drawer = null;
    this.resizeHandler = null;
    this.selector = null;
    this._startY = 0;
    this._currentY = 0;
    this._dragging = false;

    this.hide = () => {
      this.active = false;

      window.isModalOpened = false;

      const panelEl = document.querySelector(`${this.panel_name}-panel`);

      if (!panelEl) return;

      const panel = panelEl.querySelector(".panel");
      if (panel) {
        panel.classList.remove("panel_active");
        setTimeout(() => panelEl.remove(), 300);
      } else {
        panelEl.remove();
      }

      window.removeEventListener("resize", this.resizeHandler);
      window.removeEventListener("popstate", this.handleBackButton);
      document.removeEventListener("backbutton", this.handleBackButton);

      document.removeEventListener("click", this.outsideClick, true);
    };
  }

  init({ tab_name = "", panel_icon = "", variant = "" } = {}) {
    this.variant = variant;
    tab_name = tab_name || "New Panel";
    panel_icon = panel_icon || `<i class="fas fa-image"></i>`;

    const isMobile = () => window.innerWidth <= 760;
    const getCurrentVariant = () =>
      this.variant === "modal" || this.variant === "bottom-sheet"
        ? this.variant
        : isMobile()
        ? "bottom-sheet"
        : "modal";

    const currentVariant = getCurrentVariant();

    const template = document.createElement("template");
    const script_tag = document.createElement("script");
    script_tag.innerHTML = this.script;

    template.innerHTML = `
      <div class="overlay"></div>
      <div class="panel ${
        currentVariant === "bottom-sheet" ? "panel_sheet" : "panel_modal"
      }" data-variant="${currentVariant}">
        <div class="panel_grab_handle">
          <span class="handler"></span>
        </div>
        <div class="cancel_panel_container">
          <span>
            ${panel_icon}
            <small style="padding-left: 5px;">${tab_name}</small>
          </span>
          <i id="cancel_panel_button" class="fas fa-times btn"></i>
        </div>
        <div class="property-panel">
          ${this.template}
        </div>
      </div>
    `;

    const drawer = document.createElement(`${this.panel_name}-panel`);
    drawer.classList.add('panel-container')
    if (document.querySelector(`${this.panel_name}-panel`)) return;

    //ADD THIS INSTANCE TO THE ELEMENT
    drawer.instance = this;

    drawer.appendChild(template.content.cloneNode(true));
    drawer.appendChild(script_tag);
    this.drawer = drawer;
    this.selector = drawer;

    document.body.appendChild(drawer);

    const panel = drawer.querySelector(".panel");

    // ✅ Resize logic
    if (!["modal", "bottom-sheet"].includes(this.variant)) {
      this.resizeHandler = () => {
        const isNowMobile = isMobile();
        const newVariant = isNowMobile ? "bottom-sheet" : "modal";
        const oldVariant = panel.getAttribute("data-variant");

        if (newVariant !== oldVariant) {
          panel.setAttribute("data-variant", newVariant);
          panel.classList.remove("panel_modal", "panel_sheet");
          panel.classList.add(
            newVariant === "modal" ? "panel_modal" : "panel_sheet"
          );
        }
      };
      window.addEventListener("resize", this.resizeHandler);
    }

    // ✅ Drag handle for bottom-sheet swipe
    const grab = drawer.querySelector(".panel_grab_handle");
    if (grab && currentVariant === "bottom-sheet") {
      grab.addEventListener("touchstart", (e) => {
        this._startY = e.touches[0].clientY;
        this._dragging = true;
        panel.style.transition = "none";
      });

      grab.addEventListener("touchmove", (e) => {
        if (!this._dragging) return;
        this._currentY = e.touches[0].clientY - this._startY;
        if (this._currentY > 0) {
          panel.style.transform = `translateY(${this._currentY}px) translateX(-50%)`;
        }
      });

      grab.addEventListener("touchend", () => {
        this._dragging = false;
        panel.style.transition = "";
        if (this._currentY > 100) {
          // CONTINUE SWIPING TO DOWN
          let panel = drawer.querySelector(".panel");
          let currentY = this._currentY;

          // ADD ANIMATION
          const animate = () => {
            currentY += 50;
            if (currentY > 100 && currentY < panel.offsetHeight) {
              requestAnimationFrame(animate);
              panel.style.transform = `translateY(${currentY}px) translateX(-50%)`;
            } else {
              // panel.style.transform = "";
              cancelAnimationFrame(animate);
              // WHY THIS.HIDE IS NOT WORKING HERE
              this.hide();
            }
          };
          animate();
        } else {
          panel.style.transform = "";
        }
      });
    }

    drawer
      .querySelector("#cancel_panel_button")
      .addEventListener("click", this.hide);
    drawer.querySelector(".overlay").addEventListener("click", this.hide);

    this.outsideClick = (e) => {
      if (
        !e.target.closest(`${this.panel_name}-panel`) &&
        !e.target.closest(".pcr-app") &&
        !e.target.closest(".clip_container")
      ) {
        this.hide();
      }
    };

    document.addEventListener("premiumAccess", () =>
      window.Premium.applyPremiumRestrictions(drawer)
    );
    window.Premium.applyPremiumRestrictions(drawer);

    this.show = () => {
      // Add a new history entry for the premium state
      if (history.state?.modal) {
        history.replaceState({ modal: true }, "", "");
      } else history.pushState({ modal: true }, "", "");

      this.active = true;
      if (!document.body.contains(drawer)) {
        document.body.appendChild(drawer);
      }

      const panel = drawer.querySelector(".panel");
      //RETURN PANEL POSITION TO DEFAULT
      panel.style.transform = "";

      setTimeout(() => {
        if (panel) {
          panel.classList.add("panel_active");
        }
      }, 50);

      document.addEventListener("click", this.outsideClick, true);

      // Add event listener for back button
      window.addEventListener("popstate", this.handleBackButton);
      document.addEventListener("backbutton", this.handleBackButton, false);
      window.isModalOpened = true;
    };

    // Add event listener for back button
    this.handleBackButton = (e) => {
      if (window.isModalOpened) {
        this.hide();
      }
    };
  }

  hideAllPanels() {
    // const panels = document.querySelectorAll(".panel");
    // panels.forEach((panel) => {      
    //   panel.classList.remove("panel_active");
    //   const overlay = panel.closest('.panel-container')?.querySelector('.overlay')
    //   overlay?.style.display = 'none'
    // });
    const panels = document.querySelectorAll(".panel-container");
    panels.forEach((panel) => {
      panel.instance.hide();
    });
  }
}
