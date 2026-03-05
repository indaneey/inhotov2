import Pickr from "../pickr.min.js";
import { SideBar } from "./sideBar";
import { alert, confirm, prompt, beep } from "./dialogs";
/**
 * Stops the object from being dragged.
 * @param {boolean} [value=true] - The value indicating whether dragging should be stopped.
 */
fabric.Object.prototype.stopDragging = function (value = true) {
  //IF TRUE THEN STORE THE CURRENT STATE OF THE OBJECT
  if (!value) {
    this.lockMovementX = this.stopDraggingState.lockMovementX || value;
    this.lockMovementY = this.stopDraggingState.lockMovementY || value;
    this.lockScalingX = this.stopDraggingState.lockScalingX || value;
    this.lockScalingY = this.stopDraggingState.lockScalingY || value;
    this.lockUniScaling = this.stopDraggingState.lockUniScaling || value;
    this.lockRotation = this.stopDraggingState.lockRotation || value;
    this.lockObject = this.stopDraggingState.lockObject || value;

    canvas.inGroupMode = value;
    return;
  }

  this.stopDraggingState = {
    lockMovementX: this.lockMovementX,
    lockMovementY: this.lockMovementY,
    lockScalingX: this.lockScalingX,
    lockScalingY: this.lockScalingY,
    lockUniScaling: this.lockUniScaling,
    lockRotation: this.lockRotation,
    lockObject: this.lockObject,
  };

  this.lockMovementX = value;
  this.lockMovementY = value;
  this.lockScalingX = value;
  this.lockScalingY = value;
  this.lockUniScaling = value;
  this.lockRotation = value;
  this.lockObject = value;

  //SET INGROUPMODE PROPERTY TO CANVAS
  canvas.inGroupMode = value;
};

/**
 * Event handler for ungrouping a group.
 * @param {Event} event - The event object.
 */
async function ungroupObject(event) {
  const target = event.target;

  // CHECK IF GROUP IS NOT EDITABLE
  if (!target?.isEditable || target.selectable == false) return;

  // CHECK IF GROUP IS ALREADY EDITING ANOTHER GROUP AND THEN GROUP IT AGAIN BEFORE UNGROUPING
  if (canvas.isGroupEditing) {
    //GET GROUP ITEMS IF EXIST
    let groupData = canvas.getObjects().filter((item) => {
      return item.groupID === groupID;
    });
    //DELETE GROUP ID
    groupData.forEach((item) => {
      delete item.groupID;
    });

    const group = new fabric.Group(groupData, {
      isEditable: true,
    });
    if (canvas.currentEditingGroup?.targetIndex) {
      canvas.insertAt(group, canvas.currentEditingGroup?.targetIndex, false);
    } else {
      canvas.insertAt(group, 0, false);
    }
    canvas.isGroupEditing = false;

    canvas.off("mouse:down");
    canvas.currentEditingGroup?.items?.forEach((item) => {
      canvas.remove(item);
    });

    canvas.currentEditingGroup = null;

    canvas.renderAll();
  }

  // UNGROUP
  const group_items = target._objects;
  //ADD ID TO GROUP ITEMS
  const groupID = Math.floor(Math.random() * 1000);
  group_items.forEach((item) => {
    item.groupID = groupID;
    //SET FROMSVG PROPERTY IF ITEM IS GROUP
    if (item.isType("group")) {
      item.fromSVG = true;
    }
  });
  target.ungroupOnCanvas();

  // ADD ITEMS TO CANVAS AND MAINTAIN POSITION
  group_items.forEach((item) => {
    // SET UNDER_EDITABLE PROPERTY
    item.isUnderEditing = true;
    canvas.add(item);
  });

  // SET EDITING PROPERTY FOR CANVAS
  canvas.isGroupEditing = true;

  // ADD ALL GROUP ITEMS TO CANVAS
  canvas.currentEditingGroup = {
    items: group_items,
    group_properties: {
      ...target._stateProperties,
      angle: 0,
      isEditable: true,
    },
    targetIndex: canvas.getObjects().indexOf(target),
  };

  canvas.selection = true;

  // REMOVE GROUP
  canvas.remove(target);
  canvas.renderAll();

  // EVENT LISTENER FOR MOUSE DOWN
  function onMouseDown(event) {
    // IF CLICKED ON THAT IS NOT GROUP ITEM
    if (!event?.target?.isUnderEditing) {
      // CREATE GROUP
      // const group = new fabric.Group(canvas.currentEditingGroup.items, canvas.currentEditingGroup.group_properties)
      //GET GROUP ITEMS IF EXIST
      let groupData = canvas.getObjects().filter((item) => {
        return item.groupID === groupID;
      });
      //DELETE GROUP ID
      groupData.forEach((item) => {
        delete item.groupID;
      });

      const group = new fabric.Group(groupData, {
        isEditable: true,
      });
      group.setCoords(); // SET COORDINATES FOR GROUP
      let exportData = group.toObject([
        "isEditable",
        "maxTextChars",
        "clipData",
        "fromSVG",
        "groupID",
        "isUnderEditing",
        "isEditable",
      ]);
      fabric.util.enlivenObjects([exportData], async (objs) => {
        // ADD GROUP TO CANVAS
        if (canvas.currentEditingGroup?.targetIndex) {
          canvas.insertAt(objs[0], canvas.currentEditingGroup?.targetIndex, false);
        } else {
          canvas.insertAt(objs[0], 0, false);
        }
        // SET EDITING PROPERTY FOR CANVAS
        canvas.isGroupEditing = false;

        // REMOVE EVENT LISTENER
        canvas.off("mouse:down", onMouseDown);
        // REMOVE ITEMS FROM CANVAS
        canvas.currentEditingGroup?.items?.forEach((item) => {
          canvas.remove(item);
        });

        canvas.selection = false;

        // REMOVE CURRENT EDITING GROUP
        canvas.currentEditingGroup = null;
        canvas.renderAll();
      });
    }
  }

  // ADD EVENT LISTENER
  canvas.on("mouse:down", onMouseDown);
}

