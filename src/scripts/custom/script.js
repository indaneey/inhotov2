import "./history";
import "./versionGate";
import "./networkStatus";
import "./panelstack";
import "../hammer.min";
import "./vibrate";
import { alert, confirm, prompt, beep } from "./dialogs";
import "./ads";
import "./notification";
import "./auth";
import "./watermark";
import "./openShare";
import "./tracing";
// import "./layer";

//--------------Canvas Elements Editor---------->>
const fontContainer = document.querySelector(".fontContainer");

var objectProperties = fontContainer.querySelector(".objectProperties");
var objectPropertiesValues = fontContainer.querySelector(
  ".objectPropertiesValues"
);

function applyElementProperty(element) {
  objectProperties.innerHTML = `
				<div class="icon">Edit</div>
				<div class="icon">Size</div>
				<div class="icon">Rotation</div>
				<div class="icon">Crop</div>
				<div class="icon">Opacity</div>
				<div class="icon">Filters</div>
				<div class="icon">Blur</div>
				<div class="icon">Curve</div>
				<div class="icon">Saturation</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				<div class="icon">icon</div>
				`;
}
function elementPropertyValue() {
  objectProperties.addEventListener("click", (item) => {
    if (item.target.textContent == "Edit") {
      //console.log('Replace Image')
      objectPropertiesValues.innerHTML = `
					<div class="replace-image">
						<small style="font-size: .7rem;" for="userImageBtn">REPLACE IMAGE <i class="fas fa-upload"></i></small>
						<i data-toggle="tooltip" data-placement="top" title="Replace image" id="userImageBtn" class="fas fa-image"></i>
					</div>
					`;
    }
    if (item.target.textContent == "Size") {
      objectPropertiesValues.innerHTML = `
					<div id="size-slider" class="sliderRange">
						<label for="">-100</label>
						<input class="mainSlider" type="range" name="sizeslider" id="size-slider-range" min="-100" max="100" value="0">
						<label for="">100</label>
					</div>
					`;
    }
    if (item.target.textContent == "Rotation") {
      objectPropertiesValues.innerHTML = `
					<div id="rotation-slider" class="sliderRange">
						<label for="">0</label>
						<input class="mainSlider" type="range" name="rotationslider" id="rotaion-slider-range" min="0" max="360" value="180">
						<label for="">360</label>
					</div>
					`;
    }
    if (item.target.textContent == "Opacity") {
      objectPropertiesValues.innerHTML = `
					<div id="opacity-slider" class="sliderRange">
						<label for="">0</label>
						<input class="mainSlider" type="range" name="opacityslider" id="opacity-slider-range" min="0" max="100" value="100">
						<label for="">100</label>
					</div>
					`;
    }
    if (item.target.textContent == "Blur") {
      //console.log('Image Blur')
      objectPropertiesValues.innerHTML = `
					<div id="blur-slider" class="sliderRange">
						<label for="">0</label>
						<input class="mainSlider" type="range" name="blurslider" id="blur-slider-range" min="0" max="100" value="0">
						<label for="">100</label>
					</div>
					`;
    }
  });
}

//_________________________________END---------->>

//___________________ModifyBar Control---------------->>>>
const modifyBar = document.querySelector(".modifyBar");

var textContainerPhone = document.querySelector(".textContainerPhone");
var easySetupPhoneBtn = document.querySelector(".easySetupPhoneBtn");

easySetupPhoneBtn.addEventListener("click", (e) => {
  fontContainer.style.display = "none";
  textContainerPhone.style.display = "flex";
  canvas._objects.forEach((f) => {
    if (f.text) {
      var customText = document.createElement("textarea");
      customText.type = "text";
      customText.textContent = f.text;
      textContainerPhone.appendChild(customText);
      e.target.style.display = "none";
    }
    textContainerPhone.addEventListener("click", (e) => {
      // console.log(e.target.textContent)
      if (f.text == e.target.textContent) {
        e.target.oninput = function () {
          f.set("text", this.value).setCoords;
          canvas.requestRenderAll();
        };
      }
    });
  });
});

//__________________________________________END

function randomObjectColor() {
  var icon = fontContainer.querySelectorAll(".icon");
  Array.from(icon).forEach((e) => {
    var randomColor = Math.floor(Math.random() * 1000000);
    // console.log(randomColor)
    e.style.backgroundColor = `#${randomColor}3a`;
    e.style.color = `rgb(187, 187, 187)`;
  });
}

