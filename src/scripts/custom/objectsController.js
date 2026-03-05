//CREATE CONTROLLER PANEL THAT WILL BE USED TO DUPPLICATE OBJECTS AND DELETE OBJECTS
import { iPanel } from "./iPanel";
import { alert, confirm, prompt, beep } from './dialogs'

// var controllerPanel = document.createElement("div");
// controllerPanel.classList.add("controllerPanel");
// controllerPanel.style.position = "absolute";
// controllerPanel.style.zIndex = "2";
var controllerPanel = document.querySelector('.controllersPanel')
controllerPanel.innerHTML = `
    <div class="controllerPanelContainer">
      
    </div>
  `;
// document.body.appendChild(controllerPanel);

function renderControllerPanelOnCanvas(target) {

  controllerPanel.style.display = 'block'

  const canvasPos = canvas._offset

  let window_width = window.innerWidth
  let window_height = window.innerHeight

  let canvas_width = +canvas.width
  let canvas_height = +canvas.height
  var canvas_container = document.querySelector(".canvas-container");
  let canvas_container_width = canvas_container.getBoundingClientRect().width
  let canvas_container_height = canvas_container.getBoundingClientRect().height

  fabric.Canvas.prototype.getAbsoluteCoords = function(object) {
    return {
      left: this._offset.left + (object.left / (canvas_width / canvas_container_width)),
      top: (object.top / (canvas_height / canvas_container_height))
    };
  }

  function positionPanel(obj) {
    var absCoords = canvas.getAbsoluteCoords(obj);
    // var absCoords = obj.getBoundingRect();
    // console.log(absCoords, obj.getBoundingRect())

    //IF OBJ TOP POSITION IS EXCEEDING THE CANVAS TOP POSITION THEN PLACE CONTROLLER TO THE OBJ BOTTOM


    //SET THE ABSOLUTE POSITION OF THE OBJECT ACCORDING TO THE CANVAS SIZE AND WINDOW SIZE
    let calWidth = ()=>{
      if(window_width < canvas_width){
        return canvas_width - window_width
      }else{
        return window_width - canvas_width
      }
    }

    // console.log(calWidth(), 'calWidth')
    let setTop = absCoords.top + 3
    let setLeft = absCoords.left - 30

    // console.log(fabric.Object.prototype.controls, 'Controls')

  

    // if(setTop < canvasPos.top){
    //   setTop = canvasPos.top
    // }
    // if(setLeft < canvasPos.left){
    //   setLeft = canvasPos.left
    // }
    

    controllerPanel.style.left = (setLeft) + 'px';
    controllerPanel.style.top = (setTop) + 'px';


  }

  let controllerPanelContainer = controllerPanel.querySelector('.controllerPanelContainer')
    
  //APPEND FUNCTIONALITY BUTTONS TO CONTROLLER PANEL
  controllerPanelContainer.innerHTML = duplicate_item + delete_item

  //IF THE OBJECT IS IMAGE THEN ADD FIT TO CANVAS FUNCTIONALITY
  if(target.type === 'image'){
    controllerPanelContainer.innerHTML += fit_to_canvas_item
    fitActiveObjectToCanvas();
  }



  duplicateActiveObject();
  deleteActiveObject();

  //FOR OBJECT SETTINGS ICON AT THE END
  controllerPanelContainer.insertAdjacentHTML('beforeend', object_settings_item)
  openObjectSettingsPanel();

  // img.on('moving', function() { positionBtn(img) });
  // img.on('scaling', function() { positionBtn(img) });
  // positionBtn(img);

  const activeObject = canvas.getActiveObject();
  activeObject?.on('moving', function() { positionPanel(activeObject) });
  activeObject?.on('scaling', function() { positionPanel(activeObject) });
  activeObject && positionPanel(activeObject);

}

function renderControllerPanelOnTopOfCanvas(target) {

    //IF THE CANVAS IS IN GROUP MODE THEN RETURN. THE PROPERTY IS COMING FROM EDITBLEGROUP JS FILE
    if (canvas.inGroupMode) return;

    controllerPanel.style.display = 'block'

    let canvas_container = document.querySelector('.canvas-container')
    let canvas_container_offset = canvas_container.getBoundingClientRect(true)

    let controllerPanelContainer = controllerPanel.querySelector('.controllerPanelContainer')
    
    //APPEND FUNCTIONALITY BUTTONS TO CONTROLLER PANEL
    controllerPanelContainer.innerHTML = duplicate_item + delete_item

    //IF THE OBJECT IS IMAGE THEN ADD FIT TO CANVAS FUNCTIONALITY
    if(target.type === 'image'){
      controllerPanelContainer.innerHTML += fit_to_canvas_item
      fitActiveObjectToCanvas();
    }



    duplicateActiveObject();
    deleteActiveObject();

    //FOR OBJECT SETTINGS ICON AT THE END
    controllerPanelContainer.insertAdjacentHTML('beforeend', object_settings_item)
    openObjectSettingsPanel();


    controllerPanel.style.left = canvas_container.offsetLeft + 'px';
    controllerPanel.style.top = canvas_container.offsetTop - 30 + 'px';

}

