const { toast } = require("./dialogs");

// CHECK IF CORDOVA IS INSTALLED
(async () => {
  // 🔑 Global state
  window.pendingAction = null;
  window.pendingResolve = null;
  window.adCompleted = false;
  window.rewarded = null; // global rewarded instance
  window.interstitial = null; // global interstitial instance
  window.isAppPaused = false; // Track app state

  /**
   * Global function: await before sensitive actions
   * @param {"reward"|"inter"} type  -> choose which ad to show
   */
  window.ensureAdBeforeAction = async function (type = "inter") {
    return new Promise(async (resolve, reject) => {
      try {
        // If cordova is not installed (web browser), skip ads
        if (typeof cordova === "undefined") {
          resolve(true);
          return;
        }
        
        if (window.Premium?.isUserPremium) {
          // Premium users skip ads
          resolve(true);
          return;
        }

        if (window.isAppPaused) {
          console.log("App is paused, skipping ad");
          resolve(true);
          return;
        }

        // Check internet connection
        if (!navigator.onLine) {
          reject("Please connect to the internet to continue");
          return;
        }

        // If last ad already completed (reward flow) → allow once
        if (window.adCompleted && type === "reward") {
          window.adCompleted = false;
          resolve(true);
          return;
        }

        if (type === "reward") {
          // ----------------- REWARDED -----------------
          let rewardedAvailable = false;
          
          if (window.rewarded) {
            // Check if loaded, if not try to load
            let isLoaded = await window.rewarded.isLoaded();
            if (!isLoaded) {
              try {
                await window.rewarded.load();
                isLoaded = await window.rewarded.isLoaded();
              } catch (loadErr) {
                console.log("Failed to load rewarded ad:", loadErr);
              }
            }
            
            if (isLoaded) {
              rewardedAvailable = true;
              window.pendingResolve = resolve;
              window.adCompleted = false;
              await window.rewarded.show();
              // Note: resolution happens in the 'reward' event handler
              return;
            }
          }
          
          // Fallback to interstitial if rewarded not available
          if (!rewardedAvailable && window.interstitial) {
            console.log("Rewarded ad not available, falling back to interstitial");
            let interLoaded = await window.interstitial.isLoaded();
            if (!interLoaded) {
              try {
                await window.interstitial.load();
                interLoaded = await window.interstitial.isLoaded();
              } catch (loadErr) {
                console.log("Failed to load interstitial:", loadErr);
              }
            }
            
            if (interLoaded) {
              await window.interstitial.show();
              resolve(true);
              return;
            }
          }
          
          // If both fail, still allow export
          console.log("All ads failed to load, allowing export");
          resolve(true);
        } else {
          // ----------------- INTERSTITIAL -----------------
          if (!window.interstitial) {
            resolve(true); // Allow if interstitial not initialized
            return;
          }
          
          // Check if loaded, if not load and show
          let isLoaded = await window.interstitial.isLoaded();
          if (!isLoaded) {
            try {
              await window.interstitial.load();
              isLoaded = await window.interstitial.isLoaded();
            } catch (loadErr) {
              console.log("Failed to load interstitial:", loadErr);
              resolve(true); // Allow action even if ad fails
              return;
            }
          }
          
          if (isLoaded) {
            await window.interstitial.show();
            resolve(true); // User can continue after ad closes
          } else {
            resolve(true); // Allow action if ad not available
          }
        }
      } catch (err) {
        console.log("Ad error:", err);
        resolve(true); // Fail open - allow action on error
      }
    });
  };

  if (typeof cordova != "undefined") {
    document.addEventListener("deviceready", async () => {
      let banner = null;
      // TRACK APP STATE
      document.addEventListener("pause", () => {
          console.log("App paused");
          window.isAppPaused = true;
      }, false);
      
      document.addEventListener("resume", async () => {
          console.log("App resumed");
          window.isAppPaused = false;
          // Optimistically reload ads on resume if needed
          if (!window.Premium?.isUserPremium) {
              if (banner) await banner.show(); // Ensure banner is visible
          }
      }, false);

      try {
        // ----------------- BANNER -----------------
        banner = new admob.BannerAd({
          adUnitId:
            cordova.platformId == "android"
              ? "ca-app-pub-2543314045301015/2160111164"
              : "ca-app-pub-2543314045301015/4139382874",
          position: "bottom",
          size: "SMART_BANNER",
        });

        if (!window.Premium?.isUserPremium) {
          await banner.load();
          if (!window.isAppPaused) {
             await banner.show();
          }
        }

        // ----------------- INTERSTITIAL -----------------
        let unitInterstitialId =
          cordova.platformId == "android"
            ? "ca-app-pub-2543314045301015/1008479898"
            : "ca-app-pub-2543314045301015/5757067946";

        window.interstitial = new admob.InterstitialAd({
          adUnitId: unitInterstitialId,
        });
        await window.interstitial.load();

        document.addEventListener("admob.ad.dismiss", async () => {
          await window.interstitial.load();
        });

        // ----------------- REWARDED -----------------
        window.rewarded = new admob.RewardedAd({
          adUnitId:
            cordova.platformId === "android"
              ? "ca-app-pub-2543314045301015/4248803900" // Rewarded (Android)
              : "", // Rewarded (iOS)
        });
        await window.rewarded.load();

        // Rewarded Events
        window.rewarded.on("reward", async () => {
          console.log("✅ User watched ad fully");
          window.adCompleted = true;

          // Resolve any pending promise
          if (typeof window.pendingResolve === "function") {
            window.pendingResolve(true);
            window.pendingResolve = null;
          }

          if (window.pendingAction) {
            doAction(window.pendingAction);
            window.pendingAction = null;
          }
        });

        window.rewarded.on("dismiss", async () => {
          console.log("Rewarded dismissed → reload");
          await window.rewarded.load();
          
          // If ad was not completed (user closed early), reject the pending promise
          if (window.pendingResolve && !window.adCompleted) {
            console.log("Ad closed without completion");
            // Don't call resolve - just clear it (action won't proceed)
            window.pendingResolve = null;
          }
          
          window.pendingAction = null;
          window.adCompleted = false;
        });

        window.rewarded.on("loadfail", (err) => {
          console.log("Rewarded failed:", err);
        });

        // ----------------- TEMPLATE CLICK (INTERSTITIAL) -----------------
        document.querySelectorAll(".templateClick").forEach((template) => {
          template.addEventListener("click", async () => {
            if (window.Premium?.isUserPremium) return;
            if (window.isAppPaused) return;
            await window.interstitial.show();
          });
        });

        // ----------------- NETWORK HANDLING -----------------
        document.addEventListener("online", async () => {
          console.log("Network back online");
          if (window.isAppPaused) {
              console.log("App paused, skipping online ad show/load");
              return;
          }
          await banner.load();
          if (!window.Premium?.isUserPremium) {
            await banner.show();
          }
          await window.interstitial.load();
          await window.rewarded.load();
        });

        // ----------------- PREMIUM HANDLING -----------------
        document.addEventListener("premiumAccess", async (e) => {
          if (window.Premium?.isUserPremium) {
            // toast("Reopen app to remove ads")
            banner.hide();
            // window.interstitial.hide();
            // window.rewarded.hide();
          } else {
            await banner.load();
            await window.interstitial?.load();
            await window.rewarded?.load();
            if (!window.isAppPaused) {
                await banner.show();
            }
          }
        });

        // ----------------- HELPER -----------------
        function doAction(btn) {
          if (btn.classList.contains("save-image")) {
            console.log("💾 Saving image...");
          } else if (btn.classList.contains("share-image")) {
            console.log("📤 Sharing image...");
          }
        }
      } catch (error) {
        console.error("Error initializing ads:", error);
      }
    });
  }
})();
