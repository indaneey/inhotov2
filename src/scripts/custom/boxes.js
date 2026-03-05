// Imports
import { iPanel } from "./iPanel";
import { iMenu } from "./iMenu";
import { alert, confirm, prompt, beep, toast } from "./dialogs";
import { jsPDF } from "jspdf";
import { askUserAndRequestReview } from "./inAppReview";

// Before unload handler
// window.addEventListener("beforeunload", (e) => {
//   const exit = document.querySelector(".exit_app");
//   e.returnValue = "Are you sure you want to navigate to other page";
// });

// Save Template Image Button
const saveBtn = document.querySelector(".saveBtn");
saveBtn.addEventListener("click", saveImage);

const saveImagePanel = new iPanel("save-template");
saveImagePanel.template = `
    <div class="export-panel">
        <div class="export-input">
          <input 
            type="text" 
            class="user_image_name" 
            placeholder="Enter file name (Optional)" 
            value=""
          />
        </div>
        
        <div class="export-actions">
          <!-- Primary: Save Image -->
          <div class="export-action btn save-image primary-export">
            <div class="btn-content">
              <div class="btn-main-text">
                <i class="fas fa-image"></i><span>Save to Gallery</span>
              </div>
              <span class="btn-sub-text">Save High Quality Image</span>
            </div>
            <select class="image_format_select">
              <option value=".png" selected>PNG</option>
              <option value=".jpeg">JPEG</option>
              <option value=".jpg">JPG</option>
            </select>
          </div>

          <!-- Toggle Advanced Options -->
          <div class="advanced-export-toggle">
            <span>Advanced Export</span>
            <i class="fas fa-chevron-down"></i>
          </div>

          <!-- Advanced Options (Hidden by default) -->
          <div class="advanced-export-options">
            <div class="export-action btn save-pdf premium-required"><i class="fas fa-file-pdf"></i><span>Save PDF</span></div>
            <div class="export-action btn save-svg premium-required"><i class="fas fa-vector-square"></i><span>Save SVG</span></div>
            <div class="export-action btn save-project"><i class="fas fa-save"></i><span>Save Project</span></div>
            <div class="export-action btn print"><i class="fas fa-print"></i><span>Print</span></div>
            <div class="export-action btn order-print"><i class="fas fa-shopping-cart"></i><span>Order Print</span></div>
          </div>

          <!-- Secondary: Share Image -->
          <div class="export-action btn share-image secondary-export"><i class="fas fa-share-alt"></i><span>Share Image</span></div>
        </div>
      </div>
`; 

let saveLoad = 0;

// Loading state for export validation
let exportLoadingOverlay = null;
let exportLoadingTimeout = null;

function showExportLoading(message = 'Validating...') {
  if (exportLoadingOverlay) return;
  
  exportLoadingOverlay = document.createElement('div');
  exportLoadingOverlay.className = 'export-loading-overlay';
  exportLoadingOverlay.innerHTML = `
    <div class="export-loading-spinner"></div>
    <span class="export-loading-text">${message}</span>
    <button class="export-loading-cancel" onclick="hideExportLoading()">Cancel</button>
  `;
  
  // Add styles if not present
  if (!document.getElementById('export-loading-styles')) {
    const styles = document.createElement('style');
    styles.id = 'export-loading-styles';
    styles.textContent = `
      .export-loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.6);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 99998;
        gap: 15px;
        pointer-events: auto;
      }
      .export-loading-spinner {
        width: 40px;
        height: 40px;
        border: 4px solid rgba(255, 255, 255, 0.3);
        border-top-color: var(--success-color, #8FD267);
        border-radius: 50%;
        animation: exportSpin 0.8s linear infinite;
      }
      @keyframes exportSpin {
        to { transform: rotate(360deg); }
      }
      .export-loading-text {
        color: white;
        font-size: 14px;
        font-weight: 500;
      }
      .export-loading-cancel {
        margin-top: 10px;
        padding: 10px 24px;
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.5);
        border-radius: 8px;
        color: white;
        font-size: 14px;
        cursor: pointer;
        transition: background 0.2s;
      }
      .export-loading-cancel:hover {
        background: rgba(255, 255, 255, 0.1);
      }
    `;
    document.head.appendChild(styles);
  }
  
  document.body.appendChild(exportLoadingOverlay);
  
  // Auto-cancel after 10 seconds
  exportLoadingTimeout = setTimeout(() => {
    hideExportLoading();
    toast?.('Request timed out. Please check your internet connection');
  }, 10000);
}

