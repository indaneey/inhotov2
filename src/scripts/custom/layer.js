//Layer menu
import "../hammer.min";
import { alert, confirm, prompt, beep } from "./dialogs";

//----------------- Layers List------------------>>

if (app == "main") {
  var layersContainer = document.querySelector(".layersContainer");
  var layerIcon = document.querySelector("#layerIcon");
  let layerListContainer = layersContainer.querySelector(".layerlistContainer");

  layerIcon.addEventListener("click", layerList);

  function layerList(event, slideanimation) {
    layerListContainer.innerHTML = "";
    var layerIndex = 0;

    if (canvas.getObjects()?.length == 0) return;

    canvas.forEachObject((item) => {
      // console.log(item.type)

      //check if item is lock
      let active_lock =
        item?.selectable == true ? "fas fa-lock-open" : "fas fa-lock";

      //check if item is lock
      let active_visible = item?.visible == true ? "#cfcfcf" : "gray";

      if (item.type == "image") {
        // console.log(item.toDataURL(), layerIndex)
        layerListContainer.innerHTML += `
                    <div index="${layerIndex}" class="layerlist layerlist_item">
                        <span index="${layerIndex}" class="layerhide" style="color: ${active_visible}"><i index="${layerIndex}"   class="fas fa-eye"></i></span>
                        <span index="${layerIndex}" class="layerthumbnail"><img  index="${layerIndex}" style="width: 80%; height: 80%;" src="${item
          .getElement()
          .getAttribute("src")}" alt=""></span>
                        <span index="${layerIndex}" class="layername">Image</span>
                        <span  index="${layerIndex}" class="layermenu"><i  index="${layerIndex}"  class="fas fa-ellipsis-v"></i></span>
                        <span  index="${layerIndex}" class="layerlock"><i  index="${layerIndex}"  class="${active_lock}"></i></span>
                        <span  index="${layerIndex}" class="layerdrag handle"><i  index="${layerIndex}"  class="mdi mdi-drag-vertical handle"></i></span>
                    </div>
                `;
      } else if (item.type == "i-text" || item.type == "textbox") {
        //console.log(item)
        var sliceText =
          item.text.trim().length <= 16
            ? item.text
            : `${item.text.slice(0, 14)}...`;
        //console.log(sliceText)
        layerListContainer.innerHTML += `
                    <div  index="${layerIndex}" class="layerlist layerlist_item">
                        <span  index="${layerIndex}" class="layerhide" style="color: ${active_visible}"><i  index="${layerIndex}"  class="fas fa-eye"></i></span>
                        <span  index="${layerIndex}" class="layerthumbnail"><i  index="${layerIndex}" class="mdi mdi-format-text"></i></span>
                        <span  index="${layerIndex}" class="layername">${sliceText}</span>
                        <span  index="${layerIndex}" class="layermenu"><i  index="${layerIndex}"  class="fas fa-ellipsis-v"></i></span>
                        <span  index="${layerIndex}" class="layerlock"><i  index="${layerIndex}"  class="${active_lock}"></i></span>
                        <span  index="${layerIndex}" class="layerdrag handle"><i  index="${layerIndex}"  class="mdi mdi-drag-vertical handle"></i></span>
                    </div>
                `;
      } else if (item.type == "group") {
        // convert group to svg
        var svg = item.toDataURL();

        // convert group to image
        // var image_icon = item.toDataURL()
        // console.log(image_icon)

        // console.log(svg)
        //create a svg element
        var svgElement = document.createElement("svg");
        svgElement.innerHTML = svg;

        //get first child of svg
        var firstChild = svgElement.firstElementChild;
        //get transform matrix of first child and chnage the translate to 0,0
        var transform = firstChild?.getAttribute("transform");
        var translate = transform?.slice(7, transform.length - 1).split(",");
        var transform_data = translate && translate[0]?.split(" ");
        // console.log(transform_data)
        let scaleX = transform_data && transform_data[0];
        let skewY = transform_data && transform_data[1];
        let skewX = transform_data && transform_data[2];
        let scaleY = transform_data && transform_data[3];
        let translateX = transform_data && transform_data[4];
        let translateY = transform_data && transform_data[5];

        //convert scaleX and scaleY to pixel
        // var scaleX_pixel = scaleX * 100
        // var scaleY_pixel = scaleY * 100
        // let total_scale = scaleX_pixel + scaleY_pixel
        // console.log(total_scale)

        //if

        //change the transform matrix
        firstChild?.setAttribute(
          "transform",
          `matrix(${scaleX > 2.7 ? scaleX / 2 : scaleX},${skewY},${skewX},${
            scaleY > 2.7 ? scaleY / 2 : scaleY
          },180,180)`
        );

        layerListContainer.innerHTML += `
                    <div  index="${layerIndex}" class="layerlist layerlist_item">
                        <span  index="${layerIndex}" class="layerhide" style="color: ${active_visible}"><i  index="${layerIndex}"  class="fas fa-eye"></i></span>
                        <span  index="${layerIndex}" class="layerthumbnail"><svg  index="${layerIndex}" style="width: 100%; height: 100%" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 350">${svgElement.innerHTML}</svg></span>
                        <span  index="${layerIndex}" class="layername">Shape</span>
                        <span  index="${layerIndex}" class="layermenu"><i  index="${layerIndex}"  class="fas fa-ellipsis-v"></i></span>
                        <span  index="${layerIndex}" class="layerlock"><i  index="${layerIndex}"  class="${active_lock}"></i></span>
                        <span  index="${layerIndex}" class="layerdrag handle"><i  index="${layerIndex}"  class="mdi mdi-drag-vertical handle"></i></span>
                    </div>
                `;
      } else if (
        item.isType("rect") ||
        item.isType("circle") ||
        item.isType("line") ||
        item.isType("ellipse") ||
        item.isType("polygon") ||
        item.isType("triangle") ||
        item.isType("path")
      ) {
        // convert group to svg
        // var svg = item.toSVG()
        var imgURL = item.toDataURL();

        layerListContainer.innerHTML += `
                    <div  index="${layerIndex}" class="layerlist layerlist_item">
                        <span  index="${layerIndex}" class="layerhide" style="color: ${active_visible}"><i index="${layerIndex}"   class="fas fa-eye"></i></span>
                        <span  index="${layerIndex}" class="layerthumbnail"><img  index="${layerIndex}" style="width: 80%; height: 80%;" src="${imgURL}" alt=""></span>
                        <span  index="${layerIndex}" class="layername">Image</span>
                        <span  index="${layerIndex}" class="layermenu"><i  index="${layerIndex}"  class="fas fa-ellipsis-v"></i></span>
                        <span  index="${layerIndex}" class="layerlock"><i  index="${layerIndex}"  class="${active_lock}"></i></span>
                        <span  index="${layerIndex}" class="layerdrag handle"><i  index="${layerIndex}"  class="mdi mdi-drag-vertical handle"></i></span>
                    </div>
                `;
        // console.log(svg)
        //create a svg element
        // var svgElement = document.createElement('svg')
        // svgElement.innerHTML = svg

        // //get first child of svg
        // var firstChild = svgElement.firstElementChild
        // //get transform matrix of first child and chnage the translate to 0,0
        // var transform = firstChild.getAttribute('transform')
        // var translate = transform.slice(7,transform.length-1).split(',')
        // var transform_data = translate[0].split(' ')
        // // console.log(transform_data)
        // let scaleX = transform_data[0]
        // let skewY = transform_data[1]
        // let skewX = transform_data[2]
        // let scaleY = transform_data[3]
        // let translateX = transform_data[4]
        // let translateY = transform_data[5]

        //convert scaleX and scaleY to pixel
        // var scaleX_pixel = scaleX * 100
        // var scaleY_pixel = scaleY * 100
        // let total_scale = scaleX_pixel + scaleY_pixel
        // console.log(total_scale)

        //if

        //change the transform matrix
        // firstChild.setAttribute('transform', `matrix(${scaleX > 2.7 ? scaleX / 2 : scaleX},${skewY},${skewX},${scaleY > 2.7 ? scaleY / 2 : scaleY},180,180)`)

        // layersContainer.innerHTML += `
        //     <div  index="${layerIndex}" class="layerlist layerlist_item">
        //         <span  index="${layerIndex}" class="layerhide" style="color: ${active_visible}"><i  index="${layerIndex}"  class="fas fa-eye"></i></span>
        //         <span  index="${layerIndex}" class="layerthumbnail"><svg  index="${layerIndex}" style="width: 100%; height: 100%" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 350">${svgElement.innerHTML}</svg></span>
        //         <span  index="${layerIndex}" class="layername">${item.type}</span>
        //         <span  index="${layerIndex}" class="layermenu"><i  index="${layerIndex}"  class="fas fa-ellipsis-v"></i></span>
        //         <span  index="${layerIndex}" class="layerlock"><i  index="${layerIndex}"  class="${active_lock}"></i></span>
        //         <span  index="${layerIndex}" class="layerdrag"><i  index="${layerIndex}"  class="mdi mdi-drag-vertical"></i></span>
        //     </div>
        // `
      } else {
        let image = item.toDataURL();
        layerListContainer.innerHTML += `
                    <div  index="${layerIndex}" class="layerlist layerlist_item">
                        <span  index="${layerIndex}" class="layerhide" style="color: ${active_visible}"><i  index="${layerIndex}"  class="fas fa-eye
                        "></i></span>
                        <span  index="${layerIndex}" class="layerthumbnail"><img  index="${layerIndex}" style="width: 80%; height: 80%;" src="${image}" alt=""></span>
                        <span  index="${layerIndex}" class="layername">Other</span>
                        <span  index="${layerIndex}" class="layermenu"><i  index="${layerIndex}"  class="fas fa-ellipsis-v"></i></span>
                        <span  index="${layerIndex}" class="layerlock"><i  index="${layerIndex}"  class="${active_lock}"></i></span>
                        <span  index="${layerIndex}" class="layerdrag handle"><i  index="${layerIndex}"  class="mdi mdi-drag-vertical handle"></i></span>
                    </div>
                `;
      }
      layerIndex++;
    });
    var children = layerListContainer.children;
    var i = children.length - 1;
    for (; i--; ) {
      layerListContainer.appendChild(children[i]);
    }

    if (slideanimation == undefined) {
      layersContainer.classList.toggle("slideanimation");
    }

    //append to layersContainer
    layersContainer.appendChild(layerMenu);

    //close layer menu
    if (layerMenuActive) {
      layerMenu.style.display = "none";
      layerMenuActive = false;
    }

    //for click of list element
    let layerlist_item_all = document.querySelectorAll(".layerlist_item");
    layerlist_item_all.forEach((item) => {
      item.addEventListener("click", (e) => {
        let element = e.currentTarget;
        if (canvas.item(+element.getAttribute("index")).selectable) {
          canvas.setActiveObject(canvas.item(+element.getAttribute("index")));
          canvas.renderAll();
        }
      });
    });

    //for click of hide element
    let layerhide_all = document.querySelectorAll(".layerhide");
    layerhide_all.forEach((item) => {
      item.addEventListener("click", (e) => {
        let element = e.currentTarget;
        let active_item = canvas.item(+element.getAttribute("index"));

        //set canvas item to hide
        if (active_item.visible) {
          canvas.item(+element.getAttribute("index")).visible = false;
          element.style.color = "gray";
          // console.log(element)
        } else {
          canvas.item(+element.getAttribute("index")).visible = true;
          element.style.color = "#cfcfcf";
          // console.log(element)
        }

        //free selected item
        // canvas.setActiveObject(null)

        canvas.renderAll();
      });
    });

    //for click of hide element
    let layerlock_all = document.querySelectorAll(".layerlock");
    layerlock_all.forEach((item) => {
      item.addEventListener("click", (e) => {
        let element = e.currentTarget;
        let active_item = canvas.item(+element.getAttribute("index"));

        //set canvas item to hide
        if (active_item.selectable) {
          canvas.item(+element.getAttribute("index")).selectable = false;
          element.innerHTML = `<i  index="${element.getAttribute(
            "index"
          )}"  class="fas fa-lock"></i>`;
          // console.log(element)
        } else {
          canvas.item(+element.getAttribute("index")).selectable = true;
          element.innerHTML = `<i  index="${element.getAttribute(
            "index"
          )}"  class="fas fa-lock-open"></i>`;
          // console.log(element)
        }

        //free selected item
        // canvas.setActiveObject(null)

        canvas.renderAll();
      });
    });
  }
  //HIDE LAYER CONTAINER WHEN CLICKED OUTSIDE
  document.addEventListener("click", (e) => {
    if (e.target.closest(".layersContainer") == null && e.target != layerIcon) {
      layersContainer.classList.remove("slideanimation");
    }
  });

  // layersContainer.addEventListener('click', selectElement);

  function selectElement(e) {
    var parentDiv;
    if (e.target.getAttribute("index")) {
      canvas.setActiveObject(canvas.item(e.target.getAttribute("index")));
      if (e.target.tagName != "DIV") {
        // console.log(e.target)
        if (e.target.parentElement.tagName != "DIV") {
          Array.from(layersContainer.children).forEach((f) => {
            f.classList.remove("layerclickedstyle");
          });
          e.target.parentElement.parentElement.classList.add(
            "layerclickedstyle"
          );
        } else {
          Array.from(layersContainer.children).forEach((f) => {
            f.classList.remove("layerclickedstyle");
          });
          e.target.parentElement.classList.add("layerclickedstyle");
          parentDiv = e.target.parentElement;
          //canvas.bringForward(canvas.item(parentDiv.getAttribute('index')))
          layerList("event", "slideanimation");
        }
      } else {
        Array.from(layersContainer.children).forEach((f) => {
          f.classList.remove("layerclickedstyle");
        });
        e.target.classList.add("layerclickedstyle");
      }
    }
    //console.log(canvas.getActiveObject())
  }

  //Drag layer-------------------
  layersContainer.addEventListener("dragstart", dragStartLayer);
  layersContainer.addEventListener("dragenter", dragEnterLayer);
  layersContainer.addEventListener("dragleave", dragLeaveLayer);
  layersContainer.addEventListener("drop", dragDropLayer);
  layersContainer.addEventListener("dragover", (e) => e.preventDefault());

  // var hammer = new Hammer(layersContainer);
  // hammer.on('swipe', (e)=>{
  //     console.log('Press', e)
  //     layersContainer.addEventListener('touchmove', touchMoveLayer)

  //     function touchMoveLayer(e){
  //         if(e.cancelable){
  //             e.preventDefault()
  //             e.stopPropagation()
  //         }
  //             e.preventDefault()
  //             var changeTouch = e.changedTouches[0];
  //             layerStart.style.left = `${changeTouch.clientX - 120}px`
  //             layerStart.style.top = `${changeTouch.clientY }px`
  //             layerStart.style.position = 'absolute'
  //             //console.log(changeTouch)

  //     }

  // })
  // hammer.on('doubletap', (e)=>{
  //     console.log('Press', e)
  //     layersContainer.addEventListener('touchstart', touchStartLayer)
  //     function touchStartLayer(e){
  //         console.log(e)
  //         if(e.cancelable){
  //             e.preventDefault()
  //             e.stopPropagation()
  //         }

  //             if(e.target.getAttribute('index')){

  //                 if(e.target.tagName != "DIV"){
  //                     // console.log(e.target)
  //                     if(e.target.parentElement.tagName != "DIV"){
  //                         layerStart = e.target.parentElement.parentElement
  //                         layerStart.classList.add('layerclickedstyle')
  //                         layerStart.classList.toggle('dragEnter')

  //                     }
  //                     else{
  //                         e.target.parentElement
  //                         layerStart = e.target.parentElement;
  //                         layerStart.classList.toggle('dragEnter')
  //                         //console.log("Layer Start")
  //                         layerStart.classList.add('layerclickedstyle')

  //                     }
  //                 }
  //                 else{
  //                         layerStart.classList.add('layerclickedstyle')
  //                         layerStart.classList.toggle('dragEnter')
  //                         layerStart = e.target

  //                 }

  //             }

  //     }

  //     layersContainer.addEventListener('touchend', touchDropLayer)

  //     function touchDropLayer(e){
  //         if(e.cancelable){
  //             e.preventDefault()
  //             e.stopPropagation()
  //         }
  //             var changedTouch = e.changedTouches[0];
  //             var elem = document.elementsFromPoint(changedTouch.clientX, changedTouch.clientY)
  //             //console.log(elem, "lets see")

  //                         layerDrop = elem[1]
  //                         //console.log('drop')
  //                         layerDrop.classList.toggle('dragEnter')
  //                         canvas.moveTo(canvas.item(layerStart.getAttribute('index')), layerDrop.getAttribute('index'))
  //                         //console.log(layerDrop, "Hello Guys")

  //             layerList('event', 'slideanimation')

  //     }
  // })
  layersContainer.removeEventListener("touchstart", TouchEvent);
  layersContainer.removeEventListener("touchstart", TouchEvent);

  /**
   * Initializes the dragula library with the given containers.
   *
   * @param {Array} containers - An array of containers to enable dragging between.
   */
  const drake = dragula([layerListContainer], {
    direction: "vertical",
    moves: function (el, container, handle) {
      return handle.classList.contains("handle");
    },
  });
  function initDragula(containers = []) {
    // const drake = dragula([sortFrom, sortTo, ...containers])

    drake.containers.push(...containers);

    //TRIGGER WHEN ITEM IS DRAGGED
    drake.on("drop", function (el, target, source, sibling) {
      // console.log(el, target, source, sibling)

      // let list_id = source.closest('.board-list').dataset.id
      // let id = el.dataset.id
      // let new_serial_number = Array.from(target.children).indexOf(sibling)
      // let new_list_id = target.closest('.board-list').dataset.id

      let elIndex = +el.getAttribute("index");
      let siblingIndex;
      if (sibling) {
        siblingIndex = sibling.getAttribute("index")
          ? sibling.getAttribute("index")
          : sibling.closest(".layerlist_item")?.getAttribute("index");
      } else siblingIndex = source.children[source.children.length - 2].getAttribute("index");
      if (!siblingIndex) return;

      canvas.moveTo(canvas.item(elIndex), siblingIndex);

      layerList("event", "slideanimation");
    });
  }

  initDragula();

  var layerStart;
  var layerEnter;
  var layerLeave;
  var layerDrop;

  function dragStartLayer(e) {
    if (e.target.getAttribute("index")) {
      if (e.target.tagName != "DIV") {
        // console.log(e.target)
        if (e.target.parentElement.tagName != "DIV") {
          layerStart = e.target.parentElement.parentElement;
          layerStart.classList.add("layerclickedstyle");
          layerStart.classList.toggle("dragEnter");
        } else {
          e.target.parentElement;
          layerStart = e.target.parentElement;
          layerStart.classList.toggle("dragEnter");
          //console.log("Layer Start")
          layerStart.classList.add("layerclickedstyle");
        }
      } else {
        layerStart.classList.add("layerclickedstyle");
        layerStart.classList.toggle("dragEnter");
        layerStart = e.target;
      }
    }
  }
  function dragEnterLayer(e) {
    if (e.target.getAttribute("index")) {
      if (e.target.tagName != "DIV") {
        // console.log(e.target)
        if (e.target.parentElement.tagName != "DIV") {
          layerEnter.classList.toggle("dragEnter");
          layerEnter = e.target.parentElement.parentElement;
        } else {
          e.target.parentElement;
          layerEnter = e.target.parentElement;
          layerEnter.classList.toggle("dragEnter");
          //console.log("Layer Enter")
        }
      } else {
        layerEnter.classList.toggle("dragEnter");
        layerEnter = e.target;
      }
    }
  }
  function dragLeaveLayer(e) {
    if (e.target.getAttribute("index")) {
      if (e.target.tagName != "DIV") {
        // console.log(e.target)
        if (e.target.parentElement.tagName != "DIV") {
          layerLeave.classList.toggle("dragEnter");
          layerLeave = e.target.parentElement.parentElement;
        } else {
          layerLeave = e.target.parentElement;
          layerLeave.classList.toggle("dragEnter");
          //console.log("Layer Leave")
        }
      } else {
        layerLeave = e.target;
        layerLeave.classList.toggle("dragEnter");
      }
    }
  }
  function dragDropLayer(e) {
    e.preventDefault();
    if (e.target.getAttribute("index")) {
      if (e.target.tagName != "DIV") {
        // console.log(e.target)
        if (e.target.parentElement.tagName != "DIV") {
          layerDrop = e.target.parentElement.parentElement;
          //console.log('drop')
          layerDrop.classList.toggle("dragEnter");
          canvas.moveTo(
            canvas.item(layerStart.getAttribute("index")),
            e.target.getAttribute("index")
          );
          //console.log(layerDrop, "Hello Guys")
        } else {
          layerDrop = e.target.parentElement;
          //console.log('drop')
          layerDrop.classList.toggle("dragEnter");
          canvas.moveTo(
            canvas.item(layerStart.getAttribute("index")),
            e.target.getAttribute("index")
          );
        }
      } else {
        layerDrop = e.target;
        //console.log('drop')
        layerDrop.classList.toggle("dragEnter");
        canvas.moveTo(
          canvas.item(layerStart.getAttribute("index")),
          e.target.getAttribute("index")
        );
      }
    }
    layerList("event", "slideanimation");
  }

  var timer;
  var touchDuration = 2000;

  //End Drag Layer________________>>

  //________________________________________________>>>

  //create layer menu container to add properties to layer
  var layerMenu = document.createElement("div");
  layerMenu.classList.add("layer_menu_container");
  layerMenu.style.display = "none";
  layerMenu.style.position = "absolute";
  layerMenu.style.top = "0";
  layerMenu.style.left = "0";
  layerMenu.style.zIndex = 30;

  let layerMenuActive = false;

  //Layer menu
  function layer_menu(e) {
    if (
      e.target.classList.contains("layermenu") ||
      e.target.classList.contains("fa-ellipsis-v")
    ) {
      // console.log(e.target)

      let index = e.target.getAttribute("index");
      let object = canvas.item(index);

      layerMenu.style.display = "block";
      layerMenu.style.top = e.clientY + "px";
      layerMenu.style.left = e.clientX - 80 + "px";
      layerMenu.setAttribute("index", index);
      layerMenu.setAttribute("object", object);
      layerMenu.innerHTML = `
                <div class="layer_menu_container_item">
                    <i class="fas fa-dot-circle"></i>
                    <span>Edit</span>
                </div>
                <div class="layer_menu_container_item">
                    <i class="fas fa-dot-circle"></i>
                    <span>Clipping Mask</span>
                </div>
                <div class="layer_menu_container_item">
                    <i class="fas fa-dot-circle"></i>
                    <span>Delete</span>
                </div>
            `;

      layerMenuActive = true;

      //item click event
      let layer_menu_container_item = layerMenu.querySelectorAll(
        ".layer_menu_container_item"
      );
      layer_menu_container_item.forEach((item) => {
        item.addEventListener("click", layer_menu_item_click);
      });
    } else if (e.currentTarget.contains(layerMenu)) {
      layerMenu.style.display = "none";
      layerMenuActive = false;
    }
  }
  //get layers menu
  layersContainer.addEventListener("click", layer_menu);

  //layer menu item click
  function layer_menu_item_click(e) {
    let index = layerMenu.getAttribute("index");
    let object = canvas.item(index);

    if (e.target.innerText == "Edit") {
      layerMenu.style.display = "none";
      layerMenuActive = false;
      // layerEdit(object)
    } else if (e.target.innerText == "Clipping Mask") {
      layerMenu.style.display = "none";
      layerMenuActive = false;
      layerClippingMask(object, index);
    } else if (e.target.innerText == "Delete") {
      layerMenu.style.display = "none";
      layerMenuActive = false;
      layerDelete(object, index);
    }
  }

  // //Clipping Mask __________________>>
  // let layerClippingMask = (object, index) => {

  //     //check if object is not text
  //     try{
  //         if(object.type != 'i-text'){
  //             let ClipObject = canvas.item(index-1)
  //             //check if clipObject is not text and its not a null or undefined
  //             if( ClipObject != null && ClipObject != undefined && ClipObject.type != 'i-text'){
  //                 //create clipping mask
  //                 let clippath = object

  //                 // ClipObject.set({
  //                 //     // originX: 'center',
  //                 //     // originY: 'center',
  //                 //     // left: ClipObject.left,
  //                 //     // top: ClipObject.top,
  //                 //     absolutePositioned: true,
  //                 // })

  //                 clippath.absolutePositionedActive = true;
  //                 // let groupID = ClipObject.clipPath.groupID
  //                 let groupID = "group_" + Math.floor(Math.random() * 10000)

  //                 let clippathData = {
  //                     id: groupID,
  //                     clipBody: ClipObject,
  //                     clipChild: clippath,
  //                     active: true
  //                 }
  //                 let clipObjectData = {
  //                     id: groupID,
  //                     clipBody: ClipObject,
  //                     clipChild: clippath,
  //                     active: true
  //                 }

  //                 clippath.clipData = clippathData
  //                 ClipObject.clipData = clipObjectData

  //                 //create moving event function
  //                 function movingClip({ e, transform, pointer }){
  //                     console.log(transform, "transform")
  //                     let propClippath = clippath.getBoundingRect(true)
  //                     let propClipObject = ClipObject.getBoundingRect(true)
  //                     let greaterLeft = Math.max(propClipObject.left, propClippath.left)
  //                     let lessLeft = Math.min(propClipObject.left, propClippath.left)
  //                     let leftPos = (greaterLeft - lessLeft) + lessLeft
  //                     let greaterTop = Math.max(propClipObject.top, propClippath.top)
  //                     let lessTop = Math.min(propClipObject.top, propClippath.top)
  //                     let topPos = (greaterTop - lessTop) + lessTop
  //                     let pathPosition = {x: leftPos, y: topPos }

  //                     //  only because they are absolutePositioned
  //                     if(!ClipObject.clipPath.absolutePositionedActive) {
  //                         canvas.renderAll();
  //                     }
  //                     else{
  //                         canvas.renderAll();
  //                     }
  //                 }

  //                 // clippath.on('moving', movingClip);
  //                 // ClipObject.on('moving', movingClip);

  //                 // clippath.on('scaling', () => {
  //                 //     ClipObject.clipPath.setPositionByOrigin(clippath.getCenterPoint(), 'center', 'center');
  //                 //     canvas.renderAll()
  //                 // });
  //                 // clippath.on('rotating', () => {
  //                 //     ClipObject.clipPath.set({ angle: clippath.angle });
  //                 // });
  //                 // // clippath.on('selected', () => {
  //                 // //     // abort();
  //                 // // });
  //                 // // clippath.on('deselected', () => {
  //                 // //     // scalar = 1;
  //                 // //     // animate()
  //                 // // });
  //                 // let absolute_position = false

  //                 ClipObject.clipPath = clippath

  //                 //remove clipping mask
  //                 // canvas.remove(clippath)

  //                 //change opacity of clippath to 0
  //                 clippath.set({
  //                     opacity: 0,
  //                     fill: '',
  //                     stroke: 'white',
  //                     strokeWidth: 5,
  //                     // strokeDashArray: [5, 5],
  //                     // strokeDashOffset: 0,
  //                     // strokeLineCap: 'round',
  //                     // strokeLineJoin: 'round'
  //                 }).setCoords()

  //                 //set clippath properties
  //                 clippath.set({
  //                     // originX: 'center',
  //                     // originY: 'center',
  //                     // left: 0,
  //                     // top: 0,
  //                     absolutePositioned: true,
  //                 }).setCoords()
  //                 // clippath.setPositionByOrigin(ClipObject.getCenterPoint(), 'center', 'center');
  //                 canvas.renderAll()

  //                 console.log(ClipObject, "clipobject")

  //                 canvas.preserveObjectStacking = true;

  //                 canvas.renderAll()

  //                 console.log("Clipping Mask Added")

  //             }else{
  //                 alert('Please select a layer to use as a clipping mask')
  //                 return
  //             }
  //         }
  //     }catch(e){
  //         console.log(e)
  //         alert('Something went wrong! Please try again. If the problem persists, please contact us.')
  //         return
  //     }
  // }
  // //_________________END Clipping___>>

  //Clipping Mask __________________>>
  let layerClippingMask = (object, index) => {
    //check if object is not text
    try {
      if (object.type != "i-text") {
        let ClipObject = canvas.item(index - 1);
        //check if clipObject is not text and its not a null or undefined
        if (
          ClipObject != null &&
          ClipObject != undefined &&
          ClipObject.type != "i-text"
        ) {
          //create clipping mask
          let clippath = object;

          clipPathImage(canvas, clip_canvas, ClipObject, clippath, {
            active: true,
            target: ClipObject,
          });

          console.log("Clipping Mask Added");
        } else {
          alert("Please select a layer to use as a clipping mask");
          return;
        }
      }
    } catch (e) {
      console.log(e);
      alert(
        "Something went wrong! Please try again. If the problem persists, please contact us."
      );
      return;
    }
  };
  //_________________END Clipping___>>
  let layerDelete = (object, index) => {
    canvas.remove(object);
    canvas.renderAll();
    layerList("event", "slideanimation");
  };
}