// New controller handler

var resize_icon = `<svg version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px"
							viewBox="0 0 182.931 182.931" style="enable-background:new 0 0 182.931 182.931;" xml:space="preserve">
					<path d="M173.93,92.798c-4.971,0-9,4.029-9,9v50.404L30.728,18h50.404c4.971,0,9-4.029,9-9s-4.029-9-9-9H9C4.03,0,0,4.029,0,9
						v72.132c0,4.971,4.029,9,9,9s9-4.029,9-9V30.729l134.202,134.202h-50.404c-4.971,0-9,4.029-9,9s4.029,9,9,9h72.132
						c4.971,0,9-4.029,9-9v-72.132C182.93,96.828,178.901,92.798,173.93,92.798z"/>
					</svg>`;

//create svg file
function create_svg_file(string) {
  var svg_string = string.replace(/<svg[^>]*>/, "").replace(/<\/svg>/, "");
  var svg_file = new Blob([svg_string], {
    type: "image/svg+xml;charset=utf-8",
  });
  return svg_file;
}

// console.log(create_svg_file(resize_icon));

// fabric.Object.prototype.statefullCache = true
// fabric.Object.prototype.cornerStrokeColor = "red";
// fabric.Object.prototype.hasControls = false;
//hide controls

var controlsUtils = fabric.controlsUtils,
  scaleSkewStyleHandler = controlsUtils.scaleSkewCursorStyleHandler,
  scaleStyleHandler = controlsUtils.scaleCursorStyleHandler,
  scalingEqually = controlsUtils.scalingEqually,
  scalingYOrSkewingX = controlsUtils.scalingYOrSkewingX,
  scalingXOrSkewingY = controlsUtils.scalingXOrSkewingY,
  scaleOrSkewActionName = controlsUtils.scaleOrSkewActionName,
  objectControls = fabric.Object.prototype.controls;

//disable all the default controls
objectControls.ml = new fabric.Control({
  x: -0.5,
  y: 0,
  visible: false,
  // cursorStyleHandler: null, //scaleSkewStyleHandler
  // actionHandler: null, //scalingXOrSkewingY
  getActionName: scaleOrSkewActionName,
});

objectControls.mr = new fabric.Control({
  x: 0.5,
  y: 0,
  visible: false,
  // cursorStyleHandler: null, //scaleSkewStyleHandler
  actionHandler: scalingXOrSkewingY,
  getActionName: scaleOrSkewActionName,
});

objectControls.mb = new fabric.Control({
  x: 0,
  y: 0.5,
  visible: false,
  // cursorStyleHandler: null, //scaleSkewStyleHandler
  // actionHandler: null, //scalingYOrSkewingX
  getActionName: scaleOrSkewActionName,
});

objectControls.mt = new fabric.Control({
  x: 0,
  y: -0.5,
  visible: false,
  // cursorStyleHandler: null, //scaleSkewStyleHandler
  // actionHandler: null, //scalingYOrSkewingX,
  getActionName: scaleOrSkewActionName,
});

objectControls.tl = new fabric.Control({
  x: -0.5,
  y: -0.5,
  visible: false,
  // cursorStyleHandler: null, //scaleStyleHandler
  // actionHandler: null, //scalingEqually
});

objectControls.tr = new fabric.Control({
  x: 0.5,
  y: -0.5,
  visible: false,
  // cursorStyleHandler: null, //scaleStyleHandler
  // actionHandler: scalingEqually
});

objectControls.bl = new fabric.Control({
  x: -0.5,
  y: 0.5,
  visible: false,
  // cursorStyleHandler: scaleStyleHandler,
  // actionHandler: null, //scalingEqually
});

objectControls.br = new fabric.Control({
  x: 0.5,
  y: 0.5,
  visible: false,
  // cursorStyleHandler: null, //scaleStyleHandler
  // actionHandler: null, //scalingEqually
});

objectControls.mtr = new fabric.Control({
  x: 0,
  y: -0.5,
  actionHandler: controlsUtils.rotationWithSnapping,
  cursorStyleHandler: controlsUtils.rotationStyleHandler,
  offsetY: -25,
  withConnection: true,
  actionName: "rotate",
  render: render_rotate_icon,
  visible: true,
});