function hideExportLoading() {
  if (exportLoadingTimeout) {
    clearTimeout(exportLoadingTimeout);
    exportLoadingTimeout = null;
  }
  if (exportLoadingOverlay) {
    exportLoadingOverlay.remove();
    exportLoadingOverlay = null;
  }
}
// Make available globally for onclick handler
window.hideExportLoading = hideExportLoading;

let saveImagePanelContainer = saveImagePanel.selector;

// File System Setup
window.checkIfFileSystemAllowed = false;
window.rootDir = null;
const projectDir = "inHoto";
const imageDir = "inHoto";

// Create Directory
window.createDirectory = function (rootDirEntry, dirName, callback) {
  rootDirEntry.getDirectory(dirName, { create: true }, callback, (error) =>
    console.log(`Error while creating Dir: ${JSON.stringify(error)}`)
  );
};

// Create File
window.createFile = function (dirEntry, fileName, dataToWrite, isAppend) {
  dirEntry.getFile(
    fileName,
    { create: true, exclusive: false },
    (fileEntry) =>
      writeFile(fileEntry, dataToWrite, dirEntry, fileName, isAppend),
    (error) =>
      console.log(`Error while creating File: ${JSON.stringify(error)}`)
  );
};

// Write File
window.writeFile = function (fileEntry, dataObj, dirEntry, fileName) {
  fileEntry.createWriter((fileWriter) => {
    fileWriter.onwriteend = () => {
      toast("Project file successfully saved!");
    };
    fileWriter.onerror = (e) =>
      console.log("Failed file write: " + e.toString());
    if (!dataObj)
      dataObj = new Blob(["some file data"], { type: "text/plain" });
    fileWriter.write(dataObj);
  });
};

// Check Permissions
window.checkFilePermission = () => {
  return new Promise((resolve, reject) => {
    const permissions = cordova.plugins.permissions;
    permissions.checkPermission(
      permissions.READ_MEDIA_IMAGES,
      (status) => {
        if (!status.hasPermission) {
          permissions.requestPermissions(
            [
              permissions.CAMERA,
              permissions.READ_MEDIA_IMAGES,
              permissions.WRITE_EXTERNAL_STORAGE,
            ],
            () => resolve(true),
            (err) => reject(err)
          );
        } else resolve(true);
      },
      (err) => reject(err)
    );
  });
};

// Save Image Handler

function saveImage() {
  if (saveLoad === 0) {
    saveImagePanel.init({
      tab_name: "Export Options",
      panel_icon: '<i class="fas fa-download"></i>',
    });
    saveImagePanelContainer = saveImagePanel.selector;
    saveImagePanel.show();
    saveLoad = 1;

    // Get common input
    const fileNameInput =
      saveImagePanelContainer.querySelector(".user_image_name");

    // Initialize Advanced Toggle
    const toggleBtn = saveImagePanelContainer.querySelector('.advanced-export-toggle');
    const advancedOptions = saveImagePanelContainer.querySelector('.advanced-export-options');
    
    toggleBtn.addEventListener('click', () => {
      toggleBtn.classList.toggle('active');
      advancedOptions.classList.toggle('show');
    });

    // Bind export buttons to functions
    saveImagePanelContainer
      .querySelector(".save-image")
      .addEventListener("click", () => handleSaveImage(fileNameInput));
    saveImagePanelContainer
      .querySelector(".save-pdf")
      .addEventListener("click", () => handleSavePDF());
    saveImagePanelContainer
      .querySelector(".save-svg")
      .addEventListener("click", () => handleSaveSVG(fileNameInput));
    saveImagePanelContainer
      .querySelector(".save-project")
      .addEventListener("click", () => handleSaveProject(fileNameInput));
    saveImagePanelContainer
      .querySelector(".print")
      .addEventListener("click", () => handlePrint());
    saveImagePanelContainer
      .querySelector(".share-image")
      .addEventListener("click", () => handleShare());
    saveImagePanelContainer
      .querySelector(".order-print")
      .addEventListener("click", () => handleOrderPrint());

    // Prevent dropdown click from triggering save
    saveImagePanelContainer
      .querySelector(".image_format_select")
      .addEventListener("click", (e) => {
        e.stopPropagation();
      });

    //HIDE SAVE PROJECT FILE IF TEMPLATE IS PREMADE
    if (window.activeTemplate) {
      if (!window.Auth.currentUser) {
        saveImagePanelContainer.querySelector(".save-project").style.display =
          "none";
      } else if (
        window.Auth.currentUser?.permission !== "designer" &&
        window.Auth.currentUser?.permission !== "admin"
      ) {
        saveImagePanelContainer.querySelector(".save-project").style.display =
          "none";
      } else {
        saveImagePanelContainer.querySelector(".save-project").style.display =
          "flex";
      }
    } else {
      saveImagePanelContainer.querySelector(".save-project").style.display =
        "flex";
    }
  } else {
    //HIDE SAVE PROJECT FILE IF TEMPLATE IS PREMADE
    if (window.activeTemplate) {
      if (!window.Auth.currentUser) {
        saveImagePanelContainer.querySelector(".save-project").style.display =
          "none";
      } else if (
        window.Auth.currentUser?.permission !== "designer" &&
        window.Auth.currentUser?.permission !== "admin"
      ) {
        saveImagePanelContainer.querySelector(".save-project").style.display =
          "none";
      } else {
        saveImagePanelContainer.querySelector(".save-project").style.display =
          "flex";
      }
    } else {
      saveImagePanelContainer.querySelector(".save-project").style.display =
        "flex";
    }

    saveImagePanel.show();
  }
}