//THIS METHOD WILL REARRANGE THE GROUP
fabric.Group.prototype.reArrangeObjects = async function () {
  if (!this._objects || this._objects.length === 0) return;

  const group = new fabric.Group(this._objects, {
    isEditable: true,
  });

  this.width = group.width;
  this.height = group.height;
};

const ungroup_btn = document.getElementById("ungroup-btn");

//
const group_config_sidebar = new SideBar(".sideBar_container", {
  containDefaults: true,
});

//EDIT GROUP TEXTS ITEM
let edit_texts_item = group_config_sidebar.item({
  tab_name: "Edit Texts",
  tab_icon: `<svg style="margin-left: 4px" fill="#000000" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" stroke="#000000" stroke-width="0.00024000000000000003"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M1,22V4A1,1,0,0,1,2,3H12a1,1,0,0,1,0,2H3V21H19V12a1,1,0,0,1,2,0V22a1,1,0,0,1-1,1H2A1,1,0,0,1,1,22ZM11.293,8.626l7.333-7.333a1,1,0,0,1,1.414,0l2.667,2.666a1,1,0,0,1,0,1.415l-7.334,7.333a1,1,0,0,1-.707.293H12a1,1,0,0,1-1-1V9.333A1,1,0,0,1,11.293,8.626ZM13,11h1.252l6.334-6.333L19.333,3.414,13,9.748Z"></path></g></svg>`,
  directAction: true,
  id: "edit_texts",
  // defaultSection: 'section_one',
  // showOnlyTabName: true
});
//EVENT LISTENER FOR EXPORT ITEM
edit_texts_item.addEventListener("click", (e) => {
  let target = canvas.getActiveObject();
  editTextsGroup();
});
const editTextsGroup = () => {
  let target = canvas.getActiveObject();
  if (target) {
    window.quick_panel_func(null, target); //CALL QUICK PANEL FUNCTION FROM quick_text_edit.js
  }
};

