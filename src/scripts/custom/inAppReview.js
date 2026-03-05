import { confirm } from "./dialogs";

const APP_STORE_ID = "com.indaneey.inhoto"; // Default package name

/**
 * Handles the logic for asking the user for a review.
 * Tracks total successful operations (saves) in localStorage.
 * Triggers on the 2nd save, and engages via a custom dialog first.
 */
async function askUserAndRequestReview(appStoreId = APP_STORE_ID) {
  if (!window.cordova || !cordova.plugins || !cordova.plugins.AppReview) {
    console.warn("AppReview plugin not available in browser/simulation");
    return;
  }

  // 0. Reset appRated if 2 weeks have passed
  const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;
  const appRatedDate = localStorage.getItem("appRatedDate");
  const now = Date.now();

  if (localStorage.getItem("appRated") === "true") {
      if (!appRatedDate || (now - parseInt(appRatedDate, 10) > TWO_WEEKS_MS)) {
          console.log("Resetting appRated status (2 weeks passed or legacy).");
          localStorage.removeItem("appRated");
          localStorage.removeItem("appRatedDate");
      }
  }

  // 1. Check if user already rated (flag set if they clicked "Yes" previously)
  const isRated = localStorage.getItem("appRated") === "true";
  if (isRated) {
    console.log("User already rated the app. Skipping review request.");
    return;
  }

  // 2. Increment Total Save Count (Engagement Metric)
  let totalSaveCount = parseInt(localStorage.getItem("totalSaveCount") || "0", 10);
  totalSaveCount++;
  localStorage.setItem("totalSaveCount", totalSaveCount.toString());

  console.log(`Engagement Check: Total Saves = ${totalSaveCount}`);

  // 3. Trigger Logic: Ask on 2nd save, or every 50th save as a reminder (if not rated)
  const shouldAsk = totalSaveCount === 2 || (totalSaveCount > 2 && totalSaveCount % 50 === 0);
  
  if (!shouldAsk) {
    return;
  }

  // 4. Frequency Capping: Don't ask if asked recently (e.g., last 3 days)
  // Note: Only relevant for the recurring checks (every 50 saves), but good practice.
  const lastAskedDate = localStorage.getItem("lastReviewPromptDate");
  // const now = Date.now(); // Already defined above
  const oneWeekMs = 3 * 24 * 60 * 60 * 1000;
  
  if (lastAskedDate && (now - parseInt(lastAskedDate, 10)) < oneWeekMs) {
    console.log("Asked too recently. Skipping.");
    return;
  }

  // 5. Custom Interaction Dialog
  // Native requestReview() can be silent/flaky, so we confirm interest first.
  localStorage.setItem("lastReviewPromptDate", now.toString());

  const userLikesApp = await confirm(
    "Are you enjoying using inHoto?",
    null,
    "Rate Us",
    ["Yes, I love it!", "Not really"]
  );

  if (userLikesApp) {
      // User said YES
      try {
          // Attempt Native Review Flow
          console.log("Attempting native review request...");
          // We mark as rated here because they indicated positive intent.
          // Even if the system dialog doesn't show (quota limits), we stop annoying them.
          localStorage.setItem("appRated", "true"); 
          localStorage.setItem("appRatedDate", now.toString()); 

          // await cordova.plugins.AppReview.requestReview();
          openStorePage(appStoreId);
          console.log("Native review request promise resolved.");
      } catch (err) {
          console.warn("Native review failed or not shown. Fallback to store page.", err);
          // Fallback to store page directly if native fails
          openStorePage(appStoreId);
      }
  } else {
      // User said NO - Respect their choice, maybe ask again much later (via the % 50 logic)
      console.log("User feedback: Not enjoying the app.");
  }
}

function openStorePage(appStoreId) {
    if (cordova.plugins.AppReview && cordova.plugins.AppReview.openStoreScreen) {
        cordova.plugins.AppReview.openStoreScreen(appStoreId).catch(e => {
            console.error("Failed to open store screen", e);
        });
    }
}

export { askUserAndRequestReview };