//DELETE ITEM HTML
let delete_item = `<div class="controllerPanelItem" id="delete-object" title="Delete">
<i class="mdi mdi-delete-outline"></i>
</div>`

//FUNCTION TO DELETE ACTIVE OBJECT
function deleteActiveObject(){
  let delete_object = document.getElementById('delete-object')
  delete_object.addEventListener('click', ()=> {
     canvas.remove(canvas.getActiveObject()) 
     controllerPanel.style.display = 'none'
  })
}

//DUPLICATE ITEM HTML
let duplicate_item = `<div class="controllerPanelItem" id="duplicate-object" title="Duplicate">
<i class="mdi mdi-content-duplicate"></i>
</div>`

//FUNCTION TO DUPLICATE ACTIVE OBJECT
function duplicateActiveObject(){
  let duplicate_object = document.getElementById('duplicate-object')
  duplicate_object.addEventListener('click', ()=> {
     let target = canvas.getActiveObject()
     target.clone(function(cloned) {
      cloned.left += 10;
      cloned.top += 10;
      canvas.add(cloned);
    }, ['clipData', 'maxTextChars', 'isEditable']); //clone data property to include in the cloned object
     controllerPanel.style.display = 'none'
  })
}

//FIT TO CANVAS FOR IMAGE OBJECT ONLY ITEM HTML
let fit_to_canvas_item = `<div class="controllerPanelItem" id="fit-to-canvas" title="Fit to canvas">
<i class="mdi mdi-crop-free"></i>
</div>`

//FUNCTION TO FIT ACTIVE OBJECT TO CANVAS
function fitActiveObjectToCanvas(){
  let fit_to_canvas = document.getElementById('fit-to-canvas')
  fit_to_canvas.addEventListener('click', ()=> {
    let target = canvas.getActiveObject()
    target.scaleToWidth(canvas.width)
    target.scaleToHeight(canvas.height)
     canvas.centerObject(target)
    canvas.renderAll()
    controllerPanel.style.display = 'none'
  })
}

//OBJECT SETTINGS PANEL ITEM HTML
let object_settings_item = `<div class="controllerPanelItem" id="object-settings" title="Object settings">
<i class="mdi mdi-cog"></i>
</div>`


//OBJECT SETTINGS PANEL
var object_settings_panel = new iPanel("object_settings");
object_settings_panel.template = `
        <div class="object_settings_panel">
            <hr>
            <div class="settings-items">
                                
            </div>
        </div>
        `;

var save_Load = 0;
var object_settings_panel_container = object_settings_panel.selector;