//UPDATE GROUP CLIP IMAGE
let update_images_item = group_config_sidebar.item({
  tab_name: "Replace",
  tab_icon: `<svg fill="#000000" height="200px" width="200px" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 495 495" xml:space="preserve" stroke="#000000" stroke-width="14.354999999999999"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M495,103.513V95.5c0-21.78-17.72-39.5-39.5-39.5h-416C17.72,56,0,73.72,0,95.5v303.997c0,0.003,0,0.005,0,0.008 C0.003,421.283,17.722,439,39.5,439h416c21.78,0,39.5-17.72,39.5-39.5V103.521C495,103.518,495,103.516,495,103.513z M39.5,71h416 c13.509,0,24.5,10.99,24.5,24.5v4.883c-35.121,34.963-92.85,92.464-140.721,140.289l-75.162-75.162 c-9.162-9.162-24.071-9.162-33.233,0L15,381.393V95.5C15,81.99,25.991,71,39.5,71z M455.5,424h-416 c-12.519,0-22.868-9.439-24.319-21.574L241.49,176.117c3.314-3.314,8.706-3.314,12.021,0l75.158,75.158 C289.26,290.67,258.813,321.249,257.5,323c-2.485,3.313-1.814,8.015,1.5,10.5c1.349,1.012,2.928,1.5,4.494,1.5 c2.187,0,4.349-0.953,5.822-2.764C275.075,325.77,412.962,188.308,480,121.551V399.5C480,413.01,469.009,424,455.5,424z"></path> <path d="M103.5,199c21.78,0,39.5-17.72,39.5-39.5S125.28,120,103.5,120S64,137.72,64,159.5S81.72,199,103.5,199z M103.5,135 c13.509,0,24.5,10.99,24.5,24.5S117.009,184,103.5,184S79,173.01,79,159.5S89.991,135,103.5,135z"></path> </g> </g></svg>`,
  directAction: true,
  id: "replace_images",
  // defaultSection: 'section_one',
  // showOnlyTabName: true
});
//EVENT LISTENER FOR UPDATE CLIP ITEM
update_images_item.addEventListener("click", (e) => {
  let target = canvas.getActiveObject();
  updateImagesGroup();
});
const updateImagesGroup = () => {
  let target = canvas.getActiveObject();
  if (target) {
    window.quickImagesPanel.openPanel(0, target); //CALL QUICK PANEL FUNCTION FROM quick_images.js
  }
};

//UPDATE GROUP ITEMS COLORS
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
                <div class="multi_colors_container">
                    <div class="multi_colors_inputs">
                    
                    </div>
                </div>
               
            </span>
        </div>
    </div>
    