// fabric.Object.prototype.controls.replace_hoto = new fabric.Control({
//   x: 0.5,
//   y: -0.5,
//   offsetY: -0,
//   offsetX: 0,
//   cursorStyle: "pointer",
//   mouseUpHandler: replace_hoto,
//   render: renderReplaceHotoIcon,
//   // withConnection: true,
//   // cornerSize: 90
// });
fabric.Object.prototype.controls.scaleElement = new fabric.Control({
  x: 0.5,
  y: 0.5,
  offsetY: 5,
  offsetX: 5,
  // cursorStyle: 'pointer',
  // actionHandler: scalingEqually,
  actionHandler: scalingEqually,
  cursorStyleHandler: scaleStyleHandler,
  render: render_scale_icon,
  // cornerSize: 90,
  withConnection: true,
  // actionName: "scaling",
});
fabric.Object.prototype.controls.moveElement = new fabric.Control({
  x: -0.5,
  y: -0.5,
  offsetY: -10,
  offsetX: -10,
  // cursorStyle: 'pointer',
  // actionHandler: scalingEqually,
  actionHandler: controlsUtils.dragHandler,
  // cursorStyleHandler: controlsUtils.moveStyleHandler,
  render: render_move_icon,
  // cornerSize: 90,
  withConnection: true,
  // actionName: "scaling",
});
fabric.Object.prototype.controls.deleteElement = new fabric.Control({
  x: -0.5,
  y: -0.5,
  offsetY: 0,
  offsetX: 0,
  visible: false,
  cursorStyle: "pointer",
  // actionHandler: scalingEqually,
  mouseUpHandler: delete_element,
  // cursorStyleHandler: scaleStyleHandler,
  render: render_delete_icon,
  // cornerSize: 90,
  withConnection: true,
  // actionName: "deleting",
});

//FOR TEXTBOX
var textBoxControls = (fabric.Textbox.prototype.controls = {});
textBoxControls.mtr = objectControls.mtr;
textBoxControls.tr = objectControls.tr;
textBoxControls.br = objectControls.br;
textBoxControls.tl = objectControls.tl;
textBoxControls.bl = objectControls.bl;
textBoxControls.mt = objectControls.mt;
textBoxControls.mb = objectControls.mb;
textBoxControls.scaleElement = objectControls.scaleElement;
textBoxControls.deleteElement = objectControls.deleteElement;
textBoxControls.moveElement = objectControls.moveElement;

textBoxControls.mr = new fabric.Control({
  x: 0.5,
  y: 0,
  offsetX: 0,
  visible: true,
  actionHandler: controlsUtils.changeWidth,
  cursorStyleHandler: scaleSkewStyleHandler,
  render: renderResizeXIcon,
  // actionName: 'resizing',
});

let resizeXIcon = document.createElement("img");
resizeXIcon.src = `../assets/resize-x-svgrepo-com.png`;
function renderResizeXIcon(ctx, left, top, styleOverride, fabricObject) {
  var style = fabricObject.get("style") || {};
  var fill = style.fill || "#000000";
  var stroke = style.stroke || "#000000";
  var strokeWidth = style.strokeWidth || 1;
  var strokeDashArray = style.strokeDashArray || "";
  var strokeLineCap = style.strokeLineCap || "butt";

  let objectWidth = fabricObject.width * fabricObject.scaleX;
  let objectHeight = fabricObject.height * fabricObject.scaleY;
  let size = 60;
  //CALCULATE SIZE based on the object height
  size = objectHeight / 1.5;
  if (size > 50) {
    size = 50;
  }

  ctx.save();
  ctx.translate(left, top);
  ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
  // ctx.drawImage(resizeXIcon, -size / 2, -size / 2, size, size);
  //DRAW IMAGE BUT LET WIDHT BE 40 AND HEIGHT SHOULD BE OBJECT HEIGHT DIVIDED BY 1.5
  ctx.drawImage(resizeXIcon, -40 / 2, -size / 2, 40, size);
  ctx.restore();
}

//FOR RECT
var rectControls = (fabric.Rect.prototype.controls = {});
rectControls.mtr = objectControls.mtr;
rectControls.tr = objectControls.tr;
rectControls.br = objectControls.br;
rectControls.tl = objectControls.tl;
rectControls.bl = objectControls.bl;
rectControls.mt = objectControls.mt;
rectControls.mb = objectControls.mb;
rectControls.scaleElement = objectControls.scaleElement;
rectControls.deleteElement = objectControls.deleteElement;
rectControls.moveElement = objectControls.moveElement;
rectControls.mr = textBoxControls.mr;

