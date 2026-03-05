// import { fabric } from "fabric";
import { SideBar } from "./sideBar";
import { iMenu } from "./iMenu";
import "../jscolor.min.js";
import Pickr from "../pickr.min.js";
import { alert, confirm, prompt, beep } from "./dialogs";
import Colors from "./colors.js";
import Border from "./border";
import Shadow from "./shadow";
import Gradient from "./gradient";
import Mask from "./mask";

let sidebar_container = document.querySelector(".sideBar_container");

//config text properties
// fabric.Text.prototype.stroke = fabric.Textbox.prototype.stroke = fabric.IText.prototype.stroke = "rgba(0,0,0,1)";
// fabric.Text.prototype.strokeWidth = fabric.Textbox.prototype.strokeWidth = fabric.IText.prototype.strokeWidth = 4;
fabric.Path.prototype.paintFirst = "stroke";
fabric.Path.prototype.strokeLineCap = "round";
fabric.Path.prototype.strokeLineLineJoin = "round";

const shape_config_sidebar = new SideBar(".sideBar_container", {
  containDefaults: true,
});
let selector_div = shape_config_sidebar.selector_div;

let color_item_template = `
    <style>
        @import url("../css/custom_css/nano.min.css");
        .colors_div{
            display:flex;
            justify-content: flex-start;
            align-items: center;
            flex-direction: row;
            margin: 3px
        }
        .fill_colors{
            margin-bottom: 10px;
        }
        label{
            margin-right: 5px;
        }
        .multi_colors_container{
            display: flex;
            justify-content: flex-start;
            align-items: center;
            width: 80%;
            margin-left: 10px;
        }
        .multi_colors_inputs{
            display: flex;
            justify-content: flex-start;
            align-items: center;
            flex-direction: row;
            max-width: 100%;
            overflow-x: scroll;
        }
        

        .multi_colors_inputs div{
            margin: 3px;
        }
    </style>
    <div class="color_text">
        <div class="colors_tab">
            <span class="fill_colors colors_div">
                <input class="fill_color_input" type="color" onclick="this.blur()">
                <div class="multi_colors_container">
                    <label>Multi Colors</label>
                    <div class="multi_colors_inputs">
                    
                    </div>
                </div>
               
            </span>
        </div>
    </div>
    
`;

//create color item
let color_item = shape_config_sidebar.item({
  tab_name: "Color",
  tab_icon:
    '<?xml version="1.0" ?><svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path d="M0 0h48v48h-48z" fill="none"/><path d="M0 40h48v8h-48z" fill-opacity=".36"/><path d="M22 6l-11 28h4.5l2.25-6h12.5l2.25 6h4.5l-11-28h-4zm-2.75 18l4.75-12.67 4.75 12.67h-9.5z"/></svg>',
  template: color_item_template,
});

//fill color onchange
const fill_color_input = Pickr.create({
  el: `.${selector_div} >> .fill_color_input`,
  theme: "nano", // or 'monolith', or 'nano',
  comparison: false,

  swatches: [
    "rgba(244, 67, 54, 1)",
    "rgba(233, 30, 99, 0.95)",
    "rgba(156, 39, 176, 0.9)",
    "rgba(103, 58, 183, 0.85)",
    "rgba(63, 81, 181, 0.8)",
    "rgba(33, 150, 243, 0.75)",
    "rgba(3, 169, 244, 0.7)",
    "rgba(0, 188, 212, 0.7)",
    "rgba(0, 150, 136, 0.75)",
    "rgba(76, 175, 80, 0.8)",
    "rgba(139, 195, 74, 0.85)",
    "rgba(205, 220, 57, 0.9)",
    "rgba(255, 235, 59, 0.95)",
    "rgba(255, 193, 7, 1)",
  ],

  components: {
    // Main components
    preview: true,
    opacity: true,
    hue: true,

    // Input / output Options
    interaction: {
      hex: true,
      rgba: true,
      input: true,
      // clear: true,
      // save: true
    },
  },
});
fill_color_input.on("change", (color, source, instance) => {
  let active_item = canvas.getActiveObject();

  //check if canvas item is selected
  if (!active_item || active_item == undefined || active_item == null) return;

  //check if selected item is text
  if (
    active_item.isType("group") &&
    active_item.fromSVG == true &&
    active_item.selectable != false
  ) {
    //set input color to selected text element
    active_item.getObjects
      ? active_item.forEachObject((svg) => {
          svg.set("fill", `${color.toHEXA()}`);
        })
      : active_item.set("fill", `${color.toHEXA()}`).setCoords();

    canvas.renderAll();
  } else if (
    active_item.isType("circle") ||
    active_item.isType("rect") ||
    active_item.isType("ellipse") ||
    active_item.isType("line") ||
    active_item.isType("polygon") ||
    active_item.isType("triangle") ||
    (active_item.isType("path") && active_item.selectable != false)
  ) {
    active_item.set("fill", `${color.toHEXA()}`);
    canvas.renderAll();
  }
});