`;
const update_items_colors = group_config_sidebar.item({
  tab_name: "Colors",
  tab_icon: `<svg fill="#000000" height="200px" width="200px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" xml:space="preserve"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g> <g> <path d="M256,0C114.842,0,0,114.84,0,256s114.842,256,256,256s256-114.84,256-256S397.158,0,256,0z M458.897,174.829h-182.65 L376.978,74.098C413.516,98.478,442.326,133.558,458.897,174.829z M212.293,41.858c14.128-2.88,28.744-4.394,43.707-4.394 c30.782,0,60.094,6.411,86.685,17.947L212.293,185.802V41.858z M174.829,53.103v182.65L74.098,135.022 C98.478,98.484,133.558,69.674,174.829,53.103z M43.707,307.901c-4.07-16.644-6.244-34.022-6.244-51.901 c0-30.784,6.411-60.094,17.946-86.684l130.393,130.391H43.707V307.901z M53.103,337.171h182.65L135.022,437.902 C98.484,413.522,69.674,378.442,53.103,337.171z M299.707,470.143c-14.128,2.878-28.744,4.394-43.707,4.394 c-30.782-0.001-60.094-6.412-86.685-17.949l130.393-130.391V470.143z M299.707,273.217l-26.49,26.49h-34.434l-26.49-26.49v-34.433 l26.49-26.49h34.434l26.49,26.489V273.217z M337.171,458.897v-182.65l100.732,100.732 C413.522,413.516,378.442,442.326,337.171,458.897z M326.329,212.293h143.813c2.88,14.128,4.394,28.743,4.394,43.707 c0,30.784-6.411,60.094-17.946,86.684L326.329,212.293z"></path> </g> </g> </g></svg>`,
  // directAction: true,
  id: "update_items_colors",
  template: color_item_template,
  // defaultSection: 'section_one',
  // showOnlyTabName: true
});
//EVENT LISTENER FOR UPDATE CLIP ITEM
update_items_colors.addEventListener("click", (e) => {
  let target = canvas.getActiveObject();
});

//SET ALL GROUP ITEMS COLOR VALUES TO DOM
let fill_colors = document
  .querySelector(`.${group_config_sidebar.selector_div}`)
  .shadowRoot.querySelector(".fill_colors");
let multi_colors_inputs = fill_colors.querySelector(".multi_colors_inputs");
let multi_colors_container = fill_colors.querySelector(
  ".multi_colors_container"
);

async function getGroupItemsColorValues(group) {
  let items = [];
  if (group.isType("group") && group.isEditable == true) {
    let objects = group.getObjects();
    objects.forEach((object, index) => {
      items.push({
        fill: object.fill,
        stroke: object.stroke,
        strokeWidth: object.strokeWidth,
        indexes: [index],
        fromSVG: object.fromSVG,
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

//UNGROUP ITEM
let ungroup_item = group_config_sidebar.item({
  tab_name: "Ungroup",
  tab_icon: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M12 2v1H5V2H2v3h1v7H2v3h3v-1h4v-1H5v-1H4V5h1V4h7v1h1v4h1V5h1V2zM4 14H3v-1h1zM4 4H3V3h1zm10 0h-1V3h1zm8 8V9h-3v1h-7V9H9v3h1v7H9v3h3v-1h7v1h3v-3h-1v-7zm-12-2h1v1h-1zm1 11h-1v-1h1zm8-1h-7v-1h-1v-7h1v-1h7v1h1v7h-1zm2 1h-1v-1h1zm-1-10v-1h1v1z"></path><path fill="none" d="M0 0h24v24H0z"></path></g></svg>`,
  directAction: true,
  // defaultSection: 'section_one',
  // showOnlyTabName: true
});
//EVENT LISTENER FOR UNGROUP ITEM
ungroup_item.addEventListener("click", (e) => {
  let target = canvas.getActiveObject();
  ungroupObject({ target });
});

//EXPORT GROUP ITEM
let export_item = group_config_sidebar.item({
  tab_name: "Export",
  tab_icon: `<svg fill="#000000" viewBox="0 0 32 32" id="icon" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><defs><style>.cls-1{fill:none;}</style></defs><title>document--export</title><polygon points="13 21 26.17 21 23.59 23.59 25 25 30 20 25 15 23.59 16.41 26.17 19 13 19 13 21"></polygon><path d="M22,14V10a1,1,0,0,0-.29-.71l-7-7A1,1,0,0,0,14,2H4A2,2,0,0,0,2,4V28a2,2,0,0,0,2,2H20a2,2,0,0,0,2-2V26H20v2H4V4h8v6a2,2,0,0,0,2,2h6v2Zm-8-4V4.41L19.59,10Z"></path><rect id="_Transparent_Rectangle_" data-name="<Transparent Rectangle>" class="cls-1" width="32" height="32"></rect></g></svg>`,
  directAction: true,
  id: 'exportComponent'
  // defaultSection: 'section_one',
  // showOnlyTabName: true
});
//EVENT LISTENER FOR EXPORT ITEM
export_item.addEventListener("click", (e) => {
  let target = canvas.getActiveObject();
  exportGroup();
});

