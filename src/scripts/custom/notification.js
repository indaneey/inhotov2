import { alert, toast } from "./dialogs";

const NotificationManager = {
  queue: [],
  isShowing: false,
  lastShownTime: 0,
  delayBetween: 10000, // 10 seconds
  seenNotifications: JSON.parse(
    localStorage.getItem("seen_notifications") || "[]"
  ),
  isCordova: typeof cordova !== "undefined",
  permissionGranted: false, // Track permission status
  permissionDeniedPermanently: false, // Track if user denied permanently

  async init() {
    console.log("Notification Manager Initializing...");
    
    if (this.isCordova) {
        document.addEventListener("deviceready", () => this.onDeviceReady(), false);
    } else {
        return
    }

    // Listen for user interaction to trigger the queue
    ["click", "touchstart", "scroll"].forEach((evt) => {
      document.addEventListener(evt, () => this.processQueue(), { once: false });
    });
    
    // Also periodically check if we can show something
    setInterval(() => this.processQueue(), 5000);
  },

  async onDeviceReady() {
    console.log("Notification Manager: Cordova Device Ready");

    // Wait for onboarding to complete before requesting permissions
    // Check if onboarding is active
    if (window.isOnboardingActive && window.isOnboardingActive()) {
      console.log("Onboarding active - waiting for completion before requesting notification permission");
      // Listen for onboarding to end
      document.addEventListener('onboardingEnded', async () => {
        console.log("Onboarding ended - now requesting notification permission");
        await this.checkAndRequestPermission();
        await this.fetchNotifications();
      }, { once: true });
      return;
    }

    // If no onboarding, wait 10 seconds as before
    await new Promise((resolve) => setTimeout(resolve, 10000));
    
    // Check/Request Permission
    await this.checkAndRequestPermission();
    await this.fetchNotifications();
  },

  // Check and request notification permission using cordova.plugins.permissions
  async checkAndRequestPermission() {
    if (!this.isCordova) {
      console.log("Not in Cordova environment");
      return false;
    }

    // Double check onboarding is not active
    if (window.isOnboardingActive && window.isOnboardingActive()) {
      console.log("Onboarding still active - skipping permission request");
      return false;
    }

    try {
      const permissions = cordova.plugins?.permissions;
      
      // For Android 13+ (API 33+), we need POST_NOTIFICATIONS permission
      if (permissions) {
        const POST_NOTIFICATIONS = permissions.POST_NOTIFICATIONS || "android.permission.POST_NOTIFICATIONS";
        
        // Check if we have the permission
        const hasPermission = await new Promise((resolve) => {
          permissions.checkPermission(POST_NOTIFICATIONS, (status) => {
            resolve(status.hasPermission);
          }, () => resolve(false));
        });

        if (hasPermission) {
          this.permissionGranted = true;
          this.setupNotificationListeners();
          console.log("✅ Notification permission already granted");
          return true;
        }

        // Request permission if not granted
        console.log("📱 Requesting notification permission via cordova.plugins.permissions...");
        const granted = await new Promise((resolve) => {
          permissions.requestPermission(POST_NOTIFICATIONS, (status) => {
            resolve(status.hasPermission);
          }, () => resolve(false));
        });

        if (granted) {
          this.permissionGranted = true;
          this.setupNotificationListeners();
          console.log("✅ Notification permission granted");
          return true;
        } else {
          this.permissionGranted = false;
          console.log("❌ Notification permission denied");
          
          // Check again after a delay (user might enable from settings)
          setTimeout(() => this.checkPermissionSilently(), 5000);
          return false;
        }
      } else {
        // Fallback to notification.local plugin if permissions plugin not available
        console.log("📱 Using fallback permission request...");
        return await this.checkAndRequestPermissionFallback();
      }
    } catch (e) {
      console.error("Error checking notification permission:", e);
      // Try fallback method
      return await this.checkAndRequestPermissionFallback();
    }
  },

  // Fallback permission check using notification.local plugin
  async checkAndRequestPermissionFallback() {
    if (!cordova.plugins?.notification?.local) {
      console.log("Notification plugin not available");
      return false;
    }

    try {
      const hasPermission = await new Promise((resolve) => {
        cordova.plugins.notification.local.hasPermission((granted) => resolve(granted));
      });

      if (hasPermission) {
        this.permissionGranted = true;
        this.setupNotificationListeners();
        return true;
      }

      const granted = await new Promise((resolve) => {
        cordova.plugins.notification.local.requestPermission((result) => resolve(result));
      });

      if (granted) {
        this.permissionGranted = true;
        this.setupNotificationListeners();
        return true;
      }
      
      this.permissionGranted = false;
      return false;
    } catch (e) {
      console.error("Fallback permission check failed:", e);
      return false;
    }
  },

  // Silently check if permission was granted (for retry scenarios)
  async checkPermissionSilently() {
    if (!this.isCordova) return;

    try {
      const permissions = cordova.plugins?.permissions;
      
      if (permissions) {
        const POST_NOTIFICATIONS = permissions.POST_NOTIFICATIONS || "android.permission.POST_NOTIFICATIONS";
        const hasPermission = await new Promise((resolve) => {
          permissions.checkPermission(POST_NOTIFICATIONS, (status) => {
            resolve(status.hasPermission);
          }, () => resolve(false));
        });

        if (hasPermission && !this.permissionGranted) {
          this.permissionGranted = true;
          this.setupNotificationListeners();
          console.log("✅ Notification permission granted on retry");
        }
      } else if (cordova.plugins?.notification?.local) {
        // Fallback check
        const hasPermission = await new Promise((resolve) => {
          cordova.plugins.notification.local.hasPermission((granted) => resolve(granted));
        });

        if (hasPermission && !this.permissionGranted) {
          this.permissionGranted = true;
          this.setupNotificationListeners();
          console.log("✅ Notification permission granted on retry (fallback)");
        }
      }
    } catch (e) {
      console.error("Error checking permission silently:", e);
    }
  },

  // Setup notification listeners (separated for reuse)
  setupNotificationListeners() {
    try {
      // Clean up any existing listeners just in case
      cordova.plugins.notification.local.un("click");
      cordova.plugins.notification.local.un("trigger");

      // Listen for notification clicks (app in background/closed)
      cordova.plugins.notification.local.on("click", (notification) => {
        console.log("Notification clicked event fired:", notification.id);
        this.handleNotificationInteraction(notification);
      });

      // Listen for notification trigger (app in foreground)
      cordova.plugins.notification.local.on("trigger", (notification) => {
        console.log("Notification trigger event fired:", notification.id);
      });

      console.log("📱 Notification listeners setup complete");
    } catch (e) {
      console.error("Error setting up notification listeners:", e);
    }
  },

  // Prompt user to enable notifications in settings
  async promptEnableNotifications() {
    if (!this.isCordova) return;

    // Show a friendly dialog asking user to enable notifications
    const shouldOpen = await new Promise((resolve) => {
      alert(
        "Enable notifications to stay updated with new templates, offers, and tips!",
        (result) => resolve(result === 1 || result === true),
        "Enable Notifications",
        "Open Settings,Later"
      );
    });

    if (shouldOpen) {
      this.openNotificationSettings();
    }
  },

  // Open device notification settings
  openNotificationSettings() {
    if (this.isCordova) {
      // Try to open app settings directly
      if (cordova.plugins?.diagnostic) {
        cordova.plugins.diagnostic.switchToSettings();
      } else if (navigator.app?.loadUrl) {
        // Android specific - open app settings
        navigator.app.loadUrl("app-settings:", { openExternal: true });
      } else if (window.cordova?.InAppBrowser) {
        // Fallback - open app settings URL
        window.cordova.InAppBrowser.open("app-settings:", "_system");
      }
    }
  },

  handleNotificationInteraction(notification) {
    try {
        const data = typeof notification.data === 'string' ? JSON.parse(notification.data) : notification.data;
        console.log("Interaction data:", data);
        
        if (data && data.mongoId) {
            this.markAsSeen(data.mongoId);
        }
        
        // Give a small delay to ensure app state is stable
        setTimeout(() => {
          // Handle templateId - navigate directly to template
          if (data && data.templateId) {
            console.log("Opening template:", data.templateId);
            this.openTemplate(data.templateId);
          }
          // Handle page navigation
          else if (data && data.page) {
            console.log("Navigating to page:", data.page);
            this.navigateToPage(data.page);
          }
          // Handle link (legacy support)
          else if (data && data.link) {
            this.handleLink(data.link);
          }
        }, 500);
    } catch (err) {
        console.error("Error handling notification interaction:", err);
    }
  },

  // Open a specific template
  openTemplate(templateId) {
    if (!templateId) return;
    console.log("📄 Opening template from notification:", templateId);
    
    // Navigate to templates page first, then load the template
    if (window.AppNavigation && window.AppNavigation.navigate) {
      window.AppNavigation.navigate('templates');
    }
    
    // Simulate a template click to open it
    setTimeout(() => {
      if (window.loadTemplates && window.templateClick) {
        // Trigger the template click with the template data
        window.templateClick(null, { id: templateId });
      } else {
        // Fallback: try to find and click the template element
        const templateElement = document.querySelector(`[data-id="${templateId}"]`);
        if (templateElement) {
          templateElement.click();
        } else {
          console.log("Template element not found, trying to load directly");
          // Try direct navigation if element not found
          if (window.activeTemplate !== templateId) {
            window.activeTemplate = templateId;
            // Dispatch custom event for template loading
            document.dispatchEvent(new CustomEvent('loadTemplate', { 
              detail: { templateId } 
            }));
          }
        }
      }
    }, 500);
  },

  // Navigate to a specific page
  navigateToPage(page) {
    if (!page) return;
    console.log("📱 Navigating to page from notification:", page);
    
    if (window.AppNavigation && window.AppNavigation.navigate) {
      window.AppNavigation.navigate(page);
    } else if (window.location) {
      window.location.hash = page;
    }
  },

  async fetchNotifications() {
    try {
      const response = await fetch(`${env.app_url}/notification/active`);
      const data = await response.json();

      if (data.success && data.notifications) {
        this.seedNotifications(data.notifications);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  },

  seedNotifications(notifications) {
    if (!notifications || !Array.isArray(notifications)) return;
    
    const unseen = notifications.filter(
      (n) => !this.seenNotifications.includes(n._id)
    );
    
    // Merge without duplicates
    const existingQueueIds = this.queue.map(n => n._id);
    const newUnseen = unseen.filter(n => !existingQueueIds.includes(n._id));
    
    this.queue = [...this.queue, ...newUnseen];
    console.log(`Seeded/Fetched ${newUnseen.length} new notifications`);
  },

  async processQueue() {
    const now = Date.now();
    if (
      this.isShowing ||
      this.queue.length === 0 ||
      now - this.lastShownTime < this.delayBetween
    ) {
      return;
    }

    if (!navigator.onLine) return;

    this.isShowing = true;
    const notification = this.queue.shift();
    this.displayNotification(notification);
  },

  async displayNotification(notification, isLocal = false) {
    if (this.isCordova && cordova.plugins?.notification?.local) {
        // Check permission before attempting to show
        if (!this.permissionGranted) {
          // Try to request permission again
          const granted = await this.checkAndRequestPermission();
          
          if (!granted) {
            console.log("Cannot show notification - permission denied");
            // Still mark as seen to avoid repeating
            if (!isLocal) this.markAsSeen(notification._id);
            this.isShowing = false;
            
            // Optionally prompt user to enable (but not too often)
            const lastPrompt = localStorage.getItem("notification_prompt_time");
            const now = Date.now();
            if (!lastPrompt || (now - parseInt(lastPrompt)) > 24 * 60 * 60 * 1000) {
              // Only prompt once per day
              // localStorage.setItem("notification_prompt_time", now.toString());
              // this.promptEnableNotifications();
            }
            return;
          }
        }
        
        // Use a consistent ID for the same notification if it has one (mongoId)
        // or a stable hash of the message to avoid duplicates
        const stableId = notification._id ? parseInt(notification._id.substring(0, 8), 16) % 1000000 : Math.floor(Math.random() * 1000000);

        const options = {
            id: stableId,
            title: notification.title,
            text: notification.message,
            foreground: true,
            wakeup: true,
            launch: true,
            autoclear: true,
            priority: 2, // High priority
            data: JSON.stringify({ 
              mongoId: notification._id, 
              link: notification.link,
              templateId: notification.templateId || null,
              page: notification.page || null
            })
        };

        if (notification.image) {
            options.attachments = [notification.image];
            options.icon = notification.image;
        }

        cordova.plugins.notification.local.schedule(options);
        
        this.isShowing = false; 
        this.lastShownTime = Date.now();
        if (!isLocal) this.markAsSeen(notification._id);

    } else {
        // Fallback to browser alert + Toast for image
        let msg = notification.message;
        if (notification.image) {
            toast("New message with image! Check notification center.");
            console.log("Notification Image:", notification.image);
        }

        alert(
          msg,
          () => {
            if (!isLocal) this.markAsSeen(notification._id);
            this.isShowing = false;
            this.lastShownTime = Date.now();
            
            if (notification.link) {
              this.handleLink(notification.link);
            }
          },
          notification.title,
          notification.link ? "View Now" : "Dismiss"
        );
    }
  },

  // Direct trigger for in-app events
  showNotification(title, message, options = {}) {
    const notification = {
        title,
        message,
        link: options.link || "",
        image: options.image || "",
        _id: options.id || "local_" + Date.now()
    };

    // If immediate, show now. Otherwise, queue it.
    if (options.immediate) {
        this.displayNotification(notification, true);
    } else {
        this.queue.push(notification);
        this.processQueue();
    }
  },

  markAsSeen(id) {
    if (!id) return;
    if (!this.seenNotifications.includes(id)) {
      this.seenNotifications.push(id);
      localStorage.setItem(
        "seen_notifications",
        JSON.stringify(this.seenNotifications)
      );
    }
  },

  handleLink(link) {
    console.log("Navigating to notification link:", link);
    if (!link) return;
    
    // Save work before navigating away
    if (window.editorPersistence) {
        window.editorPersistence.saveImmediate();
    }

    // Clean up link (remove leading slash if it's for AppNavigation)
    const pageId = link.startsWith('/') ? link.substring(1) : link;

    if (link.includes("http")) {
      console.log("Opening external link:", link);
      
      // Special handling for Google Play Store using the AppReview plugin
      if (link.includes("play.google.com") || link.includes("details?id=")) {
          if (this.isCordova && cordova.plugins && cordova.plugins.AppReview) {
              console.log("Using AppReview plugin to open store");
              try {
                  cordova.plugins.AppReview.openStoreScreen("com.indaneey.inhoto");
                  return;
              } catch (e) {
                  console.error("AppReview openStore failed:", e);
              }
          }
      }

      // Use InAppBrowser if available, otherwise fallback to _system/blank
      if (this.isCordova && window.cordova.InAppBrowser) {
          window.cordova.InAppBrowser.open(link, "_system");
      } else {
          // If no InAppBrowser, _system might cause issues without the plugin.
          // _blank is usually safer in basic Cordova for external launch if allow-intent is set.
          window.open(link, "_blank");
      }
    } else if (window.AppNavigation && window.AppNavigation.navigate) {
      console.log("Navigating to internal link:", pageId);
      window.AppNavigation.navigate(pageId);
    } else {
      console.log("Navigating to internal link:", pageId);
      window.location.hash = pageId;
    }
  },
};

// Initialize
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => NotificationManager.init());
} else {
  NotificationManager.init();
}

window.NotificationManager = NotificationManager;