//RESIZE Y
rectControls.mb = new fabric.Control({
  x: 0,
  y: 0.5,
  offsetX: 0,
  visible: true,
  cursorStyleHandler: scaleSkewStyleHandler,
  actionHandler: scalingYOrSkewingX,
  render: renderResizeYIcon,
  // actionName: 'resizing',
});

let resizeYIcon = document.createElement("img");
resizeYIcon.src = `../assets/resize-y-svgrepo-com.png`;
function renderResizeYIcon(ctx, left, top, styleOverride, fabricObject) {
  var style = fabricObject.get("style") || {};
  var fill = style.fill || "#000000";
  var stroke = style.stroke || "#000000";
  var strokeWidth = style.strokeWidth || 1;
  var strokeDashArray = style.strokeDashArray || "";
  var strokeLineCap = style.strokeLineCap || "butt";

  let objectWidth = fabricObject.width * fabricObject.scaleX;
  let objectHeight = fabricObject.height * fabricObject.scaleY;
  let size = 60;
  //CALCULATE SIZE based on the object width
  size = objectWidth / 1.5;
  if (size > 50) {
    size = 50;
  }

  ctx.save();
  ctx.translate(left, top);
  ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
  // ctx.drawImage(resizeYIcon, -size / 2, -size / 2, size, size);
  //DRAW IMAGE BUT LET WIDHT BE 40 AND HEIGHT SHOULD BE OBJECT HEIGHT DIVIDED BY 1.5
  ctx.drawImage(resizeYIcon, -size / 2, -40 / 2, size, 40);
  ctx.restore();
}

// var replace_hoto_icon = "public/assets/replace_hoto_icon.png"
var img = document.createElement("img");
img.src = "../assets/image-svgrepo-com.png";

//___________END

function replace_hoto(eventData, transform) {
  // console.log(transform, "eventData")
  // if(transform.target.type != "image" && transform.target.selectable != false){
  //     return false
  // }
  var target = transform.target;
  //   console.log(target)

  var canvas = target.canvas;

  //CHECK IF THE OBJECT IS CLIPPED BY CLIPDATA PROPERTY
  if (target.clipData != null || target.clipData != undefined) {
    //EDIT THE CLIPDATA
    window.editClipPath(); //THIS FUNCTION IS IN THE LAYER.JS FILE
  } else {
    //Replace image to canvas
    var filer = document.getElementById("file");

    var reducer = new window.ImageBlobReduce({
      pica: window.ImageBlobReduce.pica({ features: ["js", "wasm", "ww"] }),
    });

    filer.oninput = function (i) {
      var file = i.target.files[0];

      reducer
        .toBlob(file, {
          unsharpAmount: 50,
          unsharpRadius: 0.6,
          unsharpThreshold: 2,
          max: 800,
          alpha: true,
        })
        .then((pic) => {
          // console.log(pic)
          // document.querySelector('.he').src = URL.createObjectURL(pic)
          canvas
            .getActiveObject()
            .setSrc(URL.createObjectURL(pic), canvas.renderAll.bind(canvas))
            .setCoords;
          canvas.requestRenderAll();
        })
        .catch((err) => {
          console.log(err);
        });
    };
    filer.click();
  }
}

function renderReplaceHotoIcon(ctx, left, top, styleOverride, fabricObject) {
  // console.log(fabricObject, "fabricObject")
  if (fabricObject.type != "image" && fabricObject.selectable != false) {
    objectControls.replace_hoto.visible = false;
    setTimeout(() => {
      objectControls.replace_hoto.visible = true;
    }, 200);
    return false;
  }

  var size = 25;
  ctx.save();
  ctx.translate(left, top);
  ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}

//for scale element
var scale_image = document.createElement("img");
scale_image.src = `../assets/chevron-down-svgrepo-com.png`;

function render_scale_icon(ctx, left, top, styleOverride, fabricObject) {
  // if(fabricObject.type != "image" && fabricObject.selectable != false){
  //     return false
  // }

  var size = 60;
  ctx.save();
  ctx.translate(left, top);
  ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
  ctx.drawImage(scale_image, -size / 2, -size / 2, size, size);
  ctx.restore();
}

//for scale element
var move_image = document.createElement("img");
move_image.src = `../assets/move-svgrepo-com.png`;

