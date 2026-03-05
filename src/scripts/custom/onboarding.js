// Onboarding Manager
const OnboardingManager = {
  currentSlide: 0,
  totalSlides: 4,
  container: null,
  slides: null,
  dots: null,
  nextBtn: null,
  skipBtn: null,
  isActive: false, // Flag to indicate onboarding is in progress

  init() {
    // Check if onboarding was already completed
    if (this.isCompleted()) {
      this.isActive = false;
      return;
    }

    this.container = document.getElementById("onboardingContainer");
    if (!this.container) return;

    this.slides = this.container.querySelectorAll(".onboarding-slide");
    this.dots = this.container.querySelectorAll(".dot");
    this.nextBtn = document.getElementById("nextOnboarding");
    this.skipBtn = document.getElementById("skipOnboarding");

    this.setupEventListeners();
    this.show();
  },

  setupEventListeners() {
    // Next button
    this.nextBtn?.addEventListener("click", () => this.next());

    // Skip button
    this.skipBtn?.addEventListener("click", () => this.complete());

    // Dot navigation
    this.dots?.forEach((dot, index) => {
      dot.addEventListener("click", () => this.goToSlide(index));
    });

    // Swipe support
    let startX = 0;
    let endX = 0;

    this.container?.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    this.container?.addEventListener("touchend", (e) => {
      endX = e.changedTouches[0].clientX;
      const diff = startX - endX;

      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          this.next();
        } else {
          this.prev();
        }
      }
    });
  },

  next() {
    if (this.currentSlide < this.totalSlides - 1) {
      this.goToSlide(this.currentSlide + 1);
    } else {
      this.complete();
    }
  },

  prev() {
    if (this.currentSlide > 0) {
      this.goToSlide(this.currentSlide - 1);
    }
  },

  goToSlide(index) {
    if (index < 0 || index >= this.totalSlides) return;

    // Update slides
    this.slides?.forEach((slide, i) => {
      slide.classList.remove("active", "prev");
      if (i < index) {
        slide.classList.add("prev");
      } else if (i === index) {
        slide.classList.add("active");
      }
    });

    // Update dots
    this.dots?.forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
    });

    // Update button text on last slide
    if (index === this.totalSlides - 1) {
      if (this.nextBtn) {
        this.nextBtn.innerHTML = '<span>Get Started!</span> <i class="fas fa-rocket"></i>';
        this.nextBtn.classList.add("get-started");
      }
      if (this.skipBtn) {
        this.skipBtn.style.visibility = "hidden";
      }
    } else {
      if (this.nextBtn) {
        this.nextBtn.innerHTML = '<span>Next</span> <i class="fas fa-arrow-right"></i>';
        this.nextBtn.classList.remove("get-started");
      }
      if (this.skipBtn) {
        this.skipBtn.style.visibility = "visible";
      }
    }

    this.currentSlide = index;
  },

  show() {
    if (this.container) {
      this.isActive = true;
      this.container.classList.remove("hidden");
      this.container.style.display = "flex";
      
      // Dispatch event that onboarding started (other scripts can listen)
      document.dispatchEvent(new CustomEvent('onboardingStarted'));
    }
  },

  hide() {
    if (this.container) {
      this.isActive = false;
      this.container.classList.add("hidden");
      this.container.style.display = "none";
      
      // Dispatch event that onboarding ended
      document.dispatchEvent(new CustomEvent('onboardingEnded'));
    }
  },

  complete() {
    localStorage.setItem("onboarding_completed", "true");
    localStorage.setItem("onboarding_completed_date", new Date().toISOString());
    
    // Animate out
    if (this.container) {
      this.container.style.transition = "opacity 0.5s ease, transform 0.5s ease";
      this.container.style.opacity = "0";
      this.container.style.transform = "scale(0.95)";
      
      setTimeout(() => {
        this.hide();
        
        // Now request permissions after onboarding
        this.requestPermissionsAfterOnboarding();
      }, 500);
    }

  },

  // Request permissions only after onboarding is complete
  requestPermissionsAfterOnboarding() {
    // Delay permission requests to give user a moment after onboarding
    setTimeout(() => {
      // Request notification permission
      if (window.NotificationManager && window.NotificationManager.checkAndRequestPermission) {
        window.NotificationManager.checkAndRequestPermission();
      }
    }, 2000);
  },

  isCompleted() {
    return localStorage.getItem("onboarding_completed") === "true";
  },

  // Check if onboarding is currently active (use this to block other prompts)
  isOnboardingActive() {
    return this.isActive && !this.isCompleted();
  },

  // Reset onboarding (for testing)
  reset() {
    localStorage.removeItem("onboarding_completed");
    localStorage.removeItem("onboarding_completed_date");
    console.log("Onboarding reset. Refresh to see it again.");
  }
};

// Expose global flag for other scripts to check
window.isOnboardingActive = () => OnboardingManager.isOnboardingActive();

// Initialize on DOM ready or device ready
if (typeof cordova !== "undefined") {
  document.addEventListener("deviceready", () => {
    // Small delay to ensure UI is ready
    setTimeout(() => OnboardingManager.init(), 100);
  }, false);
} else {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => OnboardingManager.init());
  } else {
    OnboardingManager.init();
  }
}

// Expose to window for debugging
window.OnboardingManager = OnboardingManager;