//Text Outline width
let outline_item = await shape_config_sidebar.item({
  tab_name: "Outline",
  tab_icon:
    '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M12 12H12.01M12 16H12.01M12 8H12.01M16 12H16.01M8 12H8.01M7.2 20H16.8C17.9201 20 18.4802 20 18.908 19.782C19.2843 19.5903 19.5903 19.2843 19.782 18.908C20 18.4802 20 17.9201 20 16.8V7.2C20 6.0799 20 5.51984 19.782 5.09202C19.5903 4.71569 19.2843 4.40973 18.908 4.21799C18.4802 4 17.9201 4 16.8 4H7.2C6.0799 4 5.51984 4 5.09202 4.21799C4.71569 4.40973 4.40973 4.71569 4.21799 5.09202C4 5.51984 4 6.07989 4 7.2V16.8C4 17.9201 4 18.4802 4.21799 18.908C4.40973 19.2843 4.71569 19.5903 5.09202 19.782C5.51984 20 6.07989 20 7.2 20Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
  id: "outline_tab",
});

const borderController = new Border(outline_item);
borderController.render();

function setCurrentColorValues(element) {
  borderController.syncUI();
}

//create shadow item

let shadow_item = shape_config_sidebar.item({
  tab_name: "Shadow",
  tab_icon:
    '<?xml version="1.0" ?><svg id="Icons" style="enable-background:new 0 0 32 32;" version="1.1" viewBox="0 0 32 32" xml:space="preserve" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><style type="text/css">.st0{fill:none;stroke:#000000;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;}</style><g><path d="M20.8,20.8c4.3-4.3,4.3-11.3,0-15.6c-4.3-4.3-11.3-4.3-15.6,0c-4.3,4.3-4.3,11.3,0,15.6c2.1,2.1,5,3.2,7.8,3.2   S18.6,22.9,20.8,20.8z"/><path d="M18.9,24.6l4.5,4.5c0.9-0.4,1.8-0.9,2.6-1.6l-4.6-4.6C20.7,23.5,19.8,24.1,18.9,24.6z"/><path d="M13,26c-0.9,0-1.8-0.1-2.7-0.3c0.3,0.4,0.6,0.7,0.9,1.1c2.1,2.1,5,3.2,7.8,3.2c0.8,0,1.5-0.1,2.3-0.2l-4.3-4.4   C15.7,25.8,14.4,26,13,26z"/><path d="M26.8,11.2c-0.3-0.3-0.7-0.6-1.1-0.9c0.5,2.2,0.4,4.5-0.3,6.6l4.4,4.3C30.5,17.8,29.5,13.9,26.8,11.2z"/><path d="M22.9,21.4l4.6,4.6c0.7-0.8,1.2-1.7,1.6-2.6l-4.5-4.5C24.1,19.8,23.5,20.7,22.9,21.4z"/></g></svg>',
});

const shadowConroller = new Shadow(shadow_item);
shadowConroller.render();

function setCurrentShadowValues(element) {
  shadowConroller.syncUI();
}

//create gradient item
let gradient_item = shape_config_sidebar.item({
  tab_name: "Gradient",
  tab_icon:
    '<?xml version="1.0" ?><svg height="48" viewBox="0 0 48 48" width="48" xmlns="http://www.w3.org/2000/svg"><path d="M22 18h4v4h-4zm-4 4h4v4h-4zm8 0h4v4h-4zm4-4h4v4h-4zm-16 0h4v4h-4zm24-12h-28c-2.2 0-4 1.8-4 4v28c0 2.2 1.8 4 4 4h28c2.2 0 4-1.8 4-4v-28c0-2.2-1.8-4-4-4zm-20 30h-4v-4h4v4zm8 0h-4v-4h4v4zm8 0h-4v-4h4v4zm4-14h-4v4h4v4h-4v-4h-4v4h-4v-4h-4v4h-4v-4h-4v4h-4v-4h4v-4h-4v-12h28v12z"/><path d="M0 0h48v48h-48z" fill="none"/></svg>',
  id: "gradient_tab",
});