function render_move_icon(ctx, left, top, styleOverride, fabricObject) {
  // if(fabricObject.type != "image" && fabricObject.selectable != false){
  //     return false
  // }

  var size = 20;
  ctx.save();
  ctx.translate(left, top);
  ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
  ctx.drawImage(move_image, -size / 2, -size / 2, size, size);
  ctx.restore();
}

//rotate image
let rotate_image = document.createElement("img");
rotate_image.src = "../assets/rotate-left-circle-svgrepo-com.png";
function render_rotate_icon(ctx, left, top, styleOverride, fabricObject) {
  var style = fabricObject.get("style") || {};
  var fill = style.fill || "#000000";
  var stroke = style.stroke || "#000000";
  var strokeWidth = style.strokeWidth || 1;
  var strokeDashArray = style.strokeDashArray || "";
  var strokeLineCap = style.strokeLineCap || "butt";
  var strokeLineJoin = style.strokeLineJoin || "miter";

  var width = fabricObject.get("width");
  var height = fabricObject.get("height");
  var radius = fabricObject.get("radius");
  var angle = fabricObject.get("angle");
  var scaleX = fabricObject.get("scaleX");
  var scaleY = fabricObject.get("scaleY");

  //HIDE CONTROL IF OBJECT IS NOT TEXTBOX
  // if(fabricObject.type != "textbox"){
  //   this.visible = false
  //   setTimeout(()=>{this.visible = true;}, 0)
  //   return false
  // }

  var size = 25;
  ctx.save();
  // ctx.rotate(angle * Math.PI / 180);
  ctx.translate(left, top);
  ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
  ctx.drawImage(rotate_image, -size / 2, -size / 2, size, size);
  ctx.restore();
}
("a7a5a5");
//delete item
let delete_image = document.createElement("img");
delete_image.src = `../assets/delete-svgrepo-com (1).png`;
function delete_element(eventData, transform) {
  // if(transform.target.type != "image" && transform.target.selectable != false){
  //     return false
  // }
  canvas.remove(transform.target);
}
function render_delete_icon(ctx, left, top, styleOverride, fabricObject) {
  // if(fabricObject.type != "image" && fabricObject.selectable != false){
  //     return false
  // }

  var size = 25;
  ctx.save();
  ctx.translate(left, top);
  ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
  ctx.drawImage(delete_image, -size / 2, -size / 2, size, size);
  ctx.restore();
}

//CHECK TEXT CHARACTERS AND LIMIT WHEN TYPING IN TEXTBOX AND ALSO IN  CANVAS
async function checkTextLimit() {
  //IN CANVAS
  canvas.on("text:changed", function (e) {
    // console.log('TEXT CHANGED!')
    let target = e.target;
    if (!target && !target.maxTextChars) return;

    let limit = +target.maxTextChars;
    let textLen = target.text.length;

    if (textLen > limit) {
      target.set("text", target.text.slice(0, limit)).setCoords();
      //DISCARD ACTIVE OBJECT
      canvas.discardActiveObject().renderAll();

      //SHOW ALERT
      alert(
        "You have reached the maximum limit of characters allowed for this text"
      );
    }
  });
}
checkTextLimit();

// Change the padding logic to include background-color
fabric.Textbox.prototype.set({
  _getNonTransformedDimensions() {
    // Object dimensions
    return new fabric.Point(this.width, this.height).scalarAdd(this.padding);
  },
  _calculateCurrentDimensions() {
    // Controls dimensions
    return fabric.util.transformPoint(
      this._getTransformedDimensions(),
      this.getViewportTransform(),
      true
    );
  },
});