//CONVERT GROUP ITEM TO IMAGE
let convert_item = group_config_sidebar.item({
  tab_name: "Convert",
  tab_icon: `<svg viewBox="0 0 24.00 24.00" xmlns="http://www.w3.org/2000/svg" fill="#000000" stroke="#000000" stroke-width="0.00024000000000000003"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#CCCCCC" stroke-width="0.43200000000000005"></g><g id="SVGRepo_iconCarrier"><path d="M21.354 5.354L18.506 8.2l-2.847-2.847.707-.707L18 6.28V4a2.003 2.003 0 0 0-2-2h-2V1h2a3.003 3.003 0 0 1 3 3v2.293l1.646-1.646zM1 1v13h11V1zm10 12H2V2h9zm9.4-3H13v13h11v-9.4zM23 22h-9V11h5v4h4zm0-8h-3v-3h.31L23 13.69zM8 4H3v1h5zM7 6H3v1h4zm3 0H8v1h2zM8 8H3v1h5zm2 0H9v1h1zm-3 2H3v1h4zm3 0H8v1h2zm12 6v5h-7v-5zm-1 1h-5v3h5z"></path><path fill="none" d="M0 0h24v24H0z"></path></g></svg>`,
  directAction: true,
  // defaultSection: 'section_one',
  // showOnlyTabName: true
});
//EVENT LISTENER FOR CONVERT ITEM
convert_item.addEventListener("click", (e) => {
  let target = canvas.getActiveObject();
  convertToImage();
});

// MOUSE DOWN EVENT LISTENER FOR UNGROUP BUTTON
canvas.on("mouse:down", function (event) {
  const target = event.target;
  if (!target) return;
  if (!target instanceof fabric.Group || target.selectable == false) return;
  // CHECK IF GROUP IS NOT EDITABLE
  if (!target?.isEditable) {
    // ungroup_btn.style.display = "none";
    // export_group_btn.style.display = "none";
    group_config_sidebar.hide();
    return;
  }
  if (canvas.inGroupMode) {
    // ungroup_btn.style.display = "none";
    // export_group_btn.style.display = "none";
    group_config_sidebar.hide();
    return;
  }

  // ungroup_btn.style.display = "block";
  // export_group_btn.style.display = "block";
  group_config_sidebar.show();

  //CHECK IF GROUP HAS TEXT or IMAGE
  const items = target.getObjects();
  const hasText = items.some((item) => {
    return item instanceof fabric.Text;
  });
  const hasImage = items.some((item) => {
    return item instanceof fabric.Image;
  });

  const hasShape = items.some((item) => {
    return (
      item instanceof fabric.Path ||
      item instanceof fabric.Circle ||
      item instanceof fabric.Rect ||
      item instanceof fabric.Triangle ||
      item instanceof fabric.Ellipse ||
      item instanceof fabric.Polygon ||
      item.fromSVG == true
    );
  });

  if (hasText) {
    group_config_sidebar.enableItem("edit_texts");
  } else {
    group_config_sidebar.disableItem("edit_texts");
  }

  if (hasImage) {
    group_config_sidebar.enableItem("replace_images");
  } else {
    group_config_sidebar.disableItem("replace_images");
  }

  if (hasShape || hasText) {
    group_config_sidebar.enableItem("update_items_colors");
  } else {
    group_config_sidebar.disableItem("update_items_colors");
  }

  //HIDE EXPORT
  if (window.activeTemplate) {
      if (
        window.Auth.currentUser?.permission !== "designer" &&
        window.Auth.currentUser?.permission !== "admin"
      ) {
        group_config_sidebar.disableItem("exportComponent");
      } else {
        group_config_sidebar.enableItem("exportComponent");
      }
    } else {
      group_config_sidebar.enableItem("exportComponent");
    }

  // SET GROUP ITEMS COLOR VALUES TO DOM
  if (target.isType("group") && target.isEditable == true) {
    setGroupItemsColorValues(target);
  }

  //SET BORDER AND CONTROLS TO DASHED
  target.set({
    // hasControls: true,
    hasBorders: true,
    borderColor: "gray",
    borderDashArray: [5, 5],
    borderScaleFactor: 1,
  });
});
fabric.Group.prototype.on("deselected", function (event) {
  // ungroup_btn.style.display = "none";
  // export_group_btn.style.display = "none";
  group_config_sidebar.hide();

  const target = event.target;

  //SET BORDER AND CONTROLS TO DASHED
  // target.set({
  //   hasControls: false,
  //   hasBorders: false,
  //   borderColor: "transparent",
  //   borderDashArray: [0, 0],
  // });
});

