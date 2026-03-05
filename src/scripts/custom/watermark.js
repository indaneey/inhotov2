// Watermark - Enhanced with diagonal watermark for premium templates
(async () => {
  if (!canvas) return;

  let currentTemplate = null;


  /**
   * Apply diagonal text watermark across entire canvas
   * Used for premium templates when user is not subscribed
   */
  async function applyDiagonalWatermark(text = "inHoto Premium", opacity = 0.3) {
    const ctx = canvas.getContext('2d');
    const width = canvas.getWidth();
    const height = canvas.getHeight();
    
    // Create a fabric group for the diagonal watermark
    const watermarkTexts = [];
    const fontSize = Math.max(24, width * 0.04);
    const spacingX = fontSize * 8;
    const spacingY = fontSize * 3;
    
    for (let y = -height; y < height * 2; y += spacingY) {
      for (let x = -width; x < width * 2; x += spacingX) {
        const watermarkText = new fabric.Text(text, {
          left: x,
          top: y,
          fontSize: fontSize,
          fontWeight: 'bold',
          fontFamily: 'Arial',
          fill: `rgba(143, 210, 103, ${opacity})`,
          angle: -45,
          selectable: false,
          evented: false,
          excludeFromExport: false, // Include in export
        });
        watermarkTexts.push(watermarkText);
      }
    }
    
    const diagonalGroup = new fabric.Group([...watermarkTexts, await applyCornerWatermark(true)], {
      selectable: false,
      evented: false,
      excludeFromExport: false
    });
    
    canvas.setOverlayImage(diagonalGroup, canvas.renderAll.bind(canvas));
  }

  /**
   * Apply corner logo watermark
   * Used for free templates or when premium user
   */
  async function applyCornerWatermark(returnWatermark = false) {
    if (window.Premium?.isUserPremium) {
      canvas.setOverlayImage(null, canvas.renderAll.bind(canvas));
      return;
    }

    // Load watermark image
    let watermark;
    watermark = await new Promise((resolve) => {
      fabric.Image.fromURL(".././assets/inHoto_sticker.png", (img) =>
        resolve(img)
      );
    });

    const desiredWidthRatio = 0.27;
    const desiredHeightRatio = 0.27;
    const canvasWidth = canvas.getWidth();
    const canvasHeight = canvas.getHeight();

    const scaleX = (canvasWidth * desiredWidthRatio) / watermark.width;
    const scaleY = (canvasHeight * desiredHeightRatio) / watermark.height;
    const scale = Math.min(scaleX, scaleY);

    watermark
      .scale(scale)
      .set({
        opacity: 0.8,
        originX: "right",
        originY: "bottom",
        left: canvasWidth - 2,
        top: canvasHeight,
        selectable: false,
        evented: false,
      })
      .setCoords();

    if(returnWatermark) return watermark;

    
    canvas.setOverlayImage(watermark, canvas.renderAll.bind(canvas));

  }

  /**
   * Choose and apply appropriate watermark based on template and user status
   */
  async function applyWatermark() {
    // Premium users get no watermark
    if (window.Premium?.isUserPremium) {
      canvas.setOverlayImage(null, canvas.renderAll.bind(canvas));
      return;
    }

    if (!currentTemplate) {
      currentTemplate = window.currentTemplate;
    }

    // Check if current template is premium
    const isPremiumTemplate = currentTemplate?.license === 'premium';
    
    if (isPremiumTemplate) {
      // Full diagonal watermark for premium templates
      await applyDiagonalWatermark("inHoto Premium", 0.3);
    } else {
      // Corner logo for free templates
      await applyCornerWatermark();
    }
  }

  // Track current template
  window.setCurrentTemplateForWatermark = function(template) {
    currentTemplate = template;
    applyWatermark();
  };

  // Initial apply
  applyWatermark();

  // Reapply after canvas is cleared
  canvas.on("canvas:cleared", () => {
    currentTemplate = null;
    applyWatermark();
  });

  // React to premium access toggle
  document.addEventListener("premiumAccess", (e) => {
    if (e.detail?.isUserPremium) {
      canvas.setOverlayImage(null, canvas.renderAll.bind(canvas));
    } else {
      applyWatermark();
    }
  });

  // Listen for template loaded event
  document.addEventListener("templateLoaded", (e) => {
    if (e.detail?.template) {
      currentTemplate = e.detail.template;
      applyWatermark();
    }
  });

  // Reapply on window resize
  window.addEventListener("resize", () => {
    applyWatermark();
  });

  // Export watermark utilities
  window.WatermarkManager = {
    applyDiagonalWatermark,
    applyCornerWatermark,
    applyWatermark,
    setTemplate: (template) => {
      currentTemplate = template;
      applyWatermark();
    },
    
    /**
     * Remove watermark from canvas
     */
    removeWatermark: () => {
      return new Promise((resolve) => {
        canvas.setOverlayImage(null, () => {
          canvas.renderAll();
          resolve();
        });
      });
    },
    
    /**
     * Generate clean preview without watermark
     * @param {Object} options - toDataURL options
     * @returns {Promise<string>} Base64 data URL
     */
    generateCleanPreview: async (options = {}) => {
      await window.WatermarkManager.removeWatermark();
      canvas.renderAll();
      const dataURL = canvas.toDataURL({
        format: options.format || 'jpeg',
        quality: options.quality || 1,
        multiplier: options.multiplier || 1
      });
      await applyWatermark();
      return dataURL;
    }
  };
})();