const gradientController = new Gradient(gradient_item);
gradientController.render();

function setCurrentGradientValues(element) {
  gradientController.syncUI();
}

//CLIPPING MASK ITEM
const clipping_item = shape_config_sidebar.item({
  tab_name: "Mask",
  tab_icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20.088" height="20.087"><path d="M10.044 0a10.044 10.044 0 1 0 10.044 10.043A10.043 10.043 0 0 0 10.044 0zm.047 15.033a4.99 4.99 0 1 1 4.99-4.99 4.989 4.989 0 0 1-4.99 4.99z"/></svg>`,
});
const maskController = new Mask(clipping_item);
maskController.render();

async function getGroupItemsColorValues(group) {
  let items = [];
  if (group.isType("group") && group.fromSVG == true) {
    let objects = group.getObjects();
    objects.forEach((object, index) => {
      items.push({
        fill: object.fill,
        stroke: object.stroke,
        strokeWidth: object.strokeWidth,
        indexes: [index],
      });
    });
  }

  //MERGE ITEMS WITH SAME COLOR VALUES AND SET INDEXES TO ITEMS
  let merged_items = [];
  let countedIndex = [];
  let countedFill = [];
  items.forEach((item, index) => {
    if (countedFill.includes(item.fill)) {
      let itemIndex = countedFill.indexOf(item.fill);
      merged_items[itemIndex].indexes.push(index);
    } else {
      countedFill.push(item.fill);
      merged_items.push(item);
    }
  });
  //RETURN ITEMS
  return merged_items;
}

//SET ALL GROUP ITEMS COLOR VALUES TO DOM
let fill_colors = document
  .querySelector(`.${selector_div}`)
  .shadowRoot.querySelector(".fill_colors");
let multi_colors_inputs = fill_colors.querySelector(".multi_colors_inputs");
let multi_colors_container = fill_colors.querySelector(
  ".multi_colors_container"
);
async function setGroupItemsColorValues(group) {
  multi_colors_inputs.innerHTML = "";
  multi_colors_container.style.display = "flex";
  let items = await getGroupItemsColorValues(group);
  items.forEach(async (item) => {
    let fill_color_input = document.createElement("input");
    fill_color_input.setAttribute("type", "color");
    fill_color_input.setAttribute("data-indexes", item.indexes);
    fill_color_input.setAttribute("class", "fill_group_color_input");
    fill_color_input.addEventListener("input", (e) => {
      changeGroupItemColor(e.target);
    });
    multi_colors_inputs.appendChild(fill_color_input);
    //CREATE PICKR INSTANCE
    const fill_color_pickr = await Pickr.create({
      el: fill_color_input,
      theme: "nano", // or 'monolith', or 'nano'
      comparison: false,
      default: item.fill,

      swatches: [
        "rgba(244, 67, 54, 1)",
        "rgba(233, 30, 99, 0.95)",
        "rgba(156, 39, 176, 0.9)",
        "rgba(103, 58, 183, 0.85)",
        "rgba(63, 81, 181, 0.8)",
        "rgba(33, 150, 243, 0.75)",
        "rgba(3, 169, 244, 0.7)",
        "rgba(0, 188, 212, 0.7)",
        "rgba(0, 150, 136, 0.75)",
        "rgba(76, 175, 80, 0.8)",
        "rgba(139, 195, 74, 0.85)",
        "rgba(205, 220, 57, 0.9)",
        "rgba(255, 235, 59, 0.95)",
        "rgba(255, 193, 7, 1)",
      ],

      components: {
        // Main components
        preview: true,
        opacity: true,
        hue: true,

        // Input / output Options
        interaction: {
          hex: true,
          rgba: true,
          input: true,
          // clear: true,
          // save: true
        },
      },
    });

    fill_color_pickr.on("change", (color, source, instance) => {
      let active_item = canvas.getActiveObject();
      // let indexes = fill_color_input.getAttribute('data-index')
      let indexes = eval(`[${fill_color_input.getAttribute("data-indexes")}]`);
      let objects = active_item.getObjects();
      // objects[index].set('fill', `${color.toHEXA()}`)
      indexes.forEach((index) => {
        objects[index].set("fill", `${color.toHEXA()}`);
      });

      canvas.renderAll();
    });
  });
}
//CHANGE GROUP ITEM COLOR
function changeGroupItemColor(e) {
  let active_item = canvas.getActiveObject();
  let index = e.getAttribute("data-index");
  let color = e.value;
  let objects = active_item.getObjects();
  objects[index].set("fill", color);
  canvas.renderAll();
}