async function handleSaveImage(inputEl, dontValidate = false) {
  // Validate export permissions
  if (window.VersionGate && !dontValidate) {
    showExportLoading('Validating...');
    const template = window.currentTemplate || {};
    const exportCheck = await window.VersionGate.validateExport(
      template.id || template._id,
      template.shortURLCode,
      () => handleSaveImage(inputEl, true) // Action callback with dontValidate=true
    );
    hideExportLoading();
    
    if (!exportCheck) {
      return;
    }
  }

  const format = saveImagePanelContainer.querySelector(
    ".image_format_select"
  ).value;
  const filename = inputEl?.value?.trim() || `inHoto_${Date.now()}`;
  if (!filename) return toast("Please enter a file name.");
  save_image_file(filename, format, () => {});

  // Track export
  const formatName = format.replace('.', '').toUpperCase();
  window.Analytics?.trackExport(formatName, window.activeTemplate);

  //REQUEST REVIEW AFTER SAVING IMAGE
  setTimeout(() => {
    askUserAndRequestReview("com.indaneey.inhoto");
  }, 5000);
}
function handleSaveSVG(inputEl) {
  if (!window.Premium?.isUserPremium) {
    window.Premium.showPremiumContainer?.();
    canvas.interactive = true;
    canvas.renderAll();
    return;
  }
  const filename = inputEl.value.trim();
  if (!filename) return toast("Please enter a file name.");
  save_image_file(filename, ".svg", () => {});
  
  // Track SVG export
  window.Analytics?.trackExport('SVG', window.activeTemplate);
}
async function handleSaveProject(inputEl, dontValidate = false) {
  // Validate export permissions
  if (window.VersionGate && !dontValidate) {
    showExportLoading('Validating...');
    const template = window.currentTemplate || {};
    const exportCheck = await window.VersionGate.validateExport(
      template.id || template._id,
      template.shortURLCode,
      () => handleSaveProject(inputEl, true)
    );
    hideExportLoading();
    
    if (!exportCheck) {
      return;
    }
  }

  const filename = inputEl?.value?.trim() || `inHoto_${Date.now()}`;
  if (!filename) return toast("Please enter a file name.");
  save_image_file(filename, ".json", () => {});
  
  // Track project save
  window.Analytics?.trackExport('JSON', window.activeTemplate);
}
async function handlePrint(dontValidate = false) {
  // Validate export permissions
  if (window.VersionGate && !dontValidate) {
    showExportLoading('Validating...');
    const template = window.currentTemplate || {};
    const exportCheck = await window.VersionGate.validateExport(
      template.id || template._id,
      template.shortURLCode,
      () => handlePrint(true)
    );
    hideExportLoading();
    
    if (!exportCheck) {
      return;
    }
  }

  // Export as JPEG for printing (higher compression and better printer support)
  window.resetZoom?.(); // Reset zoom to capture full canvas
  const imageData = canvas.toDataURL({
    format: "jpeg",
    quality: 1,
    multiplier: 3,
  });
  window.restoreZoom?.(); // Restore zoom state

  if (typeof cordova !== "undefined" && cordova.plugins?.printer) {
    const blob = dataURLToBlob(imageData);
    const filename = `print_image_${Date.now()}.jpeg`;

    // Ensure permissions
    window.checkFilePermission().then(() => {
      if (!window.checkIfFileSystemAllowed || !window.rootDir) {
        window.resolveLocalFileSystemURL(
          cordova.platformId === "android"
            ? cordova.file.externalRootDirectory
            : cordova.file.documentsDirectory,
          (root) => {
            window.checkIfFileSystemAllowed = true;
            window.rootDir = root;
            // Save to local file system first
            createAndSaveFileWithPath(
              root,
              filename,
              blob,
              (filePath) => {
                cordova.plugins.printer.print(filePath, {
                  name: "Print Preview",
                });
              }
            );
          },
          (err) => {
             console.error("Failed to resolve filesystem URL", err);
             toast("Failed to access storage for printing.");
          }
        );
      } else {
        // Save to local file system first
        createAndSaveFileWithPath(
          window.rootDir,
          filename,
          blob,
          (filePath) => {
            cordova.plugins.printer.print(filePath, {
              name: "Print Preview",
            });
          }
        );
      }
    });
  } else {
    // Fallback for browser
    const win = window.open();
    win.document.write(`
      <html>
        <head><title>Print</title></head>
        <body style="margin:0">
          <img src="${imageData}" style="width:100%" onload="window.print();window.close()" />
        </body>
      </html>
    `);
  }
}