//SNAP OBJECTS
(async function () {
  let snap = true;
  let snapThreshold = 3;
  let grid = 50;

  // create grid
  // for (var i = 0; i < (600 / grid); i++) {
  //   canvas.add(new fabric.Line([i * grid, 0, i * grid, 600], {
  //     stroke: '#ccc',
  //     selectable: false
  //   }));
  //   canvas.add(new fabric.Line([0, i * grid, 600, i * grid], {
  //     stroke: '#ccc',
  //     selectable: false
  //   }))
  // }

  canvas.on("object:moving", function (options) {
    // Snap to grid
    // if (Math.round(options.target.left / grid * 4) % 4 == 0 &&
    //     Math.round(options.target.top / grid * 4) % 4 == 0) {
    //     options.target.set({
    //         left: Math.round(options.target.left / grid) * grid,
    //         top: Math.round(options.target.top / grid) * grid
    //     }).setCoords();
    // }

    // Snap to edges and center
    if (snap) {
      // Snap to left
      if (
        options.target.left < snapThreshold &&
        options.target.left > -snapThreshold
      ) {
        options.target
          .set({
            left: 0,
          })
          .setCoords();
      }
      // Snap to right
      const w = canvas.getWidth();
      const targetWidth = options.target.width * options.target.scaleX;
      // if (options.target.left + targetWidth > (w - snapThreshold)   &&  (w + snapThreshold) - 10 > (options.target.left + targetWidth)){
      //     console.log('Snap to right')
      //     options.target.set({
      //         left: w - targetWidth
      //     }).setCoords();
      // }
      // Snap to top
      if (
        options.target.top < snapThreshold &&
        options.target.top > -snapThreshold
      ) {
        options.target
          .set({
            top: 0,
          })
          .setCoords();
      }
      // Snap to bottom
      const h = canvas.getHeight();
      const targetHeight = options.target.height * options.target.scaleY;
      // if ((options.target.top + targetHeight) < (h + snapThreshold) && (options.target.top + targetHeight) > (h - snapThreshold)){
      //     options.target.set({
      //         top: h - targetHeight
      //     }).setCoords();
      // }

      // Snap to center of the canvas
      const w2 = canvas.getWidth() / 2; // half of canvas width
      const oW2 = (options.target.width * options.target.scaleX) / 2; // half of object width
      if (
        options.target.left + oW2 < w2 + snapThreshold &&
        options.target.left + oW2 > w2 - snapThreshold
      ) {
        options.target
          .set({
            left: w2 - oW2,
          })
          .setCoords();

        //REMOVE GUIDELINES BEFORE CREATING NEW ONE
        canvas.getObjects().forEach((object) => {
          if (object.guideLine) {
            canvas.remove(object);
          }
        });

        //CREATE LINE THAT WILL DRAW FROM LEFT TO RIGHT OF THE CANVAS
        canvas.add(
          new fabric.Line([w2, 0, w2, canvas.height], {
            stroke: "red",
            strokeWidth: 1,
            selectable: false,
            guideLine: true,
            excludeFromExport: true,
          })
        );
      } else {
        //REMOVE GUIDELINES BEFORE CREATING NEW ONE
        canvas.getObjects().forEach((object) => {
          if (object.guideLine) {
            canvas.remove(object);
          }
        });
      }

      const h2 = canvas.getHeight() / 2; // Half of canvas height
      const oH2 = options.target.height / 2; // Half of object height
      if (
        options.target.top + oH2 < h2 + snapThreshold &&
        options.target.top + oH2 > h2 - snapThreshold
      ) {
        options.target
          .set({
            top: h2 - oH2,
          })
          .setCoords();
      }
    }

    /**
        Implement edge detection here
      */
    // Loop through each object in canvas
    const objects = canvas.getObjects();
    canvas.requestRenderAll();

    // Loop through each object in canvas
    for (let i = 0; i < objects.length; i++) {
      const obj = objects[i];
      if (obj === options.target) continue;
      // Check if object is close to the target object
      if (Math.abs(obj.left - options.target.left) < snapThreshold) {
        options.target
          .set({
            left: obj.left,
          })
          .setCoords();

        //REMOVE GUIDELINES BEFORE CREATING NEW ONE
        canvas.getObjects().forEach((object) => {
          if (object.guideLine) {
            canvas.remove(object);
          }
        });

        //CREATE LINE THAT WILL DRAW FROM LEFT TO RIGHT OF THE CANVAS
        canvas.add(
          new fabric.Line([obj.left, 0, obj.left, canvas.height], {
            stroke: "red",
            strokeWidth: 1,
            selectable: false,
            guideLine: true,
            excludeFromExport: true,
          })
        );
      }
      if (Math.abs(obj.top - options.target.top) < snapThreshold) {
        options.target
          .set({
            top: obj.top,
          })
          .setCoords();

        //REMOVE GUIDELINES BEFORE CREATING NEW ONE
        canvas.getObjects().forEach((object) => {
          if (object.guideLine) {
            canvas.remove(object);
          }
        });

        //CREATE LINE THAT WILL DRAW FROM TOP TO BOTTOM OF THE CANVAS
        canvas.add(
          new fabric.Line([0, obj.top, canvas.width, obj.top], {
            stroke: "red",
            strokeWidth: 1,
            selectable: false,
            guideLine: true,
            excludeFromExport: true,
          })
        );
      }
      const objWidth = obj.width * obj.scaleX;
      if (Math.abs(obj.left + objWidth - options.target.left) < snapThreshold) {
        options.target
          .set({
            left: obj.left + objWidth,
          })
          .setCoords();

        //REMOVE GUIDELINES BEFORE CREATING NEW ONE
        canvas.getObjects().forEach((object) => {
          if (object.guideLine) {
            canvas.remove(object);
          }
        });

        //CREATE LINE THAT WILL DRAW FROM RIGHT TO LEFT OF THE CANVAS
        canvas.add(
          new fabric.Line(
            [obj.left + objWidth, 0, obj.left + objWidth, canvas.height],
            {
              stroke: "red",
              strokeWidth: 1,
              selectable: false,
              guideLine: true,
              excludeFromExport: true,
            }
          )
        );
      }
      const objHeight = obj.height * obj.scaleY;
      if (Math.abs(obj.top + objHeight - options.target.top) < snapThreshold) {
        options.target
          .set({
            top: obj.top + objHeight,
          })
          .setCoords();

        //REMOVE GUIDELINES BEFORE CREATING NEW ONE
        canvas.getObjects().forEach((object) => {
          if (object.guideLine) {
            canvas.remove(object);
          }
        });

        //CREATE LINE THAT WILL DRAW FROM BOTTOM TO TOP OF THE CANVAS
        canvas.add(
          new fabric.Line(
            [0, obj.top + objHeight, canvas.width, obj.top + objHeight],
            {
              stroke: "red",
              strokeWidth: 1,
              selectable: false,
              guideLine: true,
              excludeFromExport: true,
            }
          )
        );
      }

      //CENTER OF TARGET OBJECT AND OBJECT
      const targetObjectWidth = options.target.width * options.target.scaleX;
      if (
        Math.abs(
          obj.left + objWidth / 2 - options.target.left - targetObjectWidth / 2
        ) < snapThreshold
      ) {
        options.target
          .set({
            left: obj.left + objWidth / 2 - targetObjectWidth / 2,
          })
          .setCoords();

        //REMOVE GUIDELINES BEFORE CREATING NEW ONE
        canvas.getObjects().forEach((object) => {
          if (object.guideLine) {
            canvas.remove(object);
          }
        });

        //CREATE LINE THAT WILL DRAW FROM LEFT TO RIGHT OF THE CANVAS
        canvas.add(
          new fabric.Line(
            [
              obj.left + objWidth / 2,
              0,
              obj.left + objWidth / 2,
              canvas.height,
            ],
            {
              stroke: "red",
              strokeWidth: 1,
              selectable: false,
              guideLine: true,
              excludeFromExport: true,
            }
          )
        );
      }
      const targetObjectHeight = options.target.height * options.target.scaleY;
      if (
        Math.abs(
          obj.top + objHeight / 2 - options.target.top - targetObjectHeight / 2
        ) < snapThreshold
      ) {
        options.target
          .set({
            top: obj.top + objHeight / 2 - targetObjectHeight / 2,
          })
          .setCoords();

        //REMOVE GUIDELINES BEFORE CREATING NEW ONE
        canvas.getObjects().forEach((object) => {
          if (object.guideLine) {
            canvas.remove(object);
          }
        });

        //CREATE LINE THAT WILL DRAW FROM TOP TO BOTTOM OF THE CANVAS
        canvas.add(
          new fabric.Line(
            [0, obj.top + objHeight / 2, canvas.width, obj.top + objHeight / 2],
            {
              stroke: "red",
              strokeWidth: 1,
              selectable: false,
              guideLine: true,
              excludeFromExport: true,
            }
          )
        );
      }
    }
  });

  //REMOVE GUIDELINES WHEN OBJECT IS MOVED
  canvas.on("object:modified", function (e) {
    // console.log('Object moved!')
    canvas.getObjects().forEach((object) => {
      if (object.guideLine) {
        canvas.remove(object);
      }
    });
  });

  //ROTATE OBJECT
  fabric.Object.prototype.snapAngle = 45;
  fabric.Object.prototype.snapThreshold = 10;
})();

// import './ControlsPlugin.js'
