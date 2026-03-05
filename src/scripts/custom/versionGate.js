/**
 * Version Gate - Handle UPDATE_REQUIRED responses and block legacy access
 */
import { iPanel } from "./iPanel";
import { alert, toast } from "./dialogs";

const VersionGate = {
  minSecureVersion: null,
  isLegacy: false,

  /**
   * Initialize version gate - fetch config from server
   */
  async init() {
    try {
      const appVersion = this.getAppVersion();
      const response = await fetch(`${env.app_url}/api/config`, {
        headers: {
          "x-app-version": appVersion,
          "x-platform": this.getPlatform(),
        },
      });

      if (response.ok) {
        const config = await response.json();
        this.minSecureVersion = config.minSecureVersion;
        this.isLegacy = config.isLegacy;
        console.log("VersionGate initialized:", config);
      }
    } catch (error) {
      console.error("VersionGate init failed:", error);
    }
  },

  /**
   * Get current app version
   */
  getAppVersion() {
    // Try to get from cordova plugin or config
    if (typeof cordova !== "undefined" && cordova.getAppVersion) {
      return cordova.getAppVersion.getVersionNumber() || `${env.app_version}`;
    }
    // Fallback - could be set in config
    return window.APP_VERSION || `${env.app_version}`;
  },

  /**
   * Get platform
   */
  getPlatform() {
    if (typeof cordova !== "undefined") {
      return cordova.platformId || "unknown";
    }
    return "web";
  },

  /**
   * GET DEVICE ID
   */
  getDeviceId() {
    if (typeof cordova !== "undefined" && device) {
      return device.uuid;
    }
    return null;
  },

  /**
   * Validate template access before loading
   */
  async validateTemplateAccess(templateId, shortURLCode) {
    try {
      const response = await fetch(
        `${env.app_url}/api/template/validate-access`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-app-version": this.getAppVersion(),
            "x-platform": this.getPlatform(),
            "x-device-id": this.getDeviceId(),
          },
          body: JSON.stringify({
            templateId,
            shortURLCode,
            subscriptionStatus: window.Premium?.isUserPremium
              ? "active"
              : "none",
          }),
        }
      );

      const result = await response.json();

      if (result.error === "UPDATE_REQUIRED") {
        this.showUpdateRequiredModal();
        return { allowed: false, reason: "UPDATE_REQUIRED" };
      }

      return result;
    } catch (error) {
      console.error("Template access validation failed:", error);
      return { allowed: true }; // Fail open for network errors
    }
  },

  /**
   * Validate export permission
   * @param {string} templateId - Template ID
   * @param {string} shortURLCode - Short URL code
   * @param {Function} action - Callback to execute when export is allowed
   */
  pendingExportAction: null,
  async validateExport(templateId, shortURLCode, action = null) {
    try {
      // Store the action for later (rewarded ad flow)
      this.pendingExportAction = action;

      const response = await fetch(`${env.app_url}/api/export/validate`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-app-version": this.getAppVersion(),
          "x-platform": this.getPlatform(),
          "x-device-id": this.getDeviceId(),
        },
        body: JSON.stringify({
          templateId,
          shortURLCode,
          subscriptionStatus: window.Premium?.isUserPremium ? "active" : "none",
        }),
      });

      const result = await response.json();

      if (result.reason === "UPDATE_REQUIRED") {
        this.showUpdateRequiredModal();
        return false;
      }

      if (result.reason === "LIMIT_REACHED") {
        this.showLimitReachedModal(result);
        return false;
      }

      if (result.allowed === false) {
        if (result.message) {
          alert(result.message, null, "Export not allowed");
        } else {
          alert(
            "Please check your internet connection and try again",
            null,
            result.reason || "Export not allowed"
          );
        }
        return false;
      }

      if (
        result.allowed === true &&
        result.reason === "SUBSCRIPTION_REQUIRED"
      ) {
        this.showSubscriptionRequiredPanel();
        return false;
      }

      // Allow rewarded export - show options panel
      if (
        result.allowed === true &&
        result.withWatermark &&
        result.allowRewardedExport
      ) {
        this.showRewardedExportPanel(action);
        return false;
      }

      // Validation passed - call action if provided
      if (action && typeof action === "function") {
        action();
        return false; // Return false to prevent double execution
      }

      return true;
    } catch (error) {
      console.error("Export validation failed:", error);
      return false;
    }
  },

  /**
   * Show update required modal
   */
  showUpdateRequiredModal() {
    // Check if modal already exists
    if (document.getElementById("update-required-modal")) return;

    const modal = document.createElement("div");
    modal.id = "update-required-modal";
    modal.className = "version-gate-modal";
    modal.innerHTML = `
      <div class="version-gate-overlay"></div>
      <div class="version-gate-content">
        <div class="version-gate-icon">🔄</div>
        <h2>Update Required</h2>
        <p>Please update inHoto to access premium templates and export without watermark.</p>
        <p class="version-gate-version">Minimum version: ${
          this.minSecureVersion || "1.1.8"
        }</p>
        <div class="version-gate-buttons">
          <button class="version-gate-btn primary" onclick="VersionGate.openAppStore()">Update Now</button>
          <button class="version-gate-btn secondary" onclick="VersionGate.closeModal()">Later</button>
        </div>
      </div>
    `;

    // Add styles if not already added
    if (!document.getElementById("version-gate-styles")) {
      const styles = document.createElement("style");
      styles.id = "version-gate-styles";
      styles.textContent = `
        .version-gate-modal {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .version-gate-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.7);
        }
        .version-gate-content {
          position: relative;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          border-radius: 20px;
          padding: 30px;
          max-width: 350px;
          text-align: center;
          color: white;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }
        .version-gate-icon {
          font-size: 48px;
          margin-bottom: 15px;
        }
        .version-gate-content h2 {
          color: #8FD267;
          margin: 0 0 15px 0;
          font-size: 24px;
        }
        .version-gate-content p {
          color: #ccc;
          margin: 0 0 10px 0;
          font-size: 14px;
          line-height: 1.5;
        }
        .version-gate-version {
          color: #888 !important;
          font-size: 12px !important;
        }
        .version-gate-buttons {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }
        .version-gate-btn {
          flex: 1;
          padding: 12px 20px;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .version-gate-btn:active {
          transform: scale(0.95);
        }
        .version-gate-btn.primary {
          background: linear-gradient(135deg, #8FD267 0%, #6db54a 100%);
          color: white;
        }
        .version-gate-btn.secondary {
          background: rgba(255, 255, 255, 0.1);
          color: #ccc;
        }
      `;
      document.head.appendChild(styles);
    }

    document.body.appendChild(modal);
  },

  /**
   * Close update modal
   */
  closeModal() {
    const modal = document.getElementById("update-required-modal");
    if (modal) modal.remove();
  },

  /**
   * Open app store for update
   */
  openAppStore() {
    const platform = this.getPlatform();
    if (platform === "android") {
      window.open(
        "https://play.google.com/store/apps/details?id=com.indaneey.inhoto",
        "_system"
      );
    } else if (platform === "ios") {
      window.open("https://apps.apple.com/app/inhoto/id123456789", "_system");
    }
    this.closeModal();
  },

  /**
   * Show rewarded export panel with Subscribe / Watch Ad options
   * @param {Function} action - Callback to execute after rewarded ad
   * @returns {Promise<boolean>} - true to proceed with export, false to cancel
   */
  rewardedExportPanel: new iPanel("rewarded-export-panel"),
  rewardedExportCheckLoad: 0,
  rewardedExportAction: null,
  async showRewardedExportPanel(action = null) {
    // Store action for after ad completes
    this.rewardedExportAction = action;

    return new Promise(async (resolve) => {
      // Store resolve function for button handlers
      window._rewardedExportResolve = resolve;

      // Generate clean preview without watermark
      let imagePreview = null;
      if (canvas && window.WatermarkManager?.generateCleanPreview) {
        imagePreview = await window.WatermarkManager.generateCleanPreview({
          format: "jpeg",
          quality: 1,
          multiplier: 1,
        });
      } else if (canvas) {
        imagePreview = canvas.toDataURL({ format: "jpeg", quality: 1 });
      }

      const rewardedExportPanelContainer = this.rewardedExportPanel.selector;

      this.rewardedExportPanel.hideAllPanels();

      if (this.rewardedExportCheckLoad == 0) {
        this.rewardedExportPanel.template = `
          <style>
          .rewarded-export-panel {
              width: 100%;
              height: 100%;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .rewarded-export-content {
              width: 100%;
              text-align: center;
              display: flex;
              flex-direction: column;
              align-items: center;
            }
            .rewarded-export-icon {
              font-size: 36px;
              margin-bottom: 10px;
            }
            .rewarded-export-content h2 {
              color: var(--success-color);
              margin: 0 0 8px 0;
              font-size: 20px;
              font-weight: 700;
            }
            .rewarded-export-content p {
              margin: 0 0 8px 0;
              font-size: 12px;
              line-height: 1.5;
            }
            .rewarded-export-image {
              width: 150px;
              border-radius: 12px;
              overflow: hidden;
              margin: 10px 0;
            }
            .rewarded-export-image img {
              width: 100%;
              height: auto;
            }
            .rewarded-export-options {
              display: flex;
              flex-direction: column;
              gap: 12px;
              width: 100%;
              margin-top: 10px;
            }
            .export-option {
              display: flex;
              align-items: center;
              padding: 14px 16px;
              border-radius: 12px;
              cursor: pointer;
              transition: transform 0.2s;
              text-align: left;
            }
            .export-option:active {
              transform: scale(0.97);
            }
            .export-option.premium {
              background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
              color: #1a1a2e;
            }
            .export-option.ads {
              background: rgba(143, 210, 103, 0.2);
              border: 1px solid var(--success-color);
            }
            .export-option-icon {
              font-size: 24px;
              margin-right: 12px;
            }
            .export-option-text {
              flex: 1;
            }
            .export-option-title {
              font-size: 14px;
              font-weight: 600;
              margin-bottom: 2px;
            }
            .export-option-desc {
              font-size: 11px;
              opacity: 0.8;
            }
            .export-cancel {
              margin-top: 10px;
              padding: 10px;
              background: transparent;
              border: none;
              font-size: 13px;
              cursor: pointer;
              opacity: 0.7;
            }
          </style>
          <div class="rewarded-export-content">
            <p>Would you like to remove the watermark from your design?</p>
            <div class="rewarded-export-image">
              <img src="${imagePreview}" alt="Preview" id="previewImage">
            </div>
            <div class="rewarded-export-options">
              <div class="export-option premium" onclick="VersionGate.handleRewardedExportChoice('subscribe')">
                <span class="export-option-icon">👑</span>
                <div class="export-option-text">
                  <div class="export-option-title">Remove Watermark</div>
                  <div class="export-option-desc">Subscribe to Premium</div>
                </div>
              </div>
              <div class="export-option ads" onclick="VersionGate.handleRewardedExportChoice('watchAd')">
                <span class="export-option-icon">🎬</span>
                <div class="export-option-text">
                  <div class="export-option-title">Save for free</div>
                  <div class="export-option-desc">(Watch Ad & Watermark)</div>
                </div>
              </div>
            </div>
            <button class="export-cancel" onclick="VersionGate.handleRewardedExportChoice('cancel')">Cancel</button>
          </div>
        `;
        this.rewardedExportPanel.init({
          tab_name: "Export Options",
          panel_icon: '<i class="mdi mdi-export"></i>',
        });
        this.rewardedExportCheckLoad = 1;
        this.rewardedExportPanel.show();
      } else {
        this.rewardedExportPanel.show();
      }

      //UPDATE PREVIEW IMAGE
      const previewImage =
        rewardedExportPanelContainer?.querySelector("#previewImage");
      if (imagePreview && previewImage) {
        previewImage.src = imagePreview;
      }
    });
  },

  /**
   * Handle rewarded export choice
   */
  async handleRewardedExportChoice(choice) {
    this.rewardedExportPanel.hide();

    if (choice === "subscribe") {
      window.Premium?.showPremiumContainer?.();
    } else if (choice === "watchAd") {
      try {
        // Show rewarded ad
        await window.ensureAdBeforeAction?.("reward");
        // If ad completed, call the rewarded export action
        if (
          this.rewardedExportAction &&
          typeof this.rewardedExportAction === "function"
        ) {
          this.rewardedExportAction();
          this.rewardedExportAction = null;
        }
      } catch (error) {
        toast?.(error || "Ad failed to load. Please try again.");
      }
    }
  },

  /**
   * Show subscription required panel for export
   */

  subscriptionRequiredPanel: new iPanel("subscription-panel"),
  checkLoad: 0,
  async showSubscriptionRequiredPanel() {
    // Generate clean preview without watermark
    let imagePreview = null;
    if (canvas && window.WatermarkManager?.generateCleanPreview) {
      imagePreview = await window.WatermarkManager.generateCleanPreview({
        format: "jpeg",
        quality: 1,
        multiplier: 1, // Smaller for faster loading
      });
    } else if (canvas) {
      imagePreview = canvas.toDataURL({ format: "jpeg", quality: 1 });
    }

    const subscription_panel_container =
      this.subscriptionRequiredPanel.selector;

    //HIDE ALL OPEN PANELS
    this.subscriptionRequiredPanel.hideAllPanels();
    if (this.checkLoad == 0) {
      this.subscriptionRequiredPanel.template = `
        <style>
        .subscription-panel {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .subscription-panel-content {
            width: 100%;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .subscription-panel-icon {
            font-size: 36px;
            margin-bottom: 10px;
          }
          .subscription-panel-content h2 {
            color: var(--success-color);
            margin: 0 0 8px 0;
            font-size: 20px;
            font-weight: 700;
          }
          .subscription-panel-content p {
            margin: 0 0 8px 0;
            font-size: 12px;
            line-height: 1.5;
          }
          .subscription-panel-image {
            width: 150px;
            border-radius: 12px;
            overflow: hidden;
            margin: 10px 0;
          }
          .subscription-panel-image img {
            width: 100%;
            height: auto;
          }
          .subscription-panel-buttons {
            display: flex;
            flex-direction: column;
            gap: 10px;
            width: 100%;
          }
          .subscription-btn {
            padding: 12px 20px;
            border: none;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s;
          }
          .subscription-btn:active {
            transform: scale(0.97);
          }
          .subscription-btn.primary {
            background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
            color: #1a1a2e;
          }
          .subscription-btn.secondary {
            background: rgba(255, 255, 255, 0.1);
          }
        </style>
        <div class="subscription-panel-content">
          <div class="subscription-panel-icon">👑</div>
          <h2>Get Premium</h2>
          <p>Subscribe to export premium templates without watermark and unlock all features!</p>
          <div class="subscription-panel-image">
            <img src="${imagePreview}" alt="Image Preview" id="previewImage">
          </div>
          <div class="subscription-panel-buttons">
            <button class="subscription-btn primary" onclick="VersionGate.openPremiumAndClose()">Subscribe Now</button>
            <button class="subscription-btn secondary" onclick="VersionGate.subscriptionRequiredPanel.hide()">Maybe Later</button>
          </div>
        </div>
    `;
      this.subscriptionRequiredPanel.init({
        tab_name: "Subscription Required",
        panel_icon: '<i class="mdi mdi-crown"></i>',
      });
      this.subscriptionRequiredPanel.show();
      this.checkLoad = 1;
    } else {
      this.subscriptionRequiredPanel.show();
    }

    //UPDATE PREVIEW IMAGE
    const previewImage =
      subscription_panel_container?.querySelector("#previewImage");
    if (previewImage && imagePreview) {
      previewImage.src = imagePreview;
    }
  },

  /**
   * Show limit reached modal
   */
  limitReachedModal: new iPanel("limit-reached-modal"),
  limitCheckLoad: 0,
  showLimitReachedModal(data) {

    //HIDE ALL OPEN PANELS
    this.limitReachedModal.hideAllPanels();
    
    if (this.limitCheckLoad == 0) {
      this.limitReachedModal.template = `
        <style>
          .version-gate-icon {
            font-size: 36px;
            margin-bottom: 10px;
          }
          .version-gate-content h2 {
            color: var(--success-color);
            margin: 0 0 8px 0;
            font-size: 18px;
            font-weight: 700;
          }
          .version-gate-content p {
            margin: 0 0 8px 0;
            font-size: 16px;
            line-height: 1.5;
          }
          .version-gate-buttons {
            display: flex;
            flex-direction: column;
            gap: 10px;
            width: 100%;
          }
          .version-gate-btn {
            padding: 12px 20px;
            border: none;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s;
          }
          .version-gate-btn:active {
            transform: scale(0.97);
          }
          .version-gate-btn.primary {
            background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
            color: #1a1a2e;
          }
          .version-gate-btn.secondary {
            background: rgba(255, 255, 255, 0.1);
          }
        </style>
        <div class="version-gate-content">
          <div class="version-gate-icon">🔄</div>
          <h2>Limit Reached</h2>
          <p>${
            data.message ||
            "You have reached the limit of exports for this day. Please try again tomorrow."
          }</p>
          <div class="version-gate-buttons">
            ${
              data.isRegistered
                ? `<button class="version-gate-btn primary" onclick="window.Premium?.showPremiumContainer?.()">Upgrade</button>`
                : `<button class="version-gate-btn primary" onclick="window.Auth?.requestLogin?.()">Login</button>`
            }
          </div>
        </div>`;
      this.limitReachedModal.init({
        tab_name: "Limit Reached",
        panel_icon: '<i class="mdi mdi-refresh"></i>',
      });
      this.limitReachedModal.show();
      this.limitCheckLoad = 1;
    } else {
      this.limitReachedModal.show();
    }
  },

  /**
   * Open premium modal and close subscription panel
   */
  openPremiumAndClose() {
    this.subscriptionRequiredPanel.hide();
    window.Premium?.showPremiumContainer?.();
  },
};

// Initialize on device ready or DOM ready
if (typeof cordova !== "undefined") {
  document.addEventListener("deviceready", () => VersionGate.init());
} else {
  document.addEventListener("DOMContentLoaded", () => VersionGate.init());
}

// Export globally
window.VersionGate = VersionGate;
