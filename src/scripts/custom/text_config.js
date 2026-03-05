// import { fabric } from "fabric";
import { SideBar } from "./sideBar";
import { iMenu } from "./iMenu";
import "../jscolor.min.js";
import Pickr from "../pickr.min.js";
import * as FontFaceObserver from "../fontfaceobserver.js";
import { alert, confirm, prompt, beep } from "./dialogs";
import Colors from "./colors.js";
import Border from "./border";
import Shadow from "./shadow";
import Gradient from "./gradient";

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
fabric.Text.prototype.perPixelTargetFind =
  fabric.Textbox.prototype.perPixelTargetFind =
  fabric.IText.prototype.perPixelTargetFind =
    false;

// --- INDEXEDDB HELPERS FOR CUSTOM FONTS ---
function initCustomFontsDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("CustomFontsDB", 1);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains("customFonts")) {
        db.createObjectStore("customFonts", { keyPath: "name" });
      }
    };
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });
}

async function saveCustomFontToDB(fontObj) {
  const db = await initCustomFontsDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["customFonts"], "readwrite");
    const store = transaction.objectStore("customFonts");
    const request = store.put(fontObj); // use put to update or add
    request.onsuccess = () => resolve();
    request.onerror = (e) => reject(e.target.error);
  });
}

async function getCustomFontsFromDB() {
  const db = await initCustomFontsDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["customFonts"], "readonly");
    const store = transaction.objectStore("customFonts");
    const request = store.getAll();
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
}
// ------------------------------------------

const text_config_sidebar = new SideBar(".sideBar_container", {
  containDefaults: true,
  app: "main",
});
let selector_div = text_config_sidebar.selector_div;

//EDIT TEXT
let edit_text_item = text_config_sidebar.item({
  tab_name: "Edit Text",
  tab_icon:
    '<svg style="margin-left: 4px" fill="#000000" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" stroke="#000000" stroke-width="0.00024000000000000003"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M1,22V4A1,1,0,0,1,2,3H12a1,1,0,0,1,0,2H3V21H19V12a1,1,0,0,1,2,0V22a1,1,0,0,1-1,1H2A1,1,0,0,1,1,22ZM11.293,8.626l7.333-7.333a1,1,0,0,1,1.414,0l2.667,2.666a1,1,0,0,1,0,1.415l-7.334,7.333a1,1,0,0,1-.707.293H12a1,1,0,0,1-1-1V9.333A1,1,0,0,1,11.293,8.626ZM13,11h1.252l6.334-6.333L19.333,3.414,13,9.748Z"></path></g></svg>',
  directAction: true,
  // defaultSection: "section_one",
  // showOnlyTabName: true,
});
//EVENT LISTENER FOR EDIT TEXT ITEM IN THE QUICK EDIT TEXT
edit_text_item.addEventListener("click", (e) => {
  let target = canvas.getActiveObject();
  if (target) {
    let targetIndex = canvas
      .getObjects()
      .filter((item) => item.type == "textbox" || item.type == "i-text")
      ?.indexOf(target);
    window.quick_panel_func(targetIndex); //CALL QUICK PANEL FUNCTION FROM quick_text_edit.js
  }
});

let textColor = new Colors(`.${selector_div}`);
let color_item_template = `${textColor.htmlTemplate()}`;

//create color item
let color_item = await text_config_sidebar.item({
  tab_name: "Color",
  tab_icon:
    '<?xml version="1.0" ?><svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path d="M0 0h48v48h-48z" fill="none"/><path d="M0 40h48v8h-48z" fill-opacity=".36"/><path d="M22 6l-11 28h4.5l2.25-6h12.5l2.25 6h4.5l-11-28h-4zm-2.75 18l4.75-12.67 4.75 12.67h-9.5z"/></svg>',
  template: color_item_template,
});

textColor?.init("fill");

//Text Outline width

let outline_item = await text_config_sidebar.item({
  tab_name: "Outline",
  tab_icon:
    '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M12 12H12.01M12 16H12.01M12 8H12.01M16 12H16.01M8 12H8.01M7.2 20H16.8C17.9201 20 18.4802 20 18.908 19.782C19.2843 19.5903 19.5903 19.2843 19.782 18.908C20 18.4802 20 17.9201 20 16.8V7.2C20 6.0799 20 5.51984 19.782 5.09202C19.5903 4.71569 19.2843 4.40973 18.908 4.21799C18.4802 4 17.9201 4 16.8 4H7.2C6.0799 4 5.51984 4 5.09202 4.21799C4.71569 4.40973 4.40973 4.71569 4.21799 5.09202C4 5.51984 4 6.07989 4 7.2V16.8C4 17.9201 4 18.4802 4.21799 18.908C4.40973 19.2843 4.71569 19.5903 5.09202 19.782C5.51984 20 6.07989 20 7.2 20Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
  id: "outline",
});
const borderController = new Border(outline_item);
borderController.render();

function setCurrentColorValues(element) {
  //set current fill color to input
  textColor?.setColor(`${element.fill}`);
  borderController.syncUI();
}