//FOR CLIPPING MASK
var ClipMaskObject = fabric.util.createClass(fabric.Group, {
  H_PADDING: 20,
  V_PADDING: 50,
  originX: "center",
  originY: "center",
  type: "clipMask",
  initialize: function (src, options) {
    this.callSuper("initialize");
    (this.minWidth = 300),
      (this.maxWidth = 300),
      (this.minHeight = 300),
      (this.maxHeight = 300);
    // if (!this.src) {
    //     return;
    // }
    this.W_PADDING = options.W_PADDING || 0;
    this.H_PADDING = options.H_PADDING || 0;

    //BACKGROUND OBJECT
    let bgObject = options.bgObject;

    //FOREGROUND OBJECT
    let fgObject = options.fgObject;

    this.left = fgObject.left;
    this.top = fgObject.top;
    // this.width = fgObject.width + this.W_PADDING;
    // this.height = fgObject.height + this.H_PADDING;

    if (bgObject.type === "circle" || bgObject.type === "ellipse") {
      bgObject
        .set({
          // radius: +((fgObject.width * fgObject.width) / (8 * fgObject.height) + fgObject.height / 2) + this.W_PADDING,
          left: fgObject.left,
          top: fgObject.top,
          originX: "center",
          originY: "center",
          absolutePositioned: false,
        })
        .setCoords();
    } else {
      bgObject
        .set({
          // width: fgObject.width + this.W_PADDING,
          // height: fgObject.height + this.H_PADDING,
          left: fgObject.left,
          top: fgObject.top,
          originX: "center",
          originY: "center",
          absolutePositioned: false,
        })
        .setCoords();
    }

    fgObject
      .set({
        originX: "center",
        originY: "center",
      })
      .setCoords();

    this.addWithUpdate(bgObject).setCoords();
    this.bgObject = bgObject;
    this.addWithUpdate(fgObject).setCoords();
    this.fgObject = fgObject;

    canvas.renderAll();

    console.log(this, this.type, "this");

    //RECTANGLE
    this.set({
      fill: "red",
      backgroundColor: "blue",
      // width: options.width,
      // height: options.height,
    });

    // canvas.add(this)
    // canvas.renderAll();
  },
  render: function (ctx) {
    console.log(ctx, this, "ctx");
    this.callSuper("render", ctx);

    //SETTING THE DIMENSIONS
    // if (this.bgObject?.type === 'circle' || this.bgObject?.type === 'ellipse') {
    //     this.bgObject.set({
    //         // radius: +((this.fgObject.width * this.fgObject.width) / (8 * this.fgObject.height) + this.fgObject.height / 2) +this.W_PADDING,
    //         left: this.fgObject.left,
    //         top: this.fgObject.top,
    //     }).setCoords();
    // }
    // else {
    //     this.bgObject.set({
    //         // width: this.fgObject.width + this.W_PADDING,
    //         // height: this.fgObject.height + this.H_PADDING,
    //         left: this.fgObject.left,
    //         top: this.fgObject.top,
    //     }).setCoords();
    // }

    // this.width = this.fgObject.width + this.W_PADDING;
    // this.height = this.fgObject.height + this.H_PADDING;

    canvas.renderAll.bind(canvas);

    if (this.loaded) {
      // this.callSuper('_render', ctx);
      // canvas.add(new fabric.Rect({
      //     left: 100,
      //     top: 100,
      //     fill: 'red',
      //     width: -(this.width / 2) - this.H_PADDING,
      //     height:  -(this.height / 2) - this.H_PADDING,
      // }));
      // ctx.fillStyle = '#fff';
      // ctx.fillRect(
      //   -(this.width / 2) - this.H_PADDING,
      //   -(this.height / 2) - this.H_PADDING,
      //   this.width + this.H_PADDING * 2,
      //   this.height + this.V_PADDING * 2);
      // ctx.drawImage(this.image, -this.width / 2, -this.height / 2);
    }
  },
});

// var photoTwo = new ClipMaskObject('https://www.w3schools.com/w3images/forest.jpg', {
//     top: 0,
//     left: 0,
//     scaleX: 1,
//     scaleY: 1,
//     fill: 'blue',
//     H_PADDING: 0,
//     W_PADDING: 0,
//     bgObject: new fabric.Rect({
//         width: 300,
//         height: 300,
//         fill: 'red',
//         // originX: 'center',
//         // originY: 'center',
//     }),
// });

// photoTwo.on('image:loaded', canvas.renderAll.bind(canvas));
// canvas.add(photoTwo)