async function handleShare(dontValidate = false) {
  // Validate export permissions
  if (window.VersionGate && !dontValidate) {
    showExportLoading('Validating...');
    const template = window.currentTemplate || {};
    const exportCheck = await window.VersionGate.validateExport(
      template.id || template._id,
      template.shortURLCode,
      () => handleShare(true)
    );
    hideExportLoading();
    
    if (!exportCheck) {
      return;
    }
  }

  window.resetZoom?.();
  const imageData = canvas.toDataURL({
    format: "png",
    quality: 1,
    multiplier: canvas.divideCount < 6 ? 6 : canvas.divideCount,
  });
  window.restoreZoom?.();

  const blob = dataURLToBlob(imageData);
  const file = new File([blob], "shared_image.png", { type: "image/png" });

  if (
    typeof navigator !== "undefined" &&
    navigator.canShare?.({ files: [file] })
  ) {
    navigator
      .share({
        title: "Check out my design!",
        files: [file],
      })
      .then(() => toast("Image shared!"))
      .catch((err) => {
        console.error("Share failed:", err);
        alert("Sharing was cancelled or failed.");
      });
  } else if (typeof cordova !== "undefined" && window.plugins?.socialsharing) {
    window.plugins.socialsharing.share(
      "Check out my image!",
      null,
      imageData,
      null,
      () => toast("Shared successfully!"),
      (err) => alert("Share failed: " + err)
    );
  } else {
    alert("Sharing is not supported on this device.");
  }
  
  // Track share
  window.Analytics?.trackFeatureUse('share');
}
async function handleSavePDF() {


  if (!window.Premium?.isUserPremium) {
    window.Premium.showPremiumContainer?.();
    canvas.interactive = true;
    canvas.renderAll();
    return;
  }

  const filename = saveImagePanelContainer
    .querySelector(".user_image_name")
    .value.trim();
  if (!filename) {
    toast("Please enter a file name.");
    return;
  }

  // Export canvas as JPEG with optimized quality and resolution
  window.resetZoom?.();
  const imageData = canvas.toDataURL({
    format: "jpeg",
    quality: 1, // Adjust for smaller file
    multiplier: canvas.divideCount < 6 ? 6 : canvas.divideCount,
  });
  window.restoreZoom?.();

  // Create A4-sized PDF in millimeters
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgProps = pdf.getImageProperties(imageData);

  // Calculate scaling to fit image in page
  const ratio = Math.min(
    pageWidth / imgProps.width,
    pageHeight / imgProps.height
  );

  const imgWidth = imgProps.width * ratio;
  const imgHeight = imgProps.height * ratio;

  // Add image to PDF
  pdf.addImage(imageData, "JPEG", 0, 0, imgWidth, imgHeight);

  const fullName = `${filename}_${Math.floor(Math.random() * 100000)}.pdf`;

  // Save in browser or Cordova
  if (typeof cordova === "undefined") {
    pdf.save(fullName);
    toast("PDF downloaded successfully!");
  } else {
    const blob = pdf.output("blob");

    window.checkFilePermission().then(() => {
      if (!window.checkIfFileSystemAllowed) {
        window.resolveLocalFileSystemURL(
          cordova.platformId === "android"
            ? cordova.file.externalRootDirectory
            : cordova.file.documentsDirectory,
          (root) => {
            window.checkIfFileSystemAllowed = true;
            window.rootDir = root;
            createAndSaveFile(root, fullName, blob);
          }
        );
      } else {
        createAndSaveFile(window.rootDir, fullName, blob);
      }
    });

    toast("PDF saved to device!");
  }
  
  // Track PDF export
  window.Analytics?.trackExport('PDF');
}

