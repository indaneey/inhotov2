// Analytics Tracking for inHoto Mobile App

class Analytics {
  constructor() {
    this.sessionId = null;
    this.userId = null;
    this.apiUrl = `${env.app_url}/api/analytics`;
    this.isInitialized = false;
    
    // Event batching to reduce server traffic
    this.eventQueue = [];
    this.batchSize = 10; // Send when queue reaches 10 events
    this.batchInterval = 15000; // Send every 15 seconds
    this.batchTimer = null;
    this.isSending = false;
  }

  // Initialize analytics session
  async init(userId) {
    if (this.isInitialized) return;
    
    this.userId = userId || 'anonymous';
    await this.startSession();
    this.isInitialized = true;
    
  }

  // Start session
  async startSession() {
    try {
      const response = await fetch(`${this.apiUrl}/session/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: this.userId,
          platform: this.getPlatform(),
          appVersion: env.app_version || '1.0.0'
        })
      });
      
      const data = await response.json();
      if (data.success) {
        this.sessionId = data.sessionId;
        localStorage.setItem('analytics_session_id', this.sessionId);
      }
    } catch (error) {
      console.error('Analytics start session error:', error);
    }
  }

  // End session
  async endSession() {
    if (!this.sessionId) return;
    
    try {
      await fetch(`${this.apiUrl}/session/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ sessionId: this.sessionId })
      });
      
      localStorage.removeItem('analytics_session_id');
      this.sessionId = null;
      this.isInitialized = false;
    } catch (error) {
      console.error('Analytics end session error:', error);
    }
  }

  // Track event (now with batching)
  async track(eventType, eventData = {}) {
    // Restore session ID if page was refreshed
    if (!this.sessionId) {
      this.sessionId = localStorage.getItem('analytics_session_id');
    }
    
    if (!this.sessionId) {
      console.warn('Analytics: No active session, initializing...');
      await this.init(this.userId);
      if (!this.sessionId) return;
    }
    
    // Add event to queue instead of sending immediately
    this.eventQueue.push({
      userId: this.userId,
      sessionId: this.sessionId,
      eventType,
      eventData,
      platform: this.getPlatform(),
      appVersion: env.app_version || '1.0.0',
      timestamp: new Date().toISOString(),
      deviceId: this.getDeviceId() 
    });
    
    
    // Start batch timer if not running
    if (!this.batchTimer) {
      this.batchTimer = setTimeout(() => this.sendBatch(), this.batchInterval);
    }
    
    // Send immediately if queue is full
    if (this.eventQueue.length >= this.batchSize) {
      this.sendBatch();
    }
  }
  
  // Send batched events to server
  async sendBatch() {
    if (this.isSending || this.eventQueue.length === 0) return;
    
    this.isSending = true;
    const eventsToSend = [...this.eventQueue];
    this.eventQueue = []; // Clear queue
    
    // Clear timer
    if (this.batchTimer) {
      clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }
    
    try {
      const response = await fetch(`${this.apiUrl}/track/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ events: eventsToSend })
      });
      
      const data = await response.json();
      if (data.success) {
        console.log(`📊 Sent batch of ${eventsToSend.length} events`);
      } else {
        // If failed, put events back in queue
        console.error('Analytics batch failed, re-queuing events');
        this.eventQueue = [...eventsToSend, ...this.eventQueue];
      }
    } catch (error) {
      console.error('Analytics batch error:', error);
      // Put events back in queue on error
      this.eventQueue = [...eventsToSend, ...this.eventQueue];
    } finally {
      this.isSending = false;
      
      // Restart timer if there are still events in queue
      if (this.eventQueue.length > 0 && !this.batchTimer) {
        this.batchTimer = setTimeout(() => this.sendBatch(), this.batchInterval);
      }
    }
  }

  // Get platform
  getPlatform() {
    if (typeof cordova !== 'undefined') {
      return cordova.platformId || 'cordova';
    }
    return 'web';
  }

  //GET DEVICE ID
  getDeviceId() {
    if(typeof cordova !== 'undefined' && device) {
      return device.uuid;
    }
    return null;
  }

  // Convenience methods
  trackAppOpen() { 
    // this.track('app_open'); 
  }
  
  trackAppClose() { 
    // this.track('app_close'); 
  }
  
  trackExport(format, templateId) { 
    this.track('export', { format, templateId }); 
  }
  
  trackTemplateView(templateId) { 
    // this.track('template_view', { templateId }); 
  }
  
  trackTemplateLoad(templateId) { 
    this.track('template_load', { templateId }); 
  }
  
  trackFeatureUse(feature) { 
    this.track('feature_use', { feature }); 
  }
  
  trackTextEdit() { 
    this.track('text_edit'); 
  }
  
  trackImageUpload() { 
    this.track('image_upload'); 
  }
  
  trackStickerAdd() { 
    this.track('sticker_add'); 
  }
  
  trackBackgroundAdd() { 
    this.track('background_add'); 
  }
  
  trackComponentAdd() { 
    this.track('component_add'); 
  }
}

// Global instance
window.Analytics = new Analytics();

// Helper to get current user ID
function getCurrentUserId() {
  return window.Auth?.currentUser?.id || 'anonymous';
}

// Initialize analytics when ready
async function initializeAnalytics() {
  const userId = getCurrentUserId();
  await window.Analytics.init(userId);
  window.Analytics.trackAppOpen();
}

// Auto-initialize on page load
document.addEventListener("DOMContentLoaded", async () => {
  // Wait a bit for Auth to load (if not ready yet)
  setTimeout(async () => {
    await initializeAnalytics();
  }, 500);
});

// Re-initialize when user logs in
document.addEventListener("userLoggedIn", async () => {

  //WAIT FOR 5 SECONDS
  await new Promise((resolve) => setTimeout(resolve, 5000));
  
  // End current session
  await window.Analytics.endSession();

  // Wait for 5 seconds
  await new Promise((resolve) => setTimeout(resolve, 5000));
  
  // Reset and reinitialize with actual user ID
  const userId = getCurrentUserId();
  window.Analytics.userId = userId;
  await window.Analytics.startSession();
  
});

// Track app close (for Cordova)
if (typeof cordova !== 'undefined') {
  document.addEventListener("pause", () => {
    window.Analytics.trackAppClose();
    window.Analytics.endSession();
  });
  
  document.addEventListener("resume", async () => {
    const userId = getCurrentUserId();
    window.Analytics.userId = userId;
    await window.Analytics.startSession();
    window.Analytics.trackAppOpen();
  });
}

// Track page visibility changes (for Web)
if (typeof document.hidden !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.Analytics.trackAppClose();
    } else {
      window.Analytics.trackAppOpen();
    }
  });
}

export default Analytics;

