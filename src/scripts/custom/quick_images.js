import { iPanel } from "./iPanel";
import { alert, confirm } from "./dialogs";

class QuickImagesPanel {
  constructor(buttonSelector) {
    this.quickImagesBtn = document.querySelector(buttonSelector);
    this.quickImagesBtn.addEventListener("click", () => this.openPanel());

    document.addEventListener("click", (e) => this.handleOutsideClick(e));

    this.panel = new iPanel("quick_images_panel");
    this.panel.template = `
      <div class="quick-images-replace">
        <p> Quickly replace images in the canvas. </p>
        <hr>
        <div class="imagesContainer"></div>
      </div>
    `;

    this.initialized = false;
  }

  openPanel(focusIndex = null, group = null) {
    this.focusIndex = focusIndex;
    this.group = group;

    if (!this.initialized) {
      this.panel.init({
        tab_name: "Image Manager",
        panel_icon: '<i class="mdi mdi-image"></i>',
      });
      this.container = this.panel.selector;
      this.initialized = true;
    }

    this.panel.show();
    this.refresh();
  }

  refresh() {
    this.loadImages(this.group, this.focusIndex);
  }

  loadImages(group, focusIndex) {
    const objects = group ? group.getObjects() : canvas.getObjects();
    const imagesContainer = this.container.querySelector(".imagesContainer");
    imagesContainer.innerHTML = "";

    const imageObjects = objects
      .filter((obj) => obj.type === "image")
      .map((obj) => {
        return { image: obj, group: group ? group : null };
      });
    let groupImages = [];
    objects.forEach((obj) => {
      if (obj.type == "group") {
        groupImages = groupImages.concat(
          obj._objects
            .filter((text) => {
              return text instanceof fabric.Image;
            })
            .map((image) => {
              return {
                image: image,
                group: obj,
              };
            })
        );
      }
    });

    if ([...imageObjects, ...groupImages].length === 0) {
      imagesContainer.innerHTML = "<p>No images in the canvas to manage.</p>";
      return;
    }

    [...imageObjects, ...groupImages].forEach((imgObject, index) => {
      const imageContainer = this.createImageContainer(imgObject, index);
      imagesContainer.appendChild(imageContainer);

      if (focusIndex === index) {
        setTimeout(() => {
          imageContainer.querySelector(".image-menu-btn").focus();
        }, 100);
      }
    });
  }

  createImageContainer(imgObject, index) {
    const img = imgObject.image;
    const group = imgObject.group;
    const imgElement = document.createElement("img");
    imgElement.src = img.getSrc();
    imgElement.classList.add("previewImage");

    const hiddenFileInput = this.createFileInput(img, imgElement);

    const imageContainer = document.createElement("div");
    imageContainer.classList.add("imageContainer");
    imageContainer.appendChild(imgElement);
    imageContainer.appendChild(hiddenFileInput);

    const overlay = document.createElement("div");
    overlay.classList.add("image-overlay");
    overlay.innerHTML = '<i class="mdi mdi-image-edit-outline"></i>';
    overlay.addEventListener("click", (e) => {
      e.stopPropagation();
      //CHECK IF THE OBJECT IS CLIPPED BY CLIPDATA PROPERTY
      if (img.clipData != null || img.clipData != undefined) {
        //EDIT THE CLIPDATA
        window.editClipPath(img, (isEdited) => {
          setTimeout(() => {
            if (this.group) {
              this.group.dirty = true;
              this.group.setCoords();
            }
            if (group) {
              group.dirty = true;
              group.setCoords();
            }
            canvas.requestRenderAll();
            this.refresh();
          }, 1000);
          return;
        }); //THIS FUNCTION IS IN THE CLIPPATH.JS FILE
        return;
      }
      hiddenFileInput.click();
    });

    const menuButton = document.createElement("button");
    menuButton.classList.add("image-menu-btn");
    menuButton.innerHTML = `<i class="mdi mdi-dots-vertical"></i>`;
    menuButton.addEventListener("click", (e) => {
      e.stopPropagation();
      this.toggleDropdown(dropdown);
    });

    const dropdown = document.createElement("div");
    dropdown.classList.add("dropdown-content");
    dropdown.appendChild(
      this.createReplaceButton(hiddenFileInput, img, this.group || group)
    );
    dropdown.appendChild(this.createReAddButton(img, this.group || group));
    dropdown.appendChild(this.createDeleteButton(img, this.group || group));

    imageContainer.appendChild(overlay);
    imageContainer.appendChild(menuButton);
    imageContainer.appendChild(dropdown);

    return imageContainer;
  }