function handleOrderPrint() {
  alert("Order Print feature is coming soon.");
}

// Exported handler with modular structure
const save_image_file = async function save_image_file(
  filename,
  format,
  callback,
  forReturn = false
) {
  const isCordova = typeof cordova !== "undefined";
  const fileName = filename + Math.floor(Math.random() * 100000);

  if (format === ".json") {
    // if (!filename?.includes("user_history")) {
    //   if (!window.Premium?.isUserPremium) {
    //     window.Premium.showPremiumContainer?.();
    //     canvas.interactive = true;
    //     canvas.renderAll();
    //     return callback();
    //   }
    // }
    return handleJSONExport(filename, format, callback, forReturn);
  }
  if (format === ".svg") {
    if (!window.Premium?.isUserPremium) {
      window.Premium.showPremiumContainer?.();
      canvas.interactive = true;
      canvas.renderAll();
      return callback();
    }
    return handleSVGExport(fileName, callback);
  }

  window.resetZoom?.(); // Fix zoom cropping
  canvas.interactive = false;
  canvas.renderAll();
  const base64Info = canvas.toDataURL({
    format: format === ".json" ? "png" : format.replace(".", ""),
    quality: 2,
    multiplier: canvas.divideCount < 6 ? 6 : canvas.divideCount,
  });
  window.restoreZoom?.();

  if (!isCordova) {
    const a = document.createElement("a");
    a.href = base64Info;
    a.download = `${fileName}${format}`;
    a.click();
    toast("Image downloaded successfully!");
  } else {
    await window.checkFilePermission();
    const byteString = base64Info.split(",")[1];
    cordova.plugins.CordovaAndroidMediaStore.store(
      byteString,
      "Pictures/inHoto/",
      `${fileName}${format}`
    );
    saveImagePanel.hide();
    toast("Image saved successfully!");
  }

  canvas.interactive = true;
  canvas.renderAll();
  callback();
};
window.save_image_file = save_image_file;

function handleSVGExport(filename, callback) {
  const svgContent = canvas.toSVG();
  const svgBlob = new Blob([svgContent], {
    type: "image/svg+xml;charset=utf-8",
  });
  return downloadOrWrite(svgBlob, `${filename}.svg`, callback);
}

function downloadOrWrite(blob, filename, callback) {
  if (typeof cordova === "undefined") {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast("File downloaded successfully!");
    saveImagePanel.hide();
    callback();
  } else {
    window.checkFilePermission().then(() => {
      createAndSaveFile(window.rootDir, filename, blob);
      saveImagePanel.hide();
      toast("File saved on device!");
      callback();
    });
  }
  canvas.interactive = true;
  canvas.renderAll();
}

function dataURLToBlob(dataUrl) {
  const byteString = atob(dataUrl.split(",")[1]);
  const mimeString = dataUrl.split(",")[0].split(":")[1].split(";")[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeString });
}