//create shadow item
let shadow_item = text_config_sidebar.item({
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
let gradient_item = text_config_sidebar.item({
  tab_name: "Gradient",
  tab_icon:
    '<?xml version="1.0" ?><svg height="48" viewBox="0 0 48 48" width="48" xmlns="http://www.w3.org/2000/svg"><path d="M22 18h4v4h-4zm-4 4h4v4h-4zm8 0h4v4h-4zm4-4h4v4h-4zm-16 0h4v4h-4zm24-12h-28c-2.2 0-4 1.8-4 4v28c0 2.2 1.8 4 4 4h28c2.2 0 4-1.8 4-4v-28c0-2.2-1.8-4-4-4zm-20 30h-4v-4h4v4zm8 0h-4v-4h4v4zm8 0h-4v-4h4v4zm4-14h-4v4h4v4h-4v-4h-4v4h-4v-4h-4v4h-4v-4h-4v4h-4v-4h4v-4h-4v-12h28v12z"/><path d="M0 0h48v48h-48z" fill="none"/></svg>',
});

const gradientController = new Gradient(gradient_item);
gradientController.render();

function setCurrentGradientValues(element) {
  gradientController.syncUI();
}

let font_item_template = `
    <style>
        @import url("../css/custom_css/iMenu.css");
        .form-control, .new_container {
            border-radius: 3px;
            height: 30px;
            margin: 3px;
            padding: 5px;
            font-size: 16px !important;
        }
        .font_new_container div label{
            /* PREVENT TEXT FROM BREAKING INTO TWO LINES */
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
 
        }
        .font_new_container{
             height: 58vh;
             overflow-y: scroll;
        }
        .font_container{
            width: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            flex-direction: column;
        }
        .upload_font_btn{
            width: 90%;
            padding: 8px;
            border-radius: 5px;
            border: 1px dashed #ccc;
            background: transparent;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            font-size: 14px;
        }
            
        
    </style>
    <div class="font_div">
            <!-- <label>Choose font</label> -->
             <div class="upload_font_container premium-required" style="width: 100%; display: flex; justify-content: center; margin-bottom: 4px; flex-direction: column; align-items: center;">
                <button id="upload_font_btn" class="btn upload_font_btn">
                    <i class="fas fa-plus"></i> Upload Font <i class="fas fa-crown premium-badge" style="color: gold; margin-left: 5px;"></i>
                </button>
                <small style="font-size: 12px; color: #888; margin-top: 2px;">Supported formats: .ttf, .otf</small>
                <input type="file" id="font_upload_input" style="display: none;">
            </div>
            <div class="font_container">
                <ul id="font_list" name="Fonts" icon="<i class='fas fa-caret-up'></i>">
                </ul>
            </div>
    </div>
    
`;
//create font item
let font_item = await text_config_sidebar.item({
  tab_name: "Fonts",
  tab_icon:
    '<svg viewBox="0 0 24 24" id="font-5" data-name="Line Color" xmlns="http://www.w3.org/2000/svg" class="icon line-color"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><polyline id="primary" points="4 21 11 3 13 3 20 21" style="fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: 2;"></polyline><line id="primary-2" data-name="primary" x1="19" y1="21" x2="12" y2="3" style="fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: 2;"></line><path id="primary-3" data-name="primary" d="M7,15H17M6,21H3m14,0h4" style="fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: 2;"></path></g></svg>',
  template: font_item_template,
  id: "font_item",
});

var font_list = font_item.querySelector("#font_list");

const fontIcon = document
  .querySelector(`.${text_config_sidebar.selector_div}`)
  .shadowRoot.querySelector(".elements [data-id=font_item]");
  fontIcon.addEventListener("click", () => {
    document
      .querySelector(`.${text_config_sidebar.selector_div}`)
      .shadowRoot.querySelector(".new_container")
      ?.click();
  });

// SETUP FONT UPLOAD LISTENERS
setTimeout(() => {
    const shadowRoot = document.querySelector(`.${text_config_sidebar.selector_div}`)?.shadowRoot;
    if (shadowRoot) {
        const uploadBtn = shadowRoot.querySelector("#upload_font_btn");
        const fileInput = shadowRoot.querySelector("#font_upload_input");

        if (uploadBtn && fileInput) {
            uploadBtn.addEventListener("click", async () => {
                // CHECK PREMIUM STATUS
                if (!window.Premium?.isUserPremium) {
                    // toast("This is a premium feature. Upgrade to unlock.");
                     if (await confirm("Upload Custom Font is a premium feature. Upgrade to unlock?")) {
                         window.Premium?.showPremiumContainer?.();
                     }
                    return;
                }
                // TRIGGER FILE INPUT
                fileInput.click();
            });

            fileInput.addEventListener("change", async (e) => {
                const file = e.target.files[0];
                if (!file) return;

                if(file.type !== "font/ttf" && file.type !== "font/otf") {
                    alert("Unsupported file format. Please upload a .ttf or .otf file.");
                    return;
                }

                const fontName = `${file.name.split('.')[0]}-custom-${Date.now()}`; // Unique name
                const reader = new FileReader();

                reader.onload = async (event) => {
                    try {
                        const fontDataUrl = event.target.result;
                        
                        // INJECT STYLE TAG FOR CSS VISIBILITY
                        const style = document.createElement('style');
                        style.textContent = `
                            @font-face {
                                font-family: '${fontName}';
                                src: url('${fontDataUrl}');
                            }
                        `;
                        document.head.appendChild(style);

                        // WAIT FOR FONT TO BE LOADED VIA CSS OBSERVER
                        // This ensures the browser has parsed the style and the font is ready for Fabric.js
                        try {
                            // Using the imported FontFaceObserver if available, or fallback
                             const observer = new FontFaceObserver(fontName);
                             await observer.load();
                        } catch (err) {
                            console.warn("FontFaceObserver failed or timed out, proceeding anyway", err);
                        }

                        // SAVE TO DB
                        await saveCustomFontToDB({
                            name: fontName,
                            data: fontDataUrl 
                        });
                        
                        // UPDATE MAP
                        const displayName = file.name.split('.')[0];
                        customFontMap[displayName] = fontName;

                        // ADD TO LIST
                        const font_list = shadowRoot.querySelector("#font_list"); // Use shadowRoot to find list
                        if (font_list) {
                            var option = document.createElement("li");
                            option.textContent = file.name.split('.')[0]; // Use filename as display name
                            option.style.setProperty("font-family", fontName);
                            option.setAttribute("data-family", fontName); // Add data attribute for easier access
                            
                            // Insert at the top
                            if (font_list.firstChild) {
                                font_list.insertBefore(option, font_list.firstChild);
                            } else {
                                font_list.appendChild(option);
                            }
                             
                             // CLICK HANDLER FOR THIS NEW ITEM
                            option.addEventListener('click', () => {
                                 let active_item = canvas.getActiveObject();
                                 if (active_item && (active_item.type == "i-text" || active_item.type == "text" || active_item.type == "textbox")) {
                                    active_item.set("fontFamily", fontName).setCoords();
                                    canvas.requestRenderAll();
                                 }
                            });

                             
                            // APPLY IMMEDIATELY TO ACTIVE OBJECT
                            let active_item = canvas.getActiveObject();
                            if (active_item && (active_item.type == "i-text" || active_item.type == "text" || active_item.type == "textbox")) {
                                // Force a small delay to ensure the render cycle picks up the new font resource
                                active_item.set("fontFamily", fontName).setCoords();
                                canvas.requestRenderAll();
                                
                                // Update label
                                var font_new_container = shadowRoot.querySelector('.font_new_container');
                                if(font_new_container){
                                     var selected_font_label = font_new_container.previousElementSibling?.querySelector('label');
                                     if(selected_font_label) {
                                         selected_font_label.textContent = option.textContent;
                                         selected_font_label.style.fontFamily = fontName;
                                     }
                                }
                            }
                            
                            // SYNC WITH iMenu container if it exists
                            const iMenuContainer = shadowRoot.querySelector(".font_new_container");
                            if (iMenuContainer) {
                                let newOptionDiv = document.createElement("div");
                                let label = document.createElement("label");
                                label.textContent = file.name.split('.')[0];
                                label.style.fontFamily = fontName;
                                newOptionDiv.appendChild(label);
                                
                                newOptionDiv.addEventListener('click', () => {
                                     let active_item = canvas.getActiveObject();
                                     if (active_item && (active_item.type == "i-text" || active_item.type == "text" || active_item.type == "textbox")) {
                                        active_item.set("fontFamily", fontName).setCoords();
                                        canvas.requestRenderAll();
                                         var selected_font_label = shadowRoot.querySelector('.font_new_container').previousElementSibling?.querySelector('label');
                                         if(selected_font_label) {
                                             selected_font_label.textContent = label.textContent;
                                             selected_font_label.style.fontFamily = fontName;
                                         }
                                         shadowRoot.querySelector('.font_new_container').classList.remove('active');
                                     }
                                });
                                
                                iMenuContainer.insertBefore(newOptionDiv, iMenuContainer.firstChild);
                            }
                        }
                            


                    } catch (err) {
                        console.error("Failed to load custom font", err);
                        alert("Failed to load font file.");
                    }
                };
                reader.readAsDataURL(file);
            });
        }
    }
}, 2000); // Wait for sidebar/shadowRoot to be ready


let setCurrentFontValues = () => {};
// function getGoogleFonts(){
//     var selectFonts = document.querySelector('.selectFonts')
//     var xhr = new XMLHttpRequest()
//     xhr.open('get', "../ajax_data/google_fonts_copy.txt" , true)
//     xhr.setRequestHeader('content-type', 'application/json');
//     xhr.onload = function(){
//         if(this.status == '200'){
//             var data = JSON.parse(this.response)
//             //console.log(data.length)
//             data.forEach((e, no)=>{
//             var selector = new RegExp(/\s/, 'g')
//             // console.log(`${no}: |${e.family.replace(selector, '+')}`)
//             var option = document.createElement('li');
//             option.textContent = e;
//             option.style.setProperty('font-family', e);
//             font_list.appendChild(option)
//         })

//         }

//         var font_container = new iMenu(font_item.querySelector('.font_container'))
//         font_container.dropItem({
//             direction: 'top',
//             new_item_container_class: 'font_new_container',
//             favourite: true,
//             filter: true,
//             // flex_direction: "row",
//         }, (selected) => {
//             //console.log(selected)
//             // add_textarea.style.setProperty('font-family', `${selected}`)

//             let active_item = canvas.getActiveObject()

//             //check if canvas item is selected
//             if(!active_item || active_item == undefined || active_item == null) return

//             //check if selected item is text
//             if(active_item.isType("i-text") || active_item.isType("text") || active_item.isType("textbox")){
//                 //set input color to selected text elementt
//                 // shadow.color = `${e.target.value}`
//                 active_item.set('fontFamily', `${selected}`).setCoords()
//                 canvas.renderAll()
//             }
//         })
//         console.log(font_container.selector, "selector")

//         var font_new_container = font_item.querySelector('.font_new_container')
//         var setFontFamily =  font_new_container.querySelectorAll('label')
//         setFontFamily.forEach((font)=>{
//             font.style.setProperty('font-family', font.textContent);
//         })
//         var selected_font = font_new_container.previousElementSibling.querySelector('label')
//         selected_font.style.setProperty('white-space', 'nowrap')
//         console.log(selected_font)

//         setCurrentFontValues = (element)=>{
//             selected_font.textContent = element.fontFamily
//             selected_font.style.setProperty('font-family', selected_font.textContent);
//         }

//     }
//     xhr.send()
// }
// getGoogleFonts()

//LOAD DEFAULT FONTS

//LOAD DEFAULT FONTS

let customFontMap = {}; // Map display names to unique font family IDs

async function loadFonts() {
  var data = await fetch("../ajax_data/fonts.json", {
    credentials: "include",
  });
  var fonts = await data.json();
  var style = document.createElement("style");
  document.head.appendChild(style);
  
  // LOAD CUSTOM FONTS FROM DB
  try {
      const savedFonts = await getCustomFontsFromDB();
      customFontMap = {}; // Reset map
      
      if (savedFonts && savedFonts.length > 0) {
          // USE FOR...OF TO ENSURE AWAIT WORKS CORRECTLY
          for (const fontObj of savedFonts) {
              // DETECT DATA TYPE (ArrayBuffer vs DataURL string)
              let fontSource;
              if (typeof fontObj.data === 'string') {
                  fontSource = `url('${fontObj.data}')`;
                  
                  // INJECT STYLE TAG FOR CSS VISIBILITY
                  const style = document.createElement('style');
                  style.textContent = `
                      @font-face {
                          font-family: '${fontObj.name}';
                          src: url('${fontObj.data}');
                      }
                  `;
                  document.head.appendChild(style);
              } else {
                  // Fallback for ArrayBuffer (Binary)
                  fontSource = fontObj.data;
              }

              const fontFace = new FontFace(fontObj.name, fontSource);
              await fontFace.load();
              document.fonts.add(fontFace);
              
              // GENERATE DISPLAY NAME AND HANDLE DUPLICATES
              let baseName = fontObj.name.split('-custom-')[0];
              let displayName = baseName;
              let counter = 1;
              while (customFontMap[displayName]) {
                  displayName = `${baseName} (${counter})`;
                  counter++;
              }
              customFontMap[displayName] = fontObj.name;

              var option = document.createElement("li");
              option.textContent = displayName; 
              option.style.setProperty("font-family", fontObj.name);
              font_list.appendChild(option);
          }
      }
  } catch (e) {
      console.error("Error loading custom fonts", e);
  }

  for (const font of fonts) {
    //ATTACH FONT TO STYLE TAG
    style.textContent += `${font.cssLoader}`;
    try {
      const fontFace = new FontFaceObserver(font.name, {
        weight: "normal",
      });
      await fontFace.load();
    } catch (e) {
      console.log(e);
    }

    var option = document.createElement("li");
    option.textContent = font.name;
    option.style.setProperty("font-family", font.name);
    option.style.setProperty("font-size", "14px");

    font_list.appendChild(option);
  }

  var font_container = new iMenu(font_item.querySelector(".font_container"));
  font_item
    .querySelector(".element_content_inner")
    .style.setProperty("max-height", "65vh");
  font_container.dropItem(
    {
      direction: "top",
      new_item_container_class: "font_new_container",
      favourite: true,
      filter: true,
      // flex_direction: "row",
    },
    (selected) => {
      //console.log(selected)
      // add_textarea.style.setProperty('font-family', `${selected}`)

      let active_item = canvas.getActiveObject();

      //check if canvas item is selected
      if (!active_item || active_item == undefined || active_item == null)
        return;

      //check if selected item is text
      if (
        active_item.isType("i-text") ||
        active_item.isType("text") ||
        active_item.isType("textbox")
      ) {
        // Resolve font name from map if it's a custom font
        const fontFamilyToApply = customFontMap[selected] || selected;
        
        //set input color to selected text elementt
        // shadow.color = `${e.target.value}`
        active_item.set("fontFamily", `${fontFamilyToApply}`).setCoords();
        canvas.requestRenderAll();
      }
    }
  );

  var font_new_container = font_item.querySelector(".font_new_container");
  font_new_container.style.setProperty("max-height", "none");
  var setFontFamily = font_new_container.querySelectorAll("label");
  setFontFamily.forEach((font) => {
    // FIX LABEL STYLING FOR CUSTOM FONTS
    const mappedFamily = customFontMap[font.textContent] || font.textContent;
    font.style.setProperty("font-family", mappedFamily);
    font.style.setProperty("font-size", "16px");
  });
  var selected_font =
    font_new_container.previousElementSibling.querySelector("label");
  selected_font.style.setProperty("white-space", "nowrap");

  setCurrentFontValues = (element) => {
    // FIX CURRENT SELECTION LABEL
    const familyName = element.fontFamily;
    // Reverse lookup or just use family name if possible, or display name?
    // Generally the label shows display name.
    // If the element has internal ID, we might need to find display name.
    // But this function sets the text content based on element property.
    // If element.fontFamily is internal ID, users will see ID.
    // We should try to find display name from map.
    
    let displayName = familyName;
    for (const [key, value] of Object.entries(customFontMap)) {
        if (value === familyName) {
            displayName = key;
            break;
        }
    }
    
    selected_font.textContent = displayName;
    selected_font.style.setProperty("font-family", familyName);
  };
  
    // UPDATE UPLOAD BUTTON VISIBILITY/STATE BASED ON PREMIUM EVENT
    function updateUploadButtonState(isPremium) {
        const shadowRoot = document.querySelector(`.${text_config_sidebar.selector_div}`)?.shadowRoot;
        if (!shadowRoot) return;
        
        const uploadContainer = shadowRoot.querySelector(".upload_font_container");
        const crownIcon = shadowRoot.querySelector(".upload_font_btn .fa-crown");
        
        if (uploadContainer) {
            if (isPremium) {
                 // Example: remove opacity or change style
                 if(crownIcon) crownIcon.style.display = 'none';
                 uploadContainer.style.opacity = '1';
                 uploadContainer.style.cursor = 'default';
            } else {
                 if(crownIcon) crownIcon.style.display = 'inline-block';
                 // Styles are handled by global .premium-required usually but we can enforce
            }
        }
    }

   document.addEventListener("premiumAccess", (e) => {
       const isPremium = e.detail?.isUserPremium;
       updateUploadButtonState(isPremium);
   });
   
   // Initial check (in case sidebar loads after event or state is already set)
   setTimeout(() => {
        if (window.Premium?.isUserPremium) {
            updateUploadButtonState(true);
        }
   }, 1000);
}
loadFonts();

let formatted_item_template = `
    <style>
        @import url("../css/custom_css/iMenu.css");
        .format_div{
            display:flex;
            justify-content: flex-start;
            align-items: flex-start;
            flex-direction: column;
            margin: 3px;
            margin-bottom: 7px;
        }
        .format_div label{
            margin: 5px 0px;
        }
        .form-control {
            background-color: transparent;
            border: 1px solid #ccc;
            border-radius: 3px;
            height: 30px;
            width: 45%;
            margin: 3px;
            width: 90%
        }
        .font_container{
            width: 100% 
        }
        .container{
            display:flex;
            justify-content: flex-start;
            align-items: center;
            width: 100%
        }

        .icon_div{
            display:flex;
            justify-content: center;
            align-items: center;
            flex-direction: wrap;
            width: 25px;
            height: 25px;
            max-width: 25px;
            max-height: 25px;
            fill:  var(--secondary-text-color);
            margin: 3px;
            padding: 5px;
            border: 1px solid rgb(175, 172, 184);
            cursor: pointer;
        }

        .icon_div_active{
            background: rgb(175, 172, 184);
            fill: rgb(37, 32, 49)
        }

        .icon_div svg{
            width: 15px;
            max-width: 15px;
            min-width: 15px;
            height: 15px;
            max-height: 15px;
            min-height: 15px;
        }


    </style>
    <div class="formatted">
        <span class="format_div">
            <label>Format text</label>
            <div class="container formatted_container">
                <span class="icon_div" data-value="bold" id="bold_text">
                    <?xml version="1.0" ?><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.061 11.22A4.46 4.46 0 0 0 18 8.5C18 6.019 15.981 4 13.5 4H6v15h8c2.481 0 4.5-2.019 4.5-4.5a4.48 4.48 0 0 0-1.439-3.28zM13.5 7c.827 0 1.5.673 1.5 1.5s-.673 1.5-1.5 1.5H9V7h4.5zm.5 9H9v-3h5c.827 0 1.5.673 1.5 1.5S14.827 16 14 16z"/></svg>
                </span>
                <span class="icon_div" data-value="italic" id="italic_text">
                    <?xml version="1.0" ?><svg viewBox="0 0 384 512" xmlns="http://www.w3.org/2000/svg"><path d="M384 64.01c0 17.69-14.31 32-32 32h-58.67l-133.3 320H224c17.69 0 32 14.31 32 32s-14.31 32-32 32H32c-17.69 0-32-14.31-32-32s14.31-32 32-32h58.67l133.3-320H160c-17.69 0-32-14.31-32-32s14.31-32 32-32h192C369.7 32.01 384 46.33 384 64.01z"/></svg>
                </span>
                <span class="icon_div" data-value="underline" id="underline_text">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M416 448H32c-17.69 0-32 14.31-32 32s14.31 32 32 32h384c17.69 0 32-14.31 32-32S433.7 448 416 448zM48 64.01H64v160c0 88.22 71.78 159.1 160 159.1s160-71.78 160-159.1v-160h16c17.69 0 32-14.32 32-32s-14.31-31.1-32-31.1l-96-.0049c-17.69 0-32 14.32-32 32s14.31 32 32 32H320v160c0 52.94-43.06 95.1-96 95.1S128 276.1 128 224v-160h16c17.69 0 32-14.31 32-32s-14.31-32-32-32l-96 .0049c-17.69 0-32 14.31-32 31.1S30.31 64.01 48 64.01z"/></svg>
                </span>
                <span class="icon_div" data-value="linethrough" id="linethrough_text">
                    <?xml version="1.0" ?><svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path d="M332.2 319.9c17.22 12.17 22.33 26.51 18.61 48.21c-3.031 17.59-10.88 29.34-24.72 36.99c-35.44 19.75-108.5 11.96-186-19.68c-16.34-6.686-35.03 1.156-41.72 17.53s1.188 35.05 17.53 41.71c31.75 12.93 95.69 35.37 157.6 35.37c29.62 0 58.81-5.156 83.72-18.96c30.81-17.09 50.44-45.46 56.72-82.11c3.998-23.27 2.168-42.58-3.488-59.05H332.2zM488 239.9l-176.5-.0309c-15.85-5.613-31.83-10.34-46.7-14.62c-85.47-24.62-110.9-39.05-103.7-81.33c2.5-14.53 10.16-25.96 22.72-34.03c20.47-13.15 64.06-23.84 155.4 .3438c17.09 4.531 34.59-5.654 39.13-22.74c4.531-17.09-5.656-34.59-22.75-39.12c-91.31-24.18-160.7-21.62-206.3 7.654C121.8 73.72 103.6 101.1 98.09 133.1C89.26 184.5 107.9 217.3 137.2 239.9L24 239.9c-13.25 0-24 10.75-24 23.1c0 13.25 10.75 23.1 24 23.1h464c13.25 0 24-10.75 24-23.1C512 250.7 501.3 239.9 488 239.9z"/></svg>
                </span>
            </div>
        </span>
        <span class="format_div">
            <label>Paragraph</label>
            <div class="container paragraph_container">
                <span class="icon_div" data-value="left" id="left_text">
                    <?xml version="1.0" ?><svg enable-background="new 0 0 32 32" height="32px" id="svg2" version="1.1" viewBox="0 0 32 32" width="32px" xml:space="preserve" xmlns="http://www.w3.org/2000/svg" xmlns:cc="http://creativecommons.org/ns#" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" xmlns:svg="http://www.w3.org/2000/svg"><g id="background"><rect fill="none" height="32" width="32"/></g><g id="text_x5F_align_x5F_left"><polygon points="2,6 2,4 30,4 30,6 2,6  "/><polygon points="2,14 2,12 30,12 30,14 2,14  "/><polygon points="2,22 2,20 30,20 30,22 2,22  "/><polygon points="2,10 2,8 22,8 22,10 2,10  "/><polygon points="2,18 2,16 22,16 22,18 2,18  "/><polygon points="2,26 2,24.001 22,24.001 22,26 2,26  "/></g></svg>
                </span>
                <span class="icon_div" data-value="center" id="center_text">
                    <?xml version="1.0" ?><svg enable-background="new 0 0 32 32" height="32px" id="svg2" version="1.1" viewBox="0 0 32 32" width="32px" xml:space="preserve" xmlns="http://www.w3.org/2000/svg" xmlns:cc="http://creativecommons.org/ns#" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" xmlns:svg="http://www.w3.org/2000/svg"><g id="background"><rect fill="none" height="32" width="32"/></g><g id="text_x5F_align_x5F_center"><polygon points="2,6 2,4 30,4 30,6 2,6  "/><polygon points="2,14 2,12 30,12 30,14 2,14  "/><polygon points="2,22 2,20 30,20 30,22 2,22  "/><polygon points="6,10 6,8 26,8 26,10 6,10  "/><polygon points="6,18 6,16 26,16 26,18 6,18  "/><polygon points="6,26 6,24 26,24 26,26 6,26  "/></g></svg>
                </span>
                <span class="icon_div" data-value="right" id="right_text">
                    <?xml version="1.0" ?><svg enable-background="new 0 0 32 32" height="32px" id="svg2" version="1.1" viewBox="0 0 32 32" width="32px" xml:space="preserve" xmlns="http://www.w3.org/2000/svg" xmlns:cc="http://creativecommons.org/ns#" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" xmlns:svg="http://www.w3.org/2000/svg"><g id="background"><rect fill="none" height="32" width="32"/></g><g id="text_x5F_align_x5F_right"><polygon points="2,6 2,4 30,4 30,6 2,6  "/><polygon points="2,14 2,12 30,12 30,14 2,14  "/><polygon points="2,22 2,20 30,20 30,22 2,22  "/><polygon points="10,10 10,8 30,8 30,10 10,10  "/><polygon points="10,18 10,16 30,16 30,18 10,18  "/><polygon points="10,26 10,24.001 30,24.001 30,26 10,26  "/></g></svg>
                </span>
            </div>
        </span>
        <span class="format_div">
            <label>Tracking</label>
            <div class="container tracking_container">
                <input type="range" class="tracking_text_input" min="-150" max="500">
            </div>
        </span>
        <span class="format_div">
            <label>Leading</label>
            <div class="container leading_container">
                <input type="range" class="leading_text_input" min="1" max="50">
            </div>
        </span>
    </div>
    
`;
//create font item
let formatted_item = text_config_sidebar.item({
  tab_name: "Format",
  tab_icon:
    '<?xml version="1.0" ?><svg height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M2.76142 14.001C2.54146 14.001 2.35815 13.9412 2.21151 13.8215C2.0705 13.6964 2 13.5414 2 13.3565C2 13.2477 2.03102 13.1118 2.09306 12.9486L6.01861 2.7107C6.1991 2.23755 6.53187 2.00098 7.01692 2.00098C7.47377 2.00098 7.79244 2.23483 7.97293 2.70254L11.9069 12.9486C11.969 13.1118 12 13.2477 12 13.3565C12 13.5414 11.9267 13.6964 11.78 13.8215C11.639 13.9412 11.4585 14.001 11.2386 14.001C10.8776 14.001 10.6294 13.8133 10.4941 13.4381L9.41117 10.5176H4.58037L3.50592 13.4381C3.37056 13.8133 3.12239 14.001 2.76142 14.001ZM5.0203 9.2695H8.9797L7.02538 3.90172H6.97462L5.0203 9.2695ZM12.7906 14.7299L18.2717 20.2109L22.4283 16.0543C23.1906 15.292 23.1913 14.0568 22.43 13.2955L19.706 10.5715C19.5655 10.431 19.4088 10.3164 19.2419 10.2278C18.5048 9.83644 17.5688 9.95168 16.9473 10.5732L12.7906 14.7299ZM14.7485 11.3578L13 13.1063V2.75554C13 2.53377 13.0649 2.35257 13.1947 2.21193C13.33 2.07129 13.5003 2.00098 13.7059 2.00098C13.9114 2.00098 14.0791 2.07129 14.2089 2.21193C14.3442 2.35257 14.4118 2.53377 14.4118 2.75554V6.82856H14.4442C14.7147 6.34175 15.0852 5.96041 15.5558 5.68455C16.0318 5.40868 16.5646 5.27075 17.1542 5.27075C18.2197 5.27075 19.0798 5.66832 19.7343 6.46345C20.3888 7.25858 20.716 8.31605 20.716 9.63586C20.716 9.81192 20.7102 9.9833 20.6987 10.15L20.4131 9.86444C20.0754 9.52672 19.6763 9.28815 19.2517 9.1486C19.1889 8.41701 18.9793 7.81946 18.6227 7.35595C18.19 6.7934 17.6004 6.51213 16.854 6.51213C16.1346 6.51213 15.545 6.80152 15.0852 7.38029C14.6308 7.95365 14.4037 8.70551 14.4037 9.63586C14.4037 10.3015 14.5186 10.8755 14.7485 11.3578ZM17.211 21.2715L11.73 15.7905L10.5727 16.9478C9.81042 17.7101 9.80965 18.9452 10.571 19.7066L13.2949 22.4305C13.6321 22.7677 14.0622 22.9554 14.5029 22.9937L14.5005 23.001H20.0019C20.4161 23.001 20.7519 22.6653 20.7519 22.251C20.7519 21.8368 20.4161 21.501 20.0019 21.501H16.9815L17.211 21.2715Z" /></svg>',
  template: formatted_item_template,
});

let formatted_container_items = formatted_item.querySelectorAll(
  ".formatted_container .icon_div"
);
formatted_container_items.forEach((item) => {
  item.addEventListener("click", (e) => {
    let target = e.currentTarget;
    let target_value = target.dataset.value || null;

    if (target && target_value) {
      let active_item = canvas.getActiveObject();

      //check if canvas item is selected
      if (!active_item || active_item == undefined || active_item == null)
        return;

      //check if selected item is text
      if (
        active_item.isType("i-text") ||
        active_item.isType("text") ||
        active_item.isType("textbox")
      ) {
        //set input color to selected text elementt
        // handlers.forEach(handler => {
        //     colorStops.push({
        //         offset: (handler.position / 100),
        //         color: handler.color
        //     })
        //     // active_item.fill.addColorStop({
        //     //     offset: (handler.position / 100),
        //     //     color: handler.color
        //     // })
        // });

        if (target_value == "bold") {
          if (!target.classList.contains("icon_div_active")) {
            active_item.set("fontWeight", target_value).setCoords();
            target.classList.add("icon_div_active");
          } else {
            active_item.set("fontWeight", "normal").setCoords();
            target.classList.remove("icon_div_active");
          }
        } else if (target_value == "italic") {
          if (!target.classList.contains("icon_div_active")) {
            active_item.set("fontStyle", target_value).setCoords();
            target.classList.add("icon_div_active");
          } else {
            active_item.set("fontStyle", "normal").setCoords();
            target.classList.remove("icon_div_active");
          }
        } else if (target_value == "underline") {
          if (!target.classList.contains("icon_div_active")) {
            active_item.set("underline", target_value).setCoords();
            target.classList.add("icon_div_active");
          } else {
            active_item.set("underline", false).setCoords();
            target.classList.remove("icon_div_active");
          }
        } else if (target_value == "linethrough") {
          if (!target.classList.contains("icon_div_active")) {
            active_item.set("linethrough", target_value).setCoords();
            target.classList.add("icon_div_active");
          } else {
            active_item.set("linethrough", false).setCoords();
            target.classList.remove("icon_div_active");
          }
        }
        canvas.requestRenderAll();
      }
    }
  });
});

let paragraph_container_items = formatted_item.querySelectorAll(
  ".paragraph_container .icon_div"
);
paragraph_container_items.forEach((item) => {
  item.addEventListener("click", (e) => {
    let target = e.currentTarget;
    let target_value = target.dataset.value || null;

    if (target && target_value) {
      let active_item = canvas.getActiveObject();

      //check if canvas item is selected
      if (!active_item || active_item == undefined || active_item == null)
        return;

      //check if selected item is text
      if (
        active_item.isType("i-text") ||
        active_item.isType("text") ||
        active_item.isType("textbox")
      ) {
        //set input color to selected text elementt
        // handlers.forEach(handler => {
        //     colorStops.push({
        //         offset: (handler.position / 100),
        //         color: handler.color
        //     })
        //     // active_item.fill.addColorStop({
        //     //     offset: (handler.position / 100),
        //     //     color: handler.color
        //     // })
        // });

        //remove active class
        paragraph_container_items.forEach((item) => {
          item.classList.remove("icon_div_active");
        });

        if (target_value == "left") {
          if (!target.classList.contains("icon_div_active")) {
            active_item.set("textAlign", target_value).setCoords();
            target.classList.add("icon_div_active");
          } else {
            target.classList.remove("icon_div_active");
          }
        } else if (target_value == "center") {
          if (!target.classList.contains("icon_div_active")) {
            active_item.set("textAlign", target_value).setCoords();
            target.classList.add("icon_div_active");
          } else {
            target.classList.remove("icon_div_active");
          }
        } else if (target_value == "right") {
          if (!target.classList.contains("icon_div_active")) {
            active_item.set("textAlign", target_value).setCoords();
            target.classList.add("icon_div_active");
          } else {
            target.classList.remove("icon_div_active");
          }
        }
        canvas.requestRenderAll();
      }
    }
  });
});

let tracking_text_input = formatted_item.querySelector(".tracking_text_input");
tracking_text_input.addEventListener("input", (e) => {
  let active_item = canvas.getActiveObject();

  //check if canvas item is selected
  if (!active_item || active_item == undefined || active_item == null) return;

  //check if selected item is text
  if (
    active_item.isType("i-text") ||
    active_item.isType("text") ||
    active_item.isType("textbox")
  ) {
    active_item.set("charSpacing", e.target.value).setCoords();

    canvas.requestRenderAll();
  }
});

let leading_text_input = formatted_item.querySelector(".leading_text_input");
leading_text_input.addEventListener("input", (e) => {
  let active_item = canvas.getActiveObject();

  //check if canvas item is selected
  if (!active_item || active_item == undefined || active_item == null) return;

  //check if selected item is text
  if (
    active_item.isType("i-text") ||
    active_item.isType("text") ||
    active_item.isType("textbox")
  ) {
    active_item.set("lineHeight", +e.target.value / 20).setCoords();

    canvas.requestRenderAll();
  }
});

function setCurrentFormatValues(element) {
  //set current tracking to input
  tracking_text_input.value = `${element.charSpacing}`;

  //set current leading to input
  leading_text_input.value = `${element.lineHeight}`;

  //set current paragraph to input
  //remove active class
  paragraph_container_items.forEach((item) => {
    item.classList.remove("icon_div_active");
  });
  formatted_item.querySelector(`#${element.textAlign}_text`).click();

  //set current paragraph to input
  //remove active class
  formatted_container_items.forEach((item) => {
    item.classList.remove("icon_div_active");
  });

  if (element.fontWeight == "bold") {
    formatted_item.querySelector(`#bold_text`).click();
  }
  if (element.fontStyle == "italic") {
    formatted_item.querySelector(`#italic_text`).click();
  }
  if (element.underline == "underline") {
    formatted_item.querySelector(`#underline_text`).click();
  }
  if (element.linethrough == "linethrough") {
    formatted_item.querySelector(`#linethrough_text`).click();
  }
}

//FIT TO CANVAS ITEM
// let fit_image_item = text_config_sidebar.item({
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

//SELECTED OBJECT EVENT LISTENER
async function selectedObjectEvent() {
  let active_item = canvas.getActiveObject();
  if (active_item) {
    if (
      active_item.type == "i-text" ||
      active_item.type == "text" ||
      active_item.type == "textbox"
    ) {
      setCurrentColorValues(active_item);
      setCurrentShadowValues(active_item);
      setCurrentGradientValues(active_item);
      setCurrentFontValues(active_item);
      setCurrentFormatValues(active_item);
      text_config_sidebar.show();
    } else {
      text_config_sidebar.hide();
    }
  } else {
    text_config_sidebar.hide();
  }
}
//DESELECTED OBJECT EVENT LISTENER
async function deselectedObjectEvent() {
  text_config_sidebar.hide();
}
canvas.on("mouse:down", (e) => {
  if (!e.target) return;
  if (!e.target instanceof fabric.Text) return;
  selectedObjectEvent(e);
});
// fabric.Text.prototype.on('selected', selectedObjectEvent)
fabric.Text.prototype.on("deselected", deselectedObjectEvent);