async function object_settings_func(event) {

    // SETTINGS PROPERTIES  
  let settings_items = [{
    name: 'selectable',
    title: 'Selectable',
    description: 'If checked, the object can be selected',
    htmlTag: 'checkbox',
    default: true
  },
  {
    name: 'lockMovementX',
    title: 'Lock Movement X',
    description: 'If checked, the object cannot be moved on the X axis',
    htmlTag: 'checkbox',
    default: false
  },
  {
    name: 'lockMovementY',
    title: 'Lock Movement Y',
    description: 'If checked, the object cannot be moved on the Y axis',
    htmlTag: 'checkbox',
    default: false
  },
  {
    name: 'perPixelTargetFind',
    title: 'Per Pixel Target Find',
    description: 'If checked, the object can be selected by clicking on any part of the object',
    htmlTag: 'checkbox',
    default: false
  }, {
    name: 'originX',
    title: 'Origin X',
    description: 'The origin of the object on the X axis',
    htmlTag: 'select',
    default: 'left',
    options: ['left', 'center', 'right']
  },
  {
    name: 'originY',
    title: 'Origin Y',
    description: 'The origin of the object on the Y axis',
    htmlTag: 'select',
    default: 'top',
    options: ['top', 'center', 'bottom']
  },
  {
    name: 'maxTextChars',
    title: 'Max Text Chars',
    description: 'The maximum number of characters that can be entered in the text object',
    htmlTag: 'number',
    default: 1000
  },
  {
    name: 'opacity',
    title: 'Opacity',
    description: 'The opacity of the object',
    htmlTag: 'number',
    default: 1
  },
  {
    name: 'flipX',
    title: 'Flip X',
    description: 'If checked, the object will be flipped on the X axis',
    htmlTag: 'checkbox',
    default: false
  },
  {
    name: 'flipY',
    title: 'Flip Y',
    description: 'If checked, the object will be flipped on the Y axis',
    htmlTag: 'checkbox',
    default: false
  },
  {
    name: 'visible',
    title: 'Visible',
    description: 'If checked, the object will be visible',
    htmlTag: 'checkbox',
    default: true
  }]


  //POPULATE SETTINGS ITEMS TO THE OBJECT SETTINGS PANEL WITH CHECKBOXES
  async function populateSettingsItems(selector){
    console.log('populateSettingsItems')
    let settings_items_container = selector.querySelector('.settings-items')
    // settings_items.forEach(item => {
    //   settings_items_container.innerHTML += `
    //   <div class="settings-item">
    //     <input type="checkbox" id="${item}" name="${item}">
    //     <label for="${item}">${item}</label>
    //   </div>
    //   `
    // })

    settings_items.forEach(item => {
      if(item.htmlTag === 'checkbox'){
        settings_items_container.innerHTML += `
        <div class="settings-item">
          <label for="${item.name}">${item.title}</label>
          <input type="checkbox" id="${item.name}" name="${item.name}">
        </div>
        `
      }
      if(item.htmlTag === 'number'){
        settings_items_container.innerHTML += `
        <div class="settings-item">
          <label for="${item.name}">${item.title}</label>
          <input type="number" id="${item.name}" name="${item.name}">
        </div>
        `
      }
      if(item.htmlTag === 'select'){
        settings_items_container.innerHTML += `
        <div class="settings-item">
          <label for="${item.name}">${item.title}</label>
          <select id="${item.name}" name="${item.name}">
            ${item.options.map(option => `<option value="${option}">${option}</option>`).join('')}
          </select>
        </div>
        `
      }
      if(item.htmlTag === 'color'){
        settings_items_container.innerHTML += `
        <div class="settings-item">
          <label for="${item.name}">${item.title}</label>
          <input type="color" id="${item.name}" name="${item.name}">
        </div>
        `
      }
    })

  }

  //APPLY SETTINGS TO THE ACTIVE OBJECT IF INPUT IS CHECKED
  async function applySettings(selector){
    let settings_items_container = selector.querySelector('.settings-items')
    settings_items.forEach(item => {
      // let input = selector.querySelector(`#${item}`)
      // input.addEventListener('change', (e)=>{
      //   let target = canvas.getActiveObject()
      //   if(e.target.checked){
      //     target.set(item, true).setCoords();
      //   }else{
      //     target.set(item, false).setCoords();
      //   }
      //   canvas.renderAll()
      // })
      let input = selector.querySelector(`#${item.name}`)
      if(item.htmlTag === 'checkbox'){
        input.addEventListener('change', (e)=>{
          let target = canvas.getActiveObject()
          if(e.target.checked){
            target.set(item.name, true).setCoords();
          }else{
            target.set(item.name, false).setCoords();
          }
          canvas.renderAll()
        })
      }
      if(item.htmlTag === 'number'){
        input.addEventListener('change', (e)=>{
          let target = canvas.getActiveObject()
          target.set(item.name, e.target.value).setCoords();
          canvas.renderAll()
        })
      }
      if(item.htmlTag === 'select'){
        input.addEventListener('change', (e)=>{
          let target = canvas.getActiveObject()
          target.set(item.name, e.target.value).setCoords();
          canvas.renderAll()
        })
      }
      if(item.htmlTag === 'color'){
        input.addEventListener('change', (e)=>{
          let target = canvas.getActiveObject()
          target.set(item.name, e.target.value).setCoords();
          canvas.renderAll()
        })
      }


    })
  }

  //SET ACTIVE OBJECT SETTINGS TO THE OBJECT SETTINGS PANEL
  async function setObjectSettings(selector){
    let target = canvas.getActiveObject()
    settings_items.forEach(item => {
      // let input = selector.querySelector(`#${item}`)
      // input.checked = target[item]
      let input = selector.querySelector(`#${item.name}`)
      if(item.htmlTag === 'checkbox'){
        input.checked = target[item.name]
      }
      if(item.htmlTag === 'number'){
        input.value = target[item.name]
      }
      if(item.htmlTag === 'select'){
        input.value = target[item.name]
      }
      if(item.htmlTag === 'color'){
        input.value = target[item.name]
      }

    })
  }

  
  if (save_Load == 0) {
    object_settings_panel.init({
      tab_name: "Object Settings",
      panel_icon: '<i  class="mdi mdi-cog"></i>',
    });
    object_settings_panel_container = object_settings_panel.selector;
    object_settings_panel.show();
    save_Load = 1;
    await populateSettingsItems(object_settings_panel_container)
    await applySettings(object_settings_panel_container)
    // openProjectFromClientStorage(object_settings_panel_container);
    // createProject(object_settings_panel_container);
  } else {
    // let format = object_settings_panel_container.querySelector('.new_container').textContent
    // console.log(format);
    object_settings_panel.show();
  }

  setObjectSettings(object_settings_panel_container)

}

//FUNCTION TO OPEN OBJECT SETTINGS PANEL
function openObjectSettingsPanel(){
  let object_settings = document.getElementById('object-settings')
  object_settings.addEventListener("click", object_settings_func);
}
window.object_settings_func = object_settings_func;


// canvas?.on('mouse:up', function(e) {
//   // console.log(e.target, 'selected');
//   // e.target && e.target.selectable && renderControllerPanelOnTopOfCanvas(e.target);
//   e.target && e.target.selectable && renderControllerPanelOnCanvas(e.target);
//   !e.target && ( controllerPanel.style.display = 'none')
// });

// renderControllerPanelOnCanvas();