async function handleJSONExport(filename, format, callback, forReturn) {
  return new Promise((resolve) => {
    const newCanvas = new fabric.StaticCanvas(null, {
      width: canvas.originalWidth,
      height: canvas.originalHeight,
    });

    newCanvas.loadFromJSON(
      canvas.toJSON([
        "lockMovementX",
        "lockMovementY",
        "lockRotation",
        "lockScalingX",
        "lockScalingY",
        "lockUniScaling",
        "selectable",
        "perPixelTargetFind",
        "allowTouchScrolling",
        "clipData",
        "fromSVG",
        "maxTextChars",
        "isEditable",
        "svgItems",
      ]),
      async () => {
        const group = new fabric.Group(newCanvas.getObjects());
        const scaleFactor = Math.pow(canvas.divideBy, canvas.divideCount);

        group.scaleToWidth(group.width * scaleFactor);
        group.scaleToHeight(group.height * scaleFactor);
        group.set({
          left: group.left * scaleFactor,
          top: group.top * scaleFactor,
        });
        group.setCoords();

        newCanvas.add(group);
        newCanvas.renderAll();

        group.ungroupOnCanvas();
        newCanvas.remove(group);

        const projectFile = newCanvas.toJSON([
          "lockMovementX",
          "lockMovementY",
          "lockRotation",
          "lockScalingX",
          "lockScalingY",
          "lockUniScaling",
          "selectable",
          "perPixelTargetFind",
          "allowTouchScrolling",
          "clipData",
          "fromSVG",
          "maxTextChars",
          "isEditable",
          "svgItems",
        ]);
        projectFile.dimension = {
          width: newCanvas.getWidth(),
          height: newCanvas.getHeight(),
        };

        if (forReturn) {
          newCanvas.dispose();
          canvas.interactive = true;
          canvas.renderAll();
          callback(projectFile);
          resolve(projectFile);
          return;
        }

        const dataForBlob = new Blob([JSON.stringify(projectFile)], {
          type: "text/json;charset=utf-8",
        });
        const fullName = `${filename}_${Math.floor(
          Math.random() * 100000
        )}${format}`;

        if (typeof cordova === "undefined") {
          const a = document.createElement("a");
          a.href = `data:text/json;charset=utf-8,${encodeURIComponent(
            JSON.stringify(projectFile)
          )}`;
          a.download = fullName;
          a.click();
          toast("Project file successfully saved!");
          // Clear persistence session as it's now manually saved
          if (window.editorPersistence) window.editorPersistence.clearSession();
        } else {
          await window.checkFilePermission();
          const onSaveSuccess = (root, name, blob) => {
             createAndSaveFile(root, name, blob);
             // Clear persistence session as it's now manually saved
             if (window.editorPersistence) window.editorPersistence.clearSession();
          };

          if (!window.checkIfFileSystemAllowed) {
            window.resolveLocalFileSystemURL(
              cordova.platformId === "android"
                ? cordova.file.externalRootDirectory
                : cordova.file.documentsDirectory,
              (root) => {
                window.checkIfFileSystemAllowed = true;
                window.rootDir = root;
                onSaveSuccess(root, fullName, dataForBlob);
              }
            );
          } else {
            onSaveSuccess(window.rootDir, fullName, dataForBlob);
          }
        }

        newCanvas.dispose();
        canvas.interactive = true;
        canvas.renderAll();
        callback();
        resolve();
      }
    );
  });
}
window.handleJSONExport = handleJSONExport;

function createAndSaveFile(root, fullName, blobData) {
  if (cordova.platformId === "ios") {
    window.createDirectory(root, "Files/", (dir) => {
      window.createFile(dir, fullName, blobData);
    });
  } else {
    window.createDirectory(
      root,
      cordova.platformId === "android" ? "Download/" : "Documents/",
      (downloadDir) => {
        window.createDirectory(downloadDir, "inHoto/", (dir) => {
          window.createFile(dir, fullName, blobData);
        });
      }
    );
  }
}

function createAndSaveFileWithPath(root, fullName, blobData, callback) {
  if (cordova.platformId === "ios") {
    window.createDirectory(root, "Files/", (dir) => {
      dir.getFile(
        fullName,
        { create: true, exclusive: false },
        (fileEntry) => {
          fileEntry.createWriter((fileWriter) => {
            fileWriter.onwriteend = () => {
              callback(fileEntry.toURL()); // Pass the file path to printer
            };
            fileWriter.onerror = (e) =>
              console.log("Failed file write: " + e.toString());
            fileWriter.write(blobData);
          });
        },
        (error) =>
          console.log(
            `Error while creating file for print: ${JSON.stringify(error)}`
          )
      );
    });
  } else {
    window.createDirectory(
      root,
      cordova.platformId === "android" ? "Download/" : "Documents/",
      (downloadDir) => {
        window.createDirectory(downloadDir, "inHoto/", (dir) => {
          dir.getFile(
            fullName,
            { create: true, exclusive: false },
            (fileEntry) => {
              fileEntry.createWriter((fileWriter) => {
                fileWriter.onwriteend = () => {
                  callback(fileEntry.toURL()); // Pass the file path to printer
                };
                fileWriter.onerror = (e) =>
                  console.log("Failed file write: " + e.toString());
                fileWriter.write(blobData);
              });
            },
            (error) =>
              console.log(
                `Error while creating file for print: ${JSON.stringify(error)}`
              )
          );
        });
      }
    );
  }
}