canvas.on("mouse:down", (e) => {
  shape_config_sidebar.hide();
  multi_colors_inputs.innerHTML = "";
  multi_colors_container.style.display = "none";

  if (!e.target) {
    return false;
  }

  if (
    (e.target.isType("group") && e.target.fromSVG == true) ||
    e.target.isType("rect") ||
    e.target.isType("circle") ||
    e.target.isType("line") ||
    e.target.isType("ellipse") ||
    e.target.isType("polygon") ||
    e.target.isType("triangle") ||
    (e.target.isType("path") && e.target.selectable != false)
  ) {
    let element = e.target;

    // setCurrentColorValues(element)

    setCurrentShadowValues(element);

    //SET MULTIPLE COLORS
    if (element.isType("group") && element.fromSVG == true) {
      setGroupItemsColorValues(element);
    }

    shape_config_sidebar.show();
  } else if (
    e.target.isType("circle") ||
    e.target.isType("rect") ||
    e.target.isType("ellipse") ||
    e.target.isType("line") ||
    e.target.isType("polygon") ||
    e.target.isType("triangle") ||
    (e.target.isType("path") && e.target.selectable != false)
  ) {
    shape_config_sidebar.show();
  } else {
    shape_config_sidebar.hide();
  }
});

//SELECTED EVENT
async function selectedObjectEvent(e) {
  let element = e.target;

  multi_colors_inputs.innerHTML = "";
  multi_colors_container.style.display = "none";

  if (
    (element.isType("group") && element.fromSVG == true) ||
    element.isType("rect") ||
    element.isType("circle") ||
    element.isType("line") ||
    element.isType("ellipse") ||
    element.isType("polygon") ||
    element.isType("triangle") ||
    (element.isType("path") && element.selectable != false)
  ) {
    setCurrentColorValues(element);
    setCurrentShadowValues(element);
    setCurrentGradientValues(element);
    //SET MULTIPLE COLORS
    if (element.isType("group") && element.fromSVG == true) {
      setGroupItemsColorValues(element);
    }
    shape_config_sidebar.show();
  } else if (
    element.isType("circle") ||
    element.isType("rect") ||
    element.isType("ellipse") ||
    element.isType("line") ||
    element.isType("polygon") ||
    element.isType("triangle") ||
    (element.isType("path") && element.selectable != false)
  ) {
    shape_config_sidebar.show();
  }

  //SET MASK
  maskController.syncUI();

  if (element.isType("group") && element.fromSVG == true) {
    shape_config_sidebar.disableItem("outline_tab");
    shape_config_sidebar.disableItem("gradient_tab");
  } else {
    shape_config_sidebar.enableItem("outline_tab");
    shape_config_sidebar.enableItem("gradient_tab");
  }
}
//DESELECTED EVENT
async function deselectedObjectEvent(e) {
  shape_config_sidebar.hide();
  multi_colors_inputs.innerHTML = "";
  multi_colors_container.style.display = "none";
}
const accept = [
  "Circle",
  "Rect",
  "Ellipse",
  "Line",
  "Polygon",
  "Triangle",
  "Path",
  "Group",
];
fabric.Circle.prototype.on("selected", selectedObjectEvent);
fabric.Rect.prototype.on("selected", selectedObjectEvent);
fabric.Ellipse.prototype.on("selected", selectedObjectEvent);
fabric.Line.prototype.on("selected", selectedObjectEvent);
fabric.Polygon.prototype.on("selected", selectedObjectEvent);
fabric.Triangle.prototype.on("selected", selectedObjectEvent);
fabric.Path.prototype.on("selected", selectedObjectEvent);
fabric.Group.prototype.on("selected", selectedObjectEvent);

fabric.Circle.prototype.on("deselected", deselectedObjectEvent);
fabric.Rect.prototype.on("deselected", deselectedObjectEvent);
fabric.Ellipse.prototype.on("deselected", deselectedObjectEvent);
fabric.Line.prototype.on("deselected", deselectedObjectEvent);
fabric.Polygon.prototype.on("deselected", deselectedObjectEvent);
fabric.Triangle.prototype.on("deselected", deselectedObjectEvent);
fabric.Path.prototype.on("deselected", deselectedObjectEvent);
fabric.Group.prototype.on("deselected", deselectedObjectEvent);
