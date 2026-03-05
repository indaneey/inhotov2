// import { fabric } from "fabric";
import { SideBar } from "./sideBar";
import "../jscolor.min.js";
import { alert, confirm, prompt, beep } from "./dialogs";

let sidebar_container = document.querySelector(".sideBar_container");

//config text properties
// fabric.Text.prototype.stroke = fabric.Textbox.prototype.stroke = fabric.IText.prototype.stroke = "rgba(0,0,0,1)";
// fabric.Text.prototype.strokeWidth = fabric.Textbox.prototype.strokeWidth = fabric.IText.prototype.strokeWidth = 4;
fabric.Text.prototype.paintFirst =
  fabric.Textbox.prototype.paintFirst =
  fabric.IText.prototype.paintFirst =
    "stroke";
fabric.Text.prototype.strokeLineCap =
  fabric.Textbox.prototype.strokeLineCap =
  fabric.IText.prototype.strokeLineCap =
    "round";
fabric.Text.prototype.strokeLineLineJoin =
  fabric.Textbox.prototype.strokeLineLineJoin =
  fabric.IText.prototype.strokeLineLineJoin =
    "round";

const image_config_sidebar = new SideBar(".sideBar_container", {
  containDefaults: true,
});

//REPALCE IMAGE ITEM
let replace_image_item = image_config_sidebar.item({
  tab_name: "Replace",
  tab_icon:
    '<svg fill="#000000" height="200px" width="200px" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 495 495" xml:space="preserve" stroke="#000000" stroke-width="14.354999999999999"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M495,103.513V95.5c0-21.78-17.72-39.5-39.5-39.5h-416C17.72,56,0,73.72,0,95.5v303.997c0,0.003,0,0.005,0,0.008 C0.003,421.283,17.722,439,39.5,439h416c21.78,0,39.5-17.72,39.5-39.5V103.521C495,103.518,495,103.516,495,103.513z M39.5,71h416 c13.509,0,24.5,10.99,24.5,24.5v4.883c-35.121,34.963-92.85,92.464-140.721,140.289l-75.162-75.162 c-9.162-9.162-24.071-9.162-33.233,0L15,381.393V95.5C15,81.99,25.991,71,39.5,71z M455.5,424h-416 c-12.519,0-22.868-9.439-24.319-21.574L241.49,176.117c3.314-3.314,8.706-3.314,12.021,0l75.158,75.158 C289.26,290.67,258.813,321.249,257.5,323c-2.485,3.313-1.814,8.015,1.5,10.5c1.349,1.012,2.928,1.5,4.494,1.5 c2.187,0,4.349-0.953,5.822-2.764C275.075,325.77,412.962,188.308,480,121.551V399.5C480,413.01,469.009,424,455.5,424z"></path> <path d="M103.5,199c21.78,0,39.5-17.72,39.5-39.5S125.28,120,103.5,120S64,137.72,64,159.5S81.72,199,103.5,199z M103.5,135 c13.509,0,24.5,10.99,24.5,24.5S117.009,184,103.5,184S79,173.01,79,159.5S89.991,135,103.5,135z"></path> </g> </g></svg>',
  directAction: true,
  // defaultSection: "section_one",
  // showOnlyTabName: true,
});
var reducer = new window.ImageBlobReduce({
  pica: window.ImageBlobReduce.pica({ features: ["js", "wasm", "ww"] }),
});
console.log(replace_image_item, "replace_image_item");
//EVENT LISTENER FOR REPLACE IMAGE ITEM
replace_image_item.addEventListener("click", (e) => {
  console.log("hello");
  let target = canvas.getActiveObject();

  //CHECK IF THE OBJECT IS CLIPPED BY CLIPDATA PROPERTY
  if (target.clipData != null || target.clipData != undefined) {
    //EDIT THE CLIPDATA
    window.editClipPath(); //THIS FUNCTION IS IN THE LAYER.JS FILE
  } else {
    let input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.click();
    input.onchange = (e) => {
      let file = e.target.files[0];
      reducer
        .toBlob(file, {
          unsharpAmount: 50,
          unsharpRadius: 0.6,
          unsharpThreshold: 2,
          max: 1200,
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
  }
});

let adjust_item_template = `
        <style>
            .adjustment_div{
                display:flex;
                flex-direction: column;
                margin: 5px
                justify-content: center;
                align-items: flex-start;
                
                
            }
            .adjustment{
                height: 100%;
                width: 100%;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;

            }
            .adjust_item{
                display: flex;
                flex-direction: row;
                justify-content: flex-start;
                align-items: center;
                margin: 5px;
                width: 100%;
                text-align: left;
            }
            .adjust_item label{
                margin-right: 10px;
                width: 100px;

            }
            .shadow_color{
                flex-direction: row;
                align-items: center;
            }
        </style>
        <div class="adjustment_div">
            <div class="adjustment">
                <span class="adjust_item">
                    <label>Brightness</label>
                    <input class="brightness_input" type="range" min='-100' max='100'>
                </span>
                <span class="adjust_item">
                    <label>Contrast</label>
                    <input class="contrast_input" type="range" min='-100' max='100'>
                </span>
                <span class="adjust_item">
                    <label>Saturation</label>
                    <input class="saturation_input" type="range" min='-100' max='100'>
                </span>
                <span class="adjust_item">
                    <label>Hue Rotation</label>
                    <input class="huerotation_input" type="range" min='-100' max='100'>
                </span>
                <span class="adjust_item">
                    <label>Vibrance</label>
                    <input class="vibrance_input" type="range" min='-100' max='100'>
                </span>
            </div>
        </div>
    
`;
//create color item
let adjust_item = image_config_sidebar.item({
  tab_name: "Adjust",
  tab_icon:
    '<?xml version="1.0" ?><svg style="enable-background:new 0 0 50 50;" version="1.1" viewBox="0 0 50 50" xml:space="preserve" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g id="Layer_1"><path d="M44,19.09V1h-2v18.09c-2.833,0.478-5,2.942-5,5.91s2.167,5.431,5,5.91V49h2V30.91c2.833-0.478,5-2.942,5-5.91   S46.833,19.569,44,19.09z M43,29c-2.206,0-4-1.794-4-4s1.794-4,4-4s4,1.794,4,4S45.206,29,43,29z"/><path d="M6,1v7.09C3.167,8.569,1,11.033,1,14s2.167,5.431,5,5.91V49h2V19.91c2.833-0.478,5-2.942,5-5.91s-2.167-5.431-5-5.91V1H6z    M11,14c0,2.206-1.794,4-4,4s-4-1.794-4-4s1.794-4,4-4S11,11.794,11,14z"/><path d="M24,1v30.09c-2.833,0.478-5,2.942-5,5.91s2.167,5.431,5,5.91V49h2v-6.09c2.833-0.478,5-2.942,5-5.91s-2.167-5.431-5-5.91V1   H24z M29,37c0,2.206-1.794,4-4,4s-4-1.794-4-4s1.794-4,4-4S29,34.794,29,37z"/></g><g/></svg>',
  template: adjust_item_template,
});

//brighness onchange
let brightness_input = adjust_item.querySelector(".brightness_input");

function createBrightness(element) {
  var brightness = new fabric.Image.filters.Brightness({
    brightness: 0.05,
  });
  element.filters.push(brightness);
  element.applyFilters();
  canvas.renderAll();
}

brightness_input.addEventListener("input", (e) => {
  // console.log(e.target.value)
  let active_item = canvas.getActiveObject();

  // console.log(active_item.filters)

  // if(active_item.shadow == null) return false

  //check if canvas item is selected
  if (!active_item || active_item == undefined || active_item == null) return;

  //check if selected item is text
  if (active_item.isType("image")) {
    let get_filters = active_item.filters;
    let available_brightness;
    get_filters.forEach((filter) => {
      let get_filters_keys = Object.keys(filter);
      if (get_filters_keys[0] == "brightness") {
        available_brightness = filter;
        filter.brightness = +e.target.value / 100;
        active_item.applyFilters();

        //create prototype for amount
        active_item.brightnessAmount = +e.target.value / 100;
      }
    });

    if (!available_brightness) {
      createBrightness(active_item);
    }

    canvas.renderAll();
  }
});

//contrast onchange
let contrast_input = adjust_item.querySelector(".contrast_input");

function createContrast(element) {
  var contrast = new fabric.Image.filters.Contrast({
    contrast: 0.05,
  });
  element.filters.push(contrast);
  element.applyFilters();
  canvas.renderAll();
}

contrast_input.addEventListener("input", (e) => {
  // console.log(e.target.value)
  let active_item = canvas.getActiveObject();

  // console.log(active_item.filters)

  // if(active_item.shadow == null) return false

  //check if canvas item is selected
  if (!active_item || active_item == undefined || active_item == null) return;

  //check if selected item is text
  if (active_item.isType("image")) {
    let get_filters = active_item.filters;
    let available_contrast;
    get_filters.forEach((filter) => {
      let get_filters_keys = Object.keys(filter);
      if (get_filters_keys[0] == "contrast") {
        available_contrast = filter;
        filter.contrast = +e.target.value / 100;
        active_item.applyFilters();

        //create prototype for amount
        active_item.contrastAmount = +e.target.value / 100;
      }
    });

    if (!available_contrast) {
      createContrast(active_item);
    }

    canvas.renderAll();
  }
});

//saturation onchange
let saturation_input = adjust_item.querySelector(".saturation_input");

function createSaturation(element) {
  var saturation = new fabric.Image.filters.Saturation({
    saturation: 0.5,
  });
  element.filters.push(saturation);
  element.applyFilters();
  canvas.renderAll();
}

saturation_input.addEventListener("input", (e) => {
  // console.log(e.target.value)
  let active_item = canvas.getActiveObject();

  // console.log(active_item.filters)

  // if(active_item.shadow == null) return false

  //check if canvas item is selected
  if (!active_item || active_item == undefined || active_item == null) return;

  //check if selected item is text
  if (active_item.isType("image")) {
    let get_filters = active_item.filters;
    let available_saturation;
    get_filters.forEach((filter) => {
      let get_filters_keys = Object.keys(filter);
      if (get_filters_keys[0] == "saturation") {
        available_saturation = filter;
        filter.saturation = +e.target.value / 100;
        active_item.applyFilters();

        //create prototype for amount
        active_item.saturationAmount = +e.target.value / 100;
      }
    });

    if (!available_saturation) {
      createSaturation(active_item);
    }

    canvas.renderAll();
  }
});

//huerotation onchange
let huerotation_input = adjust_item.querySelector(".huerotation_input");

function createHueRotation(element) {
  var huerotation = new fabric.Image.filters.HueRotation({
    rotation: 0.5,
  });
  element.filters.push(huerotation);
  element.applyFilters();
  canvas.renderAll();
}

huerotation_input.addEventListener("input", (e) => {
  // console.log(e.target.value)
  let active_item = canvas.getActiveObject();

  // console.log(active_item.filters)

  // if(active_item.shadow == null) return false

  //check if canvas item is selected
  if (!active_item || active_item == undefined || active_item == null) return;

  //check if selected item is text
  if (active_item.isType("image")) {
    let get_filters = active_item.filters;
    let available_huerotation;
    get_filters.forEach((filter) => {
      let get_filters_keys = Object.keys(filter);
      if (get_filters_keys[0] == "rotation") {
        available_huerotation = filter;
        filter.rotation = +e.target.value / 100;
        active_item.applyFilters();

        //create prototype for amount
        active_item.hueRotationAmount = +e.target.value / 100;
      }
    });

    if (!available_huerotation) {
      createHueRotation(active_item);
    }

    canvas.renderAll();
  }
});

//vibrance onchange
let vibrance_input = adjust_item.querySelector(".vibrance_input");

function createVibrance(element) {
  var vibrance = new fabric.Image.filters.Vibrance({
    vibrance: 0.5,
  });
  element.filters.push(vibrance);
  element.applyFilters();
  canvas.renderAll();
}

vibrance_input.addEventListener("input", (e) => {
  // console.log(e.target.value)
  let active_item = canvas.getActiveObject();

  // console.log(active_item.filters)

  // if(active_item.shadow == null) return false

  //check if canvas item is selected
  if (!active_item || active_item == undefined || active_item == null) return;

  //check if selected item is text
  if (active_item.isType("image")) {
    let get_filters = active_item.filters;
    let available_vibrance;
    get_filters.forEach((filter) => {
      let get_filters_keys = Object.keys(filter);
      if (get_filters_keys[0] == "vibrance") {
        available_vibrance = filter;
        filter.vibrance = +e.target.value / 100;
        active_item.applyFilters();

        //create prototype for amount
        active_item.vibranceAmount = +e.target.value / 100;
      }
    });

    if (!available_vibrance) {
      createVibrance(active_item);
    }

    canvas.renderAll();
  }
});

function setCurrentAdjustValues(element) {
  //set current brightness to input
  brightness_input.value = `${element.brightnessAmount * 100 || 0}`;

  //set current contrast to input
  contrast_input.value = `${element.contrastAmount * 100 || 0}`;

  //set current saturation to input
  saturation_input.value = `${element.saturationAmount * 100 || 0}`;

  //set current huerotation to input
  huerotation_input.value = `${element.hueRotationAmount * 100 || 0}`;

  //set current vibrance to input
  vibrance_input.value = `${element.vibranceAmount * 100 || 0}`;
}

//FIT TO CANVAS ITEM
// let fit_image_item = image_config_sidebar.item({
//     tab_name: "Fit Image",
//     tab_icon: '<?xml version="1.0" ?><svg id="Layer_3" style="enable-background:new 0 0 32 32;" version="1.1" viewBox="0 0 32 32" xml:space="preserve" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M30,20c-0.55273,0-1,0.44727-1,1v8h-6.93848c-0.55273,0-1,0.44727-1,1s0.44727,1,1,1H30c0.55273,0,1-0.44727,1-1v-9   C31,20.44727,30.55273,20,30,20z"/><path d="M2,31h7.93799c0.55225,0,1-0.44727,1-1s-0.44775-1-1-1H3v-8c0-0.55273-0.44775-1-1-1s-1,0.44727-1,1v9   C1,30.55273,1.44775,31,2,31z"/><path d="M30,1h-9c-0.55273,0-1,0.44727-1,1s0.44727,1,1,1h8v8c0,0.55273,0.44727,1,1,1s1-0.44727,1-1V2C31,1.44727,30.55273,1,30,1   z"/><path d="M2,12c0.55225,0,1-0.44727,1-1V3h8c0.55225,0,1-0.44727,1-1s-0.44775-1-1-1H2C1.44775,1,1,1.44727,1,2v9   C1,11.55273,1.44775,12,2,12z"/></g></svg>',
//     directAction: true,
//     defaultSection: 'section_one'
// });
// //EVENT LISTENER FOR FIT IMAGE ITEM
// fit_image_item.addEventListener('click', (e)=>{
//     let target = canvas.getActiveObject()
//     target.scaleToWidth(canvas.width)
//     target.scaleToHeight(canvas.height)
//      canvas.centerObject(target)
//     canvas.renderAll()
// })

//SET IMAGE TO CANVAS BACKGROUND
//CREATE BACKGROUND TEMPLATE TO ASK USER IF THEY WANT TO UPDATE THE CANVAS DIMENSIONS
let background_template = `
    <style>
        .background_div .btn{
            padding: 10px 30px;
            background-color: rgba(255, 255, 255, 0.051);
            color: var(--primary-text-color);
            outline: none;
            border: 1px solid var(--primary-color);
            border-radius: 5px;
            margin: 0;
            cursor: pointer;
        }
        .background_div .cancel{
            background-color: var(--primary-color);
            color: var(--primary-text-color);
        }
        .background_div small{
            display: block;
            font-size: 10px;
            margin: 20px 0
        }
    </style>
        

    <div class="background_div">
        <p>Do you want to update the project dimensions to match the image?</p>
        <button class="yes btn">Yes</button>
        <button class="no btn">No</button>
        <button class="cancel btn" style="margin-left: 10px">Cancel</button>

        <small >Note: If "Yes" is selected, some of the elements in the project may be affected.</small>

    </div>
`;
let set_background_item = image_config_sidebar.item({
  tab_name: "Set BG",
  tab_icon:
    '<svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0" y="0" viewBox="0 0 32 32" style="enable-background:new 0 0 32 32" xml:space="preserve"><style></style><path d="M16 28a1 1 0 0 1-1-1V5a1 1 0 1 1 2 0v22a1 1 0 0 1-1 1zM11.667 26a1 1 0 0 1-1-1V7a1 1 0 1 1 2 0v18a1 1 0 0 1-1 1z"/><defs><path id="SVGID_1_" d="M7.333 9v14"/></defs><use xlink:href="#SVGID_1_" style="overflow:visible"/><clipPath id="SVGID_2_"><use xlink:href="#SVGID_1_" style="overflow:visible"/></clipPath><path d="M7.333 24a1 1 0 0 1-1-1V9a1 1 0 1 1 2 0v14a1 1 0 0 1-1 1zM3 21a1 1 0 0 1-1-1v-8a1 1 0 1 1 2 0v8a1 1 0 0 1-1 1z"/><g><path d="M29 21a1 1 0 0 1-1-1v-8a1 1 0 1 1 2 0v8a1 1 0 0 1-1 1z"/></g><g><defs><path id="SVGID_3_" d="M24.667 9v14"/></defs><use xlink:href="#SVGID_3_" style="overflow:visible"/><clipPath id="SVGID_4_"><use xlink:href="#SVGID_3_" style="overflow:visible"/></clipPath><path d="M24.667 24a1 1 0 0 1-1-1V9a1 1 0 1 1 2 0v14a1 1 0 0 1-1 1z"/></g><g><path d="M20.333 26a1 1 0 0 1-1-1V7a1 1 0 1 1 2 0v18a1 1 0 0 1-1 1z"/></g></svg>',
  defaultSection: "section_two",
  template: background_template,
});
//EVENT LISTENER FOR SET BACKGROUND ITEM
let background_div = set_background_item.querySelector(".background_div");
let yes_btn = background_div.querySelector(".yes");
let no_btn = background_div.querySelector(".no");
let cancel_btn = background_div.querySelector(".cancel");
yes_btn.addEventListener("click", async (e) => {
  let target = canvas.getActiveObject();
  if (!target) return;

  //UPDATE CANVAS DIMENSIONS
  // if (target?.width > 600 && target?.height > 600) {
  //     canvas.setDimensions({
  //         width: target.width / 2,
  //         height: target.height / 2
  //     })
  // }
  // else{
  //     canvas.setDimensions({
  //         width: target.width,
  //         height: target.height
  //     })
  // }
  canvas.setDimensions({
    width: target.width,
    height: target.height,
  });
  canvas.renderAll();
  //SMALL CANVAS DIMENSIONS
  await window.smallerDimension(target.width, target.height, false); //THIS FUNCTION IS IN THE CREATE_PROJECT.JS FILE
  canvas.setBackgroundImage(target.getSrc(), canvas.renderAll.bind(canvas), {
    scaleX: canvas.width / target.width,
    scaleY: canvas.height / target.height,
  });
  canvas.requestRenderAll();

  //ANY ELEMENTS IN THE CANVAS THAT ARE OUTSIDE THE CANVAS DIMENSIONS WILL BE MOVED TO THE CENTER
  canvas.getObjects().forEach((obj) => {
    if (obj.left > canvas.width || obj.top > canvas.height) {
      obj.center();
    }
  });

  //this function is from editor_app.ejs which is page of the application
  resizeCanvas();
  canvas.fire("canvas:cleared");

  image_config_sidebar.hide();
});
no_btn.addEventListener("click", (e) => {
  let target = canvas.getActiveObject();
  if (!target) return;
  canvas.setBackgroundImage(target.getSrc(), canvas.renderAll.bind(canvas), {
    // scaleX: canvas.width / target.width,
    // scaleY: canvas.height / target.height
    originX: "center",
    originY: "center",
    left: canvas.width / 2,
    top: canvas.height / 2,
  });
  canvas.requestRenderAll();
  image_config_sidebar.hide();
});
cancel_btn.addEventListener("click", (e) => {
  image_config_sidebar.hide();
});

//SELECTED OBJECT EVENT LISTENER
async function selecttedObjectEvent(e) {
  let element = e.target;

  if (element.selectable != false) {
    setCurrentAdjustValues(element);

    image_config_sidebar.show();
  } else {
    image_config_sidebar.hide();
  }
}
//DESELECTED OBJECT EVENT LISTENER
async function deselectedObjectEvent(e) {
  image_config_sidebar.hide();
}
canvas.on("mouse:down", (e) => {
  if (!e.target?.isType("image")) return;
  selecttedObjectEvent(e);
});
// fabric.Image.prototype.on('selected', selecttedObjectEvent)
fabric.Image.prototype.on("deselected", deselectedObjectEvent);

//SCALE IMAGE ON TOUCH SCREEN GESTURE
let enCaches = [];
let prevDiff = -1;

// canvas.on({
// 'touch:longpress': function(e) {
//     console.log(e);
//     alert("longpress")
//   },
//   'touch:gesture': function(e) {
//     console.log(e);
//     // alert("longpress")
//     //CREATE ZOOM GESTURE
//     const self = e.self

//     //CHECK START STATE
//     let startGesture
//     // let endGesture
//     // let startScale
//     // let startPos
//     // let startRotation
//     if(self.state == 'start'){
//         startGesture = JSON.stringify(self)
//         console.log('START', JSON.parse(startGesture))

//         startGesture = JSON.parse(startGesture)

//         // startScale = startGesture.startScale
//         // startPos = {
//         //     x: startGesture.x,
//         //     y: startGesture.y
//         // }
//     }

//     if(e.target){
//         let target = e.target

//         target.set({
//             scale: self.scale
//         }).setCoords()

//     }

//   },
// })