  toggleDropdown(dropdown) {
    document.querySelectorAll(".dropdown-content").forEach((el) => {
      if (el !== dropdown) el.classList.remove("show");
    });
    dropdown.classList.toggle("show");
  }

  handleOutsideClick(e) {
    if (
      !e.target.closest(".image-menu-btn") &&
      !e.target.closest(".dropdown-content")
    ) {
      document
        .querySelectorAll(".dropdown-content.show")
        .forEach((el) => el.classList.remove("show"));
    }
  }

  createFileInput(img, imgElement) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.style.display = "none";

    input.addEventListener("change", (event) => {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          fabric.Image.fromURL(e.target.result, (newImg) => {
            const targetWidth = img.getScaledWidth();
            const targetHeight = img.getScaledHeight();

            const newImageWidth = newImg.width;
            const newImageHeight = newImg.height;

            let scale;

            if (newImageWidth >= newImageHeight) {
              // Match width
              scale = targetWidth / newImageWidth;
            } else {
              // Match height
              scale = targetHeight / newImageHeight;
            }

            newImg.scaleX = scale;
            newImg.scaleY = scale;

            img.setElement(newImg.getElement());
            img.scaleX = scale;
            img.scaleY = scale;
            img.setCoords();

            canvas.requestRenderAll();
            imgElement.src = newImg.getSrc();
          });
        };
        reader.readAsDataURL(file);
      }
    });

    return input;
  }

  createReplaceButton(hiddenFileInput, img, group) {
    const btn = document.createElement("button");
    btn.innerHTML = `<i class="mdi mdi-image-edit-outline"></i> Replace`;
    btn.addEventListener("click", async () => {
      //CHECK IF THE OBJECT IS CLIPPED BY CLIPDATA PROPERTY
      if (img.clipData != null || img.clipData != undefined) {
        //EDIT THE CLIPDATA
        window.editClipPath(img, (isEdited) => {
          setTimeout(() => {
            if (group) {
              group.dirty = true;
              group.setCoords();
            }
            canvas.requestRenderAll();
            this.refresh();
          }, 1000);
          return;
        }); //THIS FUNCTION IS IN THE CLIPPATH.JS FILE
        return;
      }
      hiddenFileInput.click();
    });
    return btn;
  }

  createReAddButton(img, group) {
    const btn = document.createElement("button");
    btn.innerHTML = `<i class="mdi mdi-plus"></i> Re-Add`;

    btn.addEventListener("click", () => {
      fabric.Image.fromURL(img._element.src, (newImg) => {
        newImg.set({
          left: 50,
          top: 50,
          scaleX: img.scaleX,
          scaleY: img.scaleY,
          angle: 0,
          ...(img.clipData ? { clipData: img.clipData } : {}),
        });
        if (group) {
          group.addWithUpdate(newImg);
          group.dirty = true;
        } else {
          canvas.add(newImg);
          canvas.centerObject(newImg);
        }
        canvas.setActiveObject(newImg);
        canvas.requestRenderAll();
        this.refresh();
      });
    });

    return btn;
  }

  createDeleteButton(img, group) {
    const btn = document.createElement("button");
    btn.innerHTML = `<i class="mdi mdi-delete"></i> Delete`;

    btn.addEventListener("click", async () => {
      if (await confirm("Are you sure you want to delete this image?")) {
        if (group) {
          group.removeWithUpdate(img);
          group.dirty = true;
        } else {
          canvas.remove(img);
        }
        canvas.requestRenderAll();
        this.refresh();
      }
    });
    return btn;
  }
}

const quickImagesPanel = new QuickImagesPanel(".quick-images-btn");
window.quickImagesPanel = quickImagesPanel;

// quickImagesPanel.openPanel(0, optionalGroupObject);