// CLICK EVENT LISTENER FOR UNGROUP BUTTON
ungroup_btn.addEventListener("click", function () {
  const target = canvas.getActiveObject();
  ungroupObject({ target });
});

fabric.Group.prototype.on("mousedblclick", ungroupObject);

//GROUP MODE
const group_btn = document.getElementById("group-btn");
const group_mode_btn = group_btn.querySelector("#group-mode-btn");
const group_mode_actions = group_btn.querySelector("#group-mode-actions");
const group_mode_cancel_btn = group_mode_actions.querySelector(
  "#group-mode-cancel-btn"
);
const group_mode_save_btn = group_mode_actions.querySelector(
  "#group-mode-save-btn"
);
group_mode_btn.addEventListener("click", groupObject);

function groupObject(event) {
  //HIDE UNGROUP BUTTON
  // ungroup_btn.style.display = "none";
  // export_group_btn.style.display = "none";
  // import_group_btn.style.display = "none";

  //DESELECT ALL OBJECTS
  canvas.discardActiveObject();
  canvas.requestRenderAll();

  //GET ALL OBJECTS IN CANVAS
  const objects = canvas.getObjects();

  // CHECK IF GROUP IS ALREADY EDITING
  if (canvas.isGroupEditing) {
    canvas.off("mouse:down");
    canvas.currentEditingGroup.items.forEach((item) => {
      canvas.remove(item);
    });

    const group = new fabric.Group(
      canvas.currentEditingGroup.items,
      canvas.currentEditingGroup.group_properties
    );
    canvas.add(group);
    canvas.isGroupEditing = false;
    canvas.currentEditingGroup = null;

    canvas.renderAll();
  }

  //HIDE GROUP MODE BUTTON
  group_mode_btn.style.display = "none";
  //SHOW GROUP MODE ACTIONS
  group_mode_actions.style.display = "block";

  //LOCK ALL OBJECTS
  objects.forEach((object) => {
    object.stopDragging(true);
  });

  //CREATE NEW ACTIVE SELECTION
  const activeSelection = new fabric.ActiveSelection([], {
    canvas: canvas,
  });

  //ADD OBJECT TO ACTIVE SELECTION IF CLICKED
  canvas.on("mouse:down", margeObjects);

  function margeObjects(options) {
    const target = options.target;

    if (!target) return;

    //REMOVE EVENT LISTENER IF CANVAS INGROUPMODE IS FALSE
    if (!canvas.inGroupMode) {
      canvas.off("mouse:down", margeObjects);
      return;
    }

    if (!target || !target?.selectable) {
      //IF ACTIVE SELECTION IS NOT EMPTY
      if (activeSelection.getObjects().length > 0) {
        canvas.setActiveObject(activeSelection);
        canvas.requestRenderAll();
        return;
      }
      return;
    }

    //RETURN IF TARGET IS ACTIVE SELECTION
    if (target.isType("activeSelection")) {
      //IF ACTIVE SELECTION IS NOT EMPTY
      if (activeSelection.getObjects().length) {
        canvas.setActiveObject(activeSelection);
        canvas.requestRenderAll();
        return;
      }
      return;
    }

    //IF TARGET IS ALREADY IN ACTIVE SELECTION REMOVE IT
    if (activeSelection.contains(target)) {
      activeSelection.remove(target);
      canvas.setActiveObject(activeSelection);
      canvas.requestRenderAll();
      return;
    }

    activeSelection.add(target);
    canvas.setActiveObject(activeSelection);
    canvas.requestRenderAll();
  }

  //CANCEL GROUP MODE
  group_mode_cancel_btn.addEventListener("click", cancelGroupMode);

  function cancelGroupMode() {
    //SHOW GROUP MODE BUTTON
    group_mode_btn.style.display = "block";
    // import_group_btn.style.display = "block";
    //HIDE GROUP MODE ACTIONS
    group_mode_actions.style.display = "none";

    //UNLOCK ALL OBJECTS
    objects.forEach((object) => {
      object.stopDragging(false);
    });

    //REMOVE ACTIVE SELECTION
    canvas.discardActiveObject();

    //REMOVE EVENT LISTENER
    canvas.off("mouse:down", margeObjects);
    group_mode_cancel_btn.removeEventListener("click", cancelGroupMode);
  }

  //SAVE GROUP MODE
  group_mode_save_btn.addEventListener("click", saveGroupMode);

  async function saveGroupMode() {
    //SHOW GROUP MODE BUTTON
    group_mode_btn.style.display = "block";
    // import_group_btn.style.display = "block";
    //HIDE GROUP MODE ACTIONS
    group_mode_actions.style.display = "none";

    //UNLOCK ALL OBJECTS
    objects.forEach((object) => {
      object.stopDragging(false);
    });

    //REMOVE ACTIVE SELECTION
    canvas.discardActiveObject();

    //REMOVE EVENT LISTENER
    canvas.off("mouse:down", margeObjects);

    // GET ALL OBJECTS IN ACTIVE SELECTION
    let group_items = activeSelection._objects;

    // RETURN IF ACTIVE SELECTION IS EMPTY
    if (group_items.length < 1) {
      return;
    }

    // UNGROUP ANY GROUP ITEM IN ACTIVE SELECTION AND PUT TO GROUP ITEMS
    let custom_items = [];
    for (let item of group_items) {
      let index = group_items.indexOf(item);
      if (item.isType("group") && item.isEditable) {
        let item_objects = item.ungroupOnCanvas();
        for (let object of item_objects._objects) {
          custom_items.push(object);
        }
        //SORT ITEMS BASED ON THEIR CANVAS INDEX
        custom_items.sort(
          (a, b) =>
            canvas.getObjects().indexOf(a) - canvas.getObjects().indexOf(b)
        );
        for (let object of item_objects._objects) {
          canvas.remove(object);
        }
        canvas.remove(item_objects);
      }
    }

    // REMOVE ANY GROUP THAT IS EDITABLE
    group_items = group_items.filter((item) => {
      return (
        (!item.isType("group") && !item.isEditable) ||
        (item.isType("group") && !item.isEditable)
      );
    });
    group_items = [...group_items, ...custom_items];

    // SORT ITEMS BASED ON THEIR CANVAS INDEX
    group_items.sort(
      (a, b) => canvas.getObjects().indexOf(a) - canvas.getObjects().indexOf(b)
    );

    // ADD ITEMS TO CANVAS AND MAINTAIN POSITION
    let group = new fabric.Group(group_items, {
      isEditable: true,
    });

    // ADD GROUP TO CANVAS
    canvas.add(group);

    // REMOVE ACTIVE SELECTION
    canvas.remove(activeSelection);
    // REMOVE ALL SELECTED OBJECTS
    group_items.forEach((item) => {
      canvas.remove(item);
    });

    group_mode_save_btn.removeEventListener("click", saveGroupMode);
  }
}

