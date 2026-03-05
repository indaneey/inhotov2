/**
 * Represents an Action Modal component that displays a modal dialog with options.
 *
 * @class ActionModal
 * @param {Object} config - Configuration object for the modal.
 * @param {string} config.modalId - The unique ID for the modal element.
 * @param {string} config.triggerSelector - The CSS selector for the element that triggers the modal.
 * @param {Array<Object>} config.options - Array of option objects for the modal.
 * @param {string} config.options[].id - The unique ID for the option button.
 * @param {string} config.options[].label - The label text for the option button.
 * @param {Function} config.options[].callback - The callback function to execute when the option is clicked.
 * @param {string} [config.note] - Optional note text to display in the modal.
 * @param {string} config.title - The title text for the modal.
 * @param {boolean} [config.asyncWait=false] - Whether to return a promise that resolves when an option is selected.
 *
 * @property {string} modalId - The unique ID for the modal element.
 * @property {HTMLElement|null} trigger - The DOM element that triggers the modal.
 * @property {Array<Object>} options - Array of option objects for the modal.
 * @property {string} note - Optional note text to display in the modal.
 * @property {string} title - The title text for the modal.
 * @property {boolean} asyncWait - Whether to return a promise that resolves when an option is selected.
 * @property {HTMLElement} modal - The DOM element representing the modal.
 * @property {HTMLElement} closeBtn - The DOM element for the close button in the modal.
 * @property {Function} resolvePromise - Function to resolve the promise when an option is selected (used when asyncWait is true).
 *
 * @method init - Initializes the modal by creating its structure, adding event listeners, and setting up options.
 * @method createModal - Creates the HTML structure for the modal and appends it to the document body.
 * @method openModal - Opens the modal dialog. Returns a promise if asyncWait is true.
 * @method closeModal - Closes the modal dialog.
 */
class ActionModal {
  constructor({
    modalId = String,
    triggerSelector = String,
    options = Array,
    note = String,
    title = String,
    asyncWait = Boolean,
  } = {}) {
    this.modalId = modalId;
    this.trigger = document.querySelector(triggerSelector) || null;
    this.options = options;
    this.note = note;
    this.title = title;
    this.asyncWait = asyncWait;

    this.init();
  }

  init() {
    // Create modal HTML structure
    this.createModal();

    // Get modal elements
    this.modal = document.getElementById(this.modalId);
    this.closeBtn = this.modal.querySelector(".close");

    // Insert note into modal content
    if (this.note) {
      const existingNoteElement = this.modal.querySelector(".modal-note");
      if (existingNoteElement) {
        existingNoteElement.textContent = this.note;
      } else {
        const noteElement = document.createElement("p");
        noteElement.className = "modal-note";
        noteElement.textContent = this.note;
        this.modal
          .querySelector(".modal-content")
          .insertBefore(
            noteElement,
            this.modal.querySelector(".options-container")
          );
      }
    }

    // Open modal when trigger is clicked
    this.trigger?.addEventListener("click", () => {
      this.openModal();
    });

    // Close modal when "x" button is clicked
    this.closeBtn?.addEventListener("click", () => {
      this.closeModal();
    });

    // Close modal when clicking outside of the modal content
    window.addEventListener("click", (event) => {
      if (event.target === this.modal) {
        this.closeModal();
      }
    });

    // Add event listeners for options
    this.options.forEach((option) => {
      const optionBtn = document.getElementById(option.id);
      optionBtn.addEventListener("click", () => {
        option.callback && option.callback();
        this.closeModal();
        if (this.asyncWait) {
          this.resolvePromise(option.id); // Resolve the promise with the selected option
        }
      });
    });
  }

  createModal() {
    const modalHtml = `
            <div id="${this.modalId}" class="actionModal">
                <div class="modal-content">
                    <span class="close">&times;</span>
                    <h2>${this.title}</h2>
                    <div class="options-container">
                        ${this.options
                          .map(
                            (option) =>
                              `<button id="${option.id}" class="option-btn btn app-btn">${option.label}</button>`
                          )
                          .join("")}
                    </div>
                </div>
            </div>
        `;
    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  openModal() {
    this.modal.style.display = "block";
    // Add a new history entry for the premium state
    history.pushState({ actionModal: true }, "", "");

    if (this.asyncWait) {
      return new Promise((resolve) => {
        this.resolvePromise = resolve; // Store the resolve function to be called later

        // Handle modal close or cancel
        const handleClose = () => {
          this.closeModal();
          resolve(null); // Resolve with null if the modal is closed or canceled
          window.removeEventListener("popstate", handleBackButton); // Remove back button listener
        };

        // Add event listener for close button
        this.closeBtn?.addEventListener("click", handleClose, { once: true });

        // Prevent modal click from triggering the window click listener
        this.modal.addEventListener(
          "click",
          (event) => {
            event.stopPropagation(); // Stop propagation to prevent window click listener
            handleClose();
          },
          { once: true }
        );

        // Add event listener for back button
        const handleBackButton = (e) => {
          if (e.state?.actionModal) handleClose();
        };
        window.addEventListener("popstate", handleBackButton);
      });
    }

    // Add event listener for back button
    const handleBackButton = (e) => {
      if (e.state?.actionModal) this.closeModal();
    };
    window.addEventListener("popstate", handleBackButton);
  }

  closeModal() {
    this.modal.style.display = "none";
  }
}

export { ActionModal };