//EXPORT GROUP
const export_group_btn = document.getElementById("export-group-btn");
export_group_btn.addEventListener("click", exportGroup);

async function exportGroup() {
  const target = canvas.getActiveObject();

  // CHECK IF GROUP IS NOT EDITABLE
  if (!target?.isEditable) return;

  //EXPORT GROUP
  if (!target.isType("group")) return;

  let exportData = target.toObject([
    "isEditable",
    "maxTextChars",
    "clipData",
    "fromSVG",
    "groupID",
    "isUnderEditing",
    "isEditable",
  ]);

  //DOWNLOAD JSON FILE
  const callback = (data) => {
    return data.input1;
  };
  let jsonName =
    (await prompt("Enter component file name", null, null, null, "")).input1 +
    `_comp_${Math.floor(Math.random() * 1000)}.json`;
  const dataStr =
    "data:text/json;charset=utf-8," +
    encodeURIComponent(JSON.stringify(exportData));
  var dataForBlob = new Blob([JSON.stringify(exportData)], {
    type: "text/json;charset=utf-8",
  });

  //CHECK IF ENVIROMENT IS CORDOVA
  if (typeof cordova == "undefined") {
    var a = document.createElement("a");
    a.href = dataStr;
    a.download = `${jsonName}`;
    a.click();

    alert("Component exported successfully");
  } else {
    await checkFilePermission();

    if (!checkIfFileSystemAllowed) {
      window.resolveLocalFileSystemURL(
        cordova.file.externalRootDirectory,
        function (root) {
          (checkIfFileSystemAllowed = true), (rootDir = root);

          createDirectory(rootDir, "Download/", (downloadDir) => {
            createDirectory(downloadDir, "inHoto/", (dir) => {
              createFile(dir, jsonName, dataForBlob);
            });
          });

          // createFile(rootDir, filenameWithFormat, data)

          // fs.root.getFile(filenameWithFormat, { create: true, exclusive: false }, function (fileEntry) {

          //     console.log("fileEntry is file?" + fileEntry.isFile.toString());
          //     // fileEntry.name == 'someFile.txt'
          //     // fileEntry.fullPath == '/someFile.txt'
          //     writeFile(fileEntry, data);

          // }, onErrorCreateFile);
        },
        onErrorLoadFs
      );

      function onErrorLoadFs(error) {
        console.log(`Error while file system: ${JSON.stringify(error)}`);
      }
    } else {
      // alert('file system allowed')
      // createDirectory(rootDir, projectDir, (dir)=>{
      //     createFile(dir, filenameWithFormat, data)
      // })
      createDirectory(rootDir, "Download/", (downloadDir) => {
        createDirectory(downloadDir, "inHoto/", (dir) => {
          createFile(dir, jsonName, dataForBlob);
        });
      });
    }
  }
}

//IMPORT GROUP
// const import_group_btn = document.getElementById("import-group-btn");
// import_group_btn.addEventListener("click", importGroup);

function importGroup(event) {
  //CREATE INPUT ELEMENT
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.style.display = "none";
  document.body.appendChild(input);

  //TRIGGER CLICK EVENT
  input.click();

  //ON CHANGE EVENT
  input.addEventListener("change", handleFile);

  //REMOVE INPUT ELEMENT
  input.remove();

  function handleFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      const data = JSON.parse(e.target.result);

      window.enlivenObjectsToCanvas(canvas, [data]);

      //RENDER CANVAS
      canvas.renderAll();
    };

    reader.readAsText(file);

    //REMOVE EVENT LISTENER
    input.removeEventListener("change", handleFile);
  }
}

//CONVERT GROUP TO IMAGE
async function convertToImage() {
  const target = canvas.getActiveObject();

  // CHECK IF GROUP IS NOT EDITABLE
  if (!target?.isEditable) return;

  //EXPORT GROUP
  if (!target.isType("group")) return;

  if (
    !(await confirm(
      "Are you sure you want to convert component to image?",
      null,
      "Convert",
      ["Yes", "No"]
    ))
  )
    return;

  //TO DATA URL
  const dataURL = target.toDataURL({
    format: "png",
    quality: 1,
    multiplier: 3,
  });

  //CREATE IMAGE
  fabric.Image.fromURL(dataURL, function (img) {
    canvas.add(img);
    //SCALE DOWN TO GROUP SIZE
    img.scaleToWidth(target.width * target.scaleX);
    // canvas.centerObject(img);
    img
      .set({
        left: target.left,
        top: target.top,
      })
      .setCoords();
    canvas.renderAll();
  });

  //REMOVE GROUP
  canvas.remove(target);
  canvas.renderAll();
}
