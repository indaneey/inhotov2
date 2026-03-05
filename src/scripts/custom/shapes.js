import { iPanel } from "./iPanel";
import { iMenu } from "./iMenu";
import "../jscolor.min.js";
import { alert, confirm, prompt, beep } from "./dialogs";

var property_panel = document.querySelector(".property-panel");
var modifyBar = document.querySelector(".modifyBar");
const addShapes = document.querySelector("#addShapes");
var panel = document.querySelector(".panel");
var cancel_panel_header_icon = document.querySelector(
  ".cancel_panel_header_icon"
);

var shape_panel = new iPanel("shape");

shape_panel.template = `
<div class="shape_container">
    <div class="primitties_container">
        <span class="polygon">
            <svg id="polygon" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><g><path class="polygon" d="m128.569 31-128.569 225 128.569 225h254.862l128.569-225-128.569-225z"/></g></svg>
        </span>
        <span class="circle">
            <svg id="circle" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"> <g><path class="circle" d="M256,0C114.837,0,0,114.837,0,256s114.837,256,256,256s256-114.837,256-256S397.163,0,256,0z"/></g></svg>
        </span>
        <span class="rect">
            <svg id="rect" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><g><g><path class="rect" d="m501.333 96h-490.666c-5.888 0-10.667 4.779-10.667 10.667v298.667c0 5.887 4.779 10.666 10.667 10.666h490.667c5.888 0 10.667-4.779 10.667-10.667v-298.666c-.001-5.888-4.78-10.667-10.668-10.667z"/></g></g><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/></svg>
        </span>
        <span class="triangle">
            <svg id="triangle" viewBox="0 0 511.509 511.509" xmlns="http://www.w3.org/2000/svg"><g><g><path class="triangle" d="m498.675 493.845-233.515-488.277c-3.541-7.424-15.701-7.424-19.243 0l-234.666 490.667c-1.579 3.307-1.344 7.189.597 10.283s5.355 4.992 9.024 4.992h469.76c5.888 0 10.667-4.779 10.667-10.667 0-2.667-.982-5.12-2.624-6.998z"/></g></g><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/><g/></svg>
        </span>
        <span class="ellipse">
            <svg id="ellipse" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g><path class="ellipse" d="M256,51C117.03,51,0,140.526,0,256s117.035,205,256,205c138.97,0,256-89.526,256-205S394.965,51,256,51z"/></g></svg>
        </span>
        <span class="line">
            <svg id="line" class="line" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41.495 41.495"><path class="line" d="M0.322,1.905c-0.429-0.429-0.429-1.143,0-1.571c0.444-0.444,1.143-0.444,1.587,0l39.252,39.253c0.444,0.444,0.444,1.143,0,1.587c-0.429,0.429-1.143,0.429-1.571,0L0.322,1.905z"/></g></svg>
        </span>
    </div>
    <div class="shapes_wrapper">
        <div class="shapes_categories">
        </div>
        <div class="shapes_list">

        </div>
    </div>
</div>`;

var shapeLoad = 0;

var shape_panel_container = shape_panel.selector;

fabric.Group.prototype.release = () => {
  console.log(this);
};

function addShapesFn(event) {
  if (shapeLoad == 0) {
    shape_panel.init({
      tab_name: "Shapes",
      panel_icon: '<i  class="fas fa-shapes"></i>',
    });
    shape_panel_container = shape_panel.selector;
    shape_panel.show();
    shapeLoad = 1;

    var primitties_container = shape_panel_container.querySelector(
      ".primitties_container"
    );
    primitties_container.addEventListener("click", select_primitties);

    var active_shape;

    // fabric.Object.prototype.onSelect = (e)=>{
    //     console.log(e)
    // }

    //Stop Object movement
    function stopMovement(element) {
      if (element == null) return;
      element.lockMovementX = true;
      element.lockMovementY = true;
      canvas.renderAll();
    }
    function relaxMovement(element) {
      if (element == null) return;
      element.lockMovementX = false;
      element.lockMovementY = false;
      canvas.renderAll();
    }

    function select_primitties(item) {
      if (
        item.target.className == "circle" ||
        item.target.className.animVal == "circle" ||
        item.target.id == "circle"
      ) {
        // console.log(item.target)

        active_shape = "circle";

        // canvas.on('mouse:down', draw_circle)

        // async function draw_circle(e){

        //     canvas.discardActiveObject()
        //     stopMovement(e.target)

        //     if(active_shape != 'circle') return false

        //     circle.left = e.pointer.x
        //     circle.top = e.pointer.y
        //     canvas.add(circle)
        //     canvas.requestRenderAll()

        //     canvas.on('mouse:move', resize_circle)

        //     function resize_circle(e){
        //         circle.set('radius', Math.abs(Math.floor(e.pointer.x - circle.left))).setCoords()
        //         canvas.renderAll()
        //     }

        //     canvas.on('mouse:up', ()=>{

        //         canvas.off('mouse:move', resize_circle)
        //         canvas.off('mouse:down', draw_circle)
        //         relaxMovement(e.target)
        //     })

        // }

        //BASED ON CANVAS DIMENSION ADD CIRCLE RADIOUS
        var circle = new fabric.Circle({
          fill: "white",
          radius: canvas.width / 4,
        });
        canvas.add(circle);
        canvas.centerObject(circle);

        shape_panel.hide();
      }
      if (
        item.target.className == "rect" ||
        item.target.className.animVal == "rect" ||
        item.target.id == "rect"
      ) {
        // console.log(item.target)

        active_shape = "rect";

        // canvas.on('mouse:down', draw_rect)

        // function draw_rect(e){

        //     canvas.discardActiveObject()
        //     stopMovement(e.target)

        //     if(active_shape != 'rect') return false

        //     rect.left = e.pointer.x
        //     rect.top = e.pointer.y
        //     canvas.add(rect)
        //     canvas.renderAll()

        //     canvas.on('mouse:move', resize_rect)

        //     function resize_rect(e){
        //         //for resize to other both side
        //         // rect.set('width', Math.floor(e.pointer.x - rect.left)).setCoords()
        //         // rect.set('height', Math.floor(e.pointer.y - rect.top)).setCoords()

        //         //for resize to lrft side
        //         rect.set('width', Math.abs(Math.floor(e.pointer.x - rect.left))).setCoords()
        //         rect.set('height', Math.abs(Math.floor(e.pointer.y - rect.top))).setCoords()
        //         canvas.requestRenderAll()
        //     }

        //     canvas.on('mouse:up', ()=>{
        //         canvas.requestRenderAll()
        //         canvas.off('mouse:move', resize_rect)
        //         canvas.off('mouse:down', draw_rect)
        //         relaxMovement(e.target)
        //     })
        // }

        //BASED ON CANVAS DIMENSION ADD RECT WIDTH AND HEIGHT
        var rect = new fabric.Rect({
          fill: "white",
          width: canvas.width / 4,
          height: canvas.height / 4,
        });
        canvas.add(rect);
        canvas.centerObject(rect);

        shape_panel.hide();
      }
      if (
        item.target.className == "triangle" ||
        item.target.className.animVal == "triangle" ||
        item.target.id == "triangle"
      ) {
        // console.log(item.target)

        active_shape = "triangle";

        // canvas.on('mouse:down', draw_triangle)

        // function draw_triangle(e){

        //     canvas.discardActiveObject()
        //     stopMovement(e.target)

        //     if(active_shape != 'triangle') return false

        //     triangle.left = e.pointer.x - (triangle.width / 2)
        //     triangle.top = e.pointer.y - (triangle.height / 2)
        //     canvas.add(triangle)
        //     canvas.renderAll()

        //     canvas.on('mouse:move', resize_triangle)

        //     function resize_triangle(e){
        //         triangle.set('width', Math.floor(e.pointer.x - triangle.left)).setCoords()
        //         triangle.set('height', Math.floor(e.pointer.y - triangle.top)).setCoords()
        //         canvas.renderAll()
        //     }

        //     canvas.on('mouse:up', ()=>{
        //         canvas.requestRenderAll()
        //         canvas.off('mouse:move', resize_triangle)
        //         canvas.off('mouse:down', draw_triangle)
        //         relaxMovement(e.target)
        //     })
        // }

        //BASED ON CANVAS DIMENSION ADD TRIANGLE WIDTH AND HEIGHT
        var triangle = new fabric.Triangle({
          fill: "white",
          width: canvas.width / 4,
          height: canvas.height / 4,
        });
        canvas.add(triangle);
        canvas.centerObject(triangle);

        shape_panel.hide();
      }
      if (
        item.target.className == "ellipse" ||
        item.target.className.animVal == "ellipse" ||
        item.target.id == "ellipse"
      ) {
        // console.log(item.target)

        active_shape = "ellipse";

        // canvas.on('mouse:down', draw_ellipse)

        // function draw_ellipse(e){

        //     canvas.discardActiveObject()
        //     stopMovement(e.target)

        //     if(active_shape != 'ellipse') return false

        //     ellipse.left = e.pointer.x
        //     ellipse.top = e.pointer.y
        //     canvas.add(ellipse)
        //     canvas.requestRenderAll()

        //     canvas.on('mouse:move', resize_ellipse)

        //     function resize_ellipse(e){
        //         ellipse.set('rx', Math.abs(Math.floor(e.pointer.x - ellipse.left))).setCoords()
        //         ellipse.set('ry', Math.abs(Math.floor(e.pointer.y - ellipse.top))).setCoords()
        //         canvas.renderAll()
        //     }

        //     canvas.on('mouse:up', ()=>{

        //         canvas.off('mouse:move', resize_ellipse)
        //         canvas.off('mouse:down', draw_ellipse)
        //         relaxMovement(e.target)

        //     })
        // }

        //BASED ON CANVAS DIMENSION ADD ELLIPSE RX AND RY
        var ellipse = new fabric.Ellipse({
          fill: "white",
          rx: canvas.width / 4,
          ry: canvas.height / 4,
        });
        canvas.add(ellipse);
        canvas.centerObject(ellipse);

        shape_panel.hide();
      }
      if (
        item.target.className == "line" ||
        item.target.className.animVal == "line" ||
        item.target.id == "line"
      ) {
        // console.log(item.target)

        active_shape = "line";

        // canvas.on('mouse:down', draw_line)

        // function draw_line(e){

        //     canvas.discardActiveObject()
        //     stopMovement(e.target)

        //     if(active_shape != 'line') return false
        //     // line.left = e.pointer.x
        //     // line.top = e.pointer.y
        //     line.set({'x1': Math.abs(Math.floor(e.pointer.x)), 'y1': Math.abs(Math.floor(e.pointer.y))}).setCoords()
        //     line.set({'x2': Math.abs(Math.floor(e.pointer.x + 150)), 'y2': Math.abs(Math.floor(e.pointer.y ))}).setCoords()
        //     line.setCoords()
        //     canvas.add(line)
        //     canvas.requestRenderAll()

        //     canvas.on('mouse:move', resize_line)

        //     function resize_line(e){
        //         line.set({'x2': Math.abs(Math.floor(e.pointer.x)), 'y2': Math.abs(Math.floor(e.pointer.y))}).setCoords()
        //         // line.set('ry', Math.abs(Math.floor(e.pointer.y - line.top))).setCoords()
        //         canvas.renderAll()
        //     }

        //     canvas.on('mouse:up', ()=>{
        //         canvas.off('mouse:move', resize_line)
        //         canvas.off('mouse:down', draw_line)
        //         relaxMovement(e.target)
        //     })
        // }

        //BASED ON CANVAS DIMENSION ADD LINE X1, Y1, X2, Y2
        var line = new fabric.Line([0, 0, 0, 50], {
          stroke: "white",
        });
        line.set({ x1: 0, y1: 0, x2: canvas.width / 4, y2: 0 }).setCoords();
        canvas.add(line);
        canvas.centerObject(line);

        shape_panel.hide();
      }
      if (
        item.target.className == "polygon" ||
        item.target.className.animVal == "polygon" ||
        item.target.id == "polygon"
      ) {
        // console.log(item.target)

        active_shape = "polygon";

        // canvas.on('mouse:down', draw_polygon)

        // function draw_polygon(e){

        //     canvas.discardActiveObject()
        //     stopMovement(e.target)

        //     if(active_shape != 'polygon') return false

        //     // create a polygon object
        //     var points = [{"x":60,"y":20},{"x":100,"y":40},{"x":100,"y":80},{"x":60,"y":100},{"x":20,"y":80},{"x":20,"y":40}]
        //     var polygon = new fabric.Polygon(points, {
        //         left: e.pointer.x,
        //         top: e.pointer.y,
        //         fill: 'red',
        //         scaleX: 4,
        //         scaleY: 4,
        //         objectCaching: false,
        //         transparentCorners: false,
        //         // cornerColor: 'red',
        //     });
        // //   canvas.viewportTransform = [0.7, 0, 0, 0.7, -50, 50];
        //     canvas.add(polygon);
        //     canvas.renderAll()

        //     canvas.on('mouse:move', resize_polygon)

        //     function resize_polygon(e){
        //         //for resize to other both side
        //         // rect.set('width', Math.floor(e.pointer.x - rect.left)).setCoords()
        //         // rect.set('height', Math.floor(e.pointer.y - rect.top)).setCoords()

        //         //for resize to left side
        //         polygon.scale(Math.abs(Math.floor(e.pointer.x - polygon.left)) / 50).setCoords()
        //         canvas.requestRenderAll()
        //     }

        //     canvas.on('mouse:up', ()=>{
        //         canvas.requestRenderAll()
        //         canvas.off('mouse:move', resize_polygon)
        //         canvas.off('mouse:down', draw_polygon)
        //         relaxMovement(e.target)
        //     })
        // }

        //BASED ON CANVAS DIMENSION ADD POLYGON POINTS
        var points = [
          { x: 60, y: 20 },
          { x: 100, y: 40 },
          { x: 100, y: 80 },
          { x: 60, y: 100 },
          { x: 20, y: 80 },
          { x: 20, y: 40 },
        ];
        var polygon = new fabric.Polygon(points, {
          fill: "white",
          scaleX: 4,
          scaleY: 4,
          objectCaching: false,
          transparentCorners: false,
          // cornerColor: 'red',
        });
        canvas.add(polygon);
        canvas.centerObject(polygon);

        shape_panel.hide();
      }
    }

    //Get Shapes categories from server

    async function get_categories() {
      //     var get_categories_request = await fetch('/app/shapescategories', {
      //         method: 'GET',
      //         headers: {
      //             'content-type': 'application/json'
      //         }
      //     })

      //    var data = get_categories_request.status == 200 ? await get_categories_request.json() : []

      let data = [];

      //LOAD DEFAULT SHAPES
      let defaultShapesCategories;
      async function showDefaultShapesCategories() {
        const jsonPath = "../ajax_data/shapesCategories.json";
        const categoriesJson = defaultShapesCategories
          ? defaultShapesCategories
          : await fetch(jsonPath, {
              credentials: "include",
            });

        const categoriesData = defaultShapesCategories
          ? defaultShapesCategories
          : await categoriesJson.json();

        if (!defaultShapesCategories) {
          defaultShapesCategories = categoriesData;
        }
      }

      await showDefaultShapesCategories();

      [...data, ...defaultShapesCategories].forEach((element) => {
        shape_panel_container.querySelector(".shapes_categories").innerHTML += `
                <span class="shape_category">
                    ${element?.id || element}
                </span>`;
      });
    }

    get_categories();

    //Get category shapes from server
    shape_panel_container
      .querySelector(".shapes_categories")
      .addEventListener("click", get_category_shapes);

    async function get_category_shapes(e) {
      var shapes_list = shape_panel_container.querySelector(".shapes_list");
      shapes_list.innerHTML = "";

      // console.log(e.target)
      if (e.target.tagName != "SPAN") return false;

      var xhr = new XMLHttpRequest();
      xhr.open(
        "GET",
        `/app/shapecategorydata?category=${e.target.textContent}`
      );
      xhr.setRequestHeader("content-type", "application/json");
      xhr.onload = () => {
        if (xhr.status == 200) {
          // console.log(xhr.response)

          JSON.parse(xhr.response).forEach((item) => {
            shapes_list.innerHTML += `
                                <span class="shape">
									<img src="/app/shape?category=${e.target.textContent}&shape=${item}" alt="">
								</span>
                            `;
          });
        }
      };
      xhr.send();

      //LOAD DEFAULT SHAPES
      let defaultShapes;
      async function showDefaultShapes() {
        const jsonPath = `../ajax_data/shapes/${e.target.textContent.trim()}.json`;
        const shapesJson = defaultShapes
          ? defaultShapes
          : await fetch(jsonPath, {
              credentials: "include",
            });

        const shapesData = defaultShapes
          ? defaultShapes
          : await shapesJson.json();

        if (!defaultShapes) {
          defaultShapes = shapesData;
        }
      }

      await showDefaultShapes();

      defaultShapes.forEach((item) => {
        // console.log(item, "ITEM")
        shapes_list.innerHTML += `
                        <span class="shape">
                            <img src="../shapes/${item.parent}/${item.id}" alt="">
                        </span>
                    `;
      });
    }

    shape_panel_container
      .querySelector(".shapes_list")
      .addEventListener("click", append_shape_to_canvas);

    function append_shape_to_canvas(e) {
      // console.log(e.target)

      var svgSrc = `${e.target.src}`;

      fabric.loadSVGFromURL(svgSrc, function (objects, options) {
        // var group = new fabric.Group(object);
        var group = fabric.util.groupSVGElements(objects, options);
        //set prototype to group for svg shape
        if (group.isType("group")) {
          group.fromSVG = true;
        } else {
          group.fromSVG = false;
        }

        // canvas.add(group);
        // canvas.renderAll();
        // console.log(object[0])
        // object[0].set({ left: 250, top: 200, angle: 0 });
        // object[0].scale(0.25);
        // canvas.add(object[0]);
        // canvas.renderAll();
        active_shape = "shape";

        // canvas.on('mouse:down', draw_shape)

        // function draw_shape(e){

        //     canvas.discardActiveObject()
        //     stopMovement(e.target)

        //     if(active_shape != 'shape') return false

        //     group.left = e.pointer.x
        //     group.top = e.pointer.y

        //     canvas.add(group);
        //     canvas.renderAll()

        //     canvas.on('mouse:move', resize_shape)

        //     function resize_shape(e){
        //         //for resize to other both side
        //         // rect.set('width', Math.floor(e.pointer.x - rect.left)).setCoords()
        //         // rect.set('height', Math.floor(e.pointer.y - rect.top)).setCoords()

        //         //for resize to left side
        //         group.scale(Math.abs(Math.floor(e.pointer.x - group.left)) / 50).setCoords()
        //         canvas.requestRenderAll()
        //     }

        //     canvas.on('mouse:up', ()=>{
        //         canvas.requestRenderAll()
        //         canvas.off('mouse:move', resize_shape)
        //         canvas.off('mouse:down', draw_shape)
        //         relaxMovement(e.target)

        //     })
        // }

        //BASED ON CANVAS DIMENSION ADD SHAPE WIDTH AND HEIGHT
        group.scaleToWidth(canvas.width / 3);
        group.scaleToHeight(canvas.height / 3);
        canvas.add(group);
        canvas.centerObject(group);
      });

      shape_panel.hide();
    }
  } else {
    shape_panel.show();
  }
}

addShapes.addEventListener("click", addShapesFn);

function modify_polygon() {
  // define a function that can locate the controls.
  // this function will be used both for drawing and for interaction.
  function polygonPositionHandler(dim, finalMatrix, fabricObject) {
    var x = fabricObject.points[this.pointIndex].x - fabricObject.pathOffset.x,
      y = fabricObject.points[this.pointIndex].y - fabricObject.pathOffset.y;
    return fabric.util.transformPoint(
      { x: x, y: y },
      fabric.util.multiplyTransformMatrices(
        fabricObject.canvas.viewportTransform,
        fabricObject.calcTransformMatrix()
      )
    );
  }

  // define a function that will define what the control does
  // this function will be called on every mouse move after a control has been
  // clicked and is being dragged.
  // The function receive as argument the mouse event, the current trasnform object
  // and the current position in canvas coordinate
  // transform.target is a reference to the current object being transformed,
  function actionHandler(eventData, transform, x, y) {
    var polygon = transform.target,
      currentControl = polygon.controls[polygon.__corner],
      mouseLocalPosition = polygon.toLocalPoint(
        new fabric.Point(x, y),
        "center",
        "center"
      ),
      polygonBaseSize = polygon._getNonTransformedDimensions(),
      size = polygon._getTransformedDimensions(0, 0),
      finalPointPosition = {
        x:
          (mouseLocalPosition.x * polygonBaseSize.x) / size.x +
          polygon.pathOffset.x,
        y:
          (mouseLocalPosition.y * polygonBaseSize.y) / size.y +
          polygon.pathOffset.y,
      };
    polygon.points[currentControl.pointIndex] = finalPointPosition;
    return true;
  }

  // define a function that can keep the polygon in the same position when we change its
  // width/height/top/left.
  function anchorWrapper(anchorIndex, fn) {
    return function (eventData, transform, x, y) {
      var fabricObject = transform.target,
        absolutePoint = fabric.util.transformPoint(
          {
            x: fabricObject.points[anchorIndex].x - fabricObject.pathOffset.x,
            y: fabricObject.points[anchorIndex].y - fabricObject.pathOffset.y,
          },
          fabricObject.calcTransformMatrix()
        ),
        actionPerformed = fn(eventData, transform, x, y),
        newDim = fabricObject._setPositionDimensions({}),
        polygonBaseSize = fabricObject._getNonTransformedDimensions(),
        newX =
          (fabricObject.points[anchorIndex].x - fabricObject.pathOffset.x) /
          polygonBaseSize.x,
        newY =
          (fabricObject.points[anchorIndex].y - fabricObject.pathOffset.y) /
          polygonBaseSize.y;
      fabricObject.setPositionByOrigin(absolutePoint, newX + 0.5, newY + 0.5);
      return actionPerformed;
    };
  }

  function Edit() {
    // clone what are you copying since you
    // may want copy and paste on different moment.
    // and you do not want the changes happened
    // later to reflect on the copy.
    // var poly = polygon.getObjects()[0];
    var poly = canvas.getActiveObject();
    canvas.setActiveObject(poly);
    poly.edit = !poly.edit;
    if (poly.edit) {
      var lastControl = poly.points.length - 1;
      poly.cornerStyle = "circle";
      poly.cornerColor = "rgba(0,0,255,0.5)";
      poly.controls = poly.points.reduce(function (acc, point, index) {
        acc["p" + index] = new fabric.Control({
          positionHandler: polygonPositionHandler,
          actionHandler: anchorWrapper(
            index > 0 ? index - 1 : lastControl,
            actionHandler
          ),
          actionName: "modifyPolygon",
          pointIndex: index,
        });
        return acc;
      }, {});
    } else {
      poly.cornerColor = "red";
      poly.cornerStyle = "circle";
      poly.controls = fabric.Object.prototype.controls;
    }
    poly.hasBorders = !poly.edit;
    canvas.requestRenderAll();
  }

  fabric.Polygon.prototype.on("mousedblclick", () => {
    console.log("Double click");
    Edit();
  });
  // fabric.Object.prototype.on('mousedblclick', ()=>{
  //     console.log('Double click')
  //     Edit()
  // })
  // Edit()
}

modify_polygon();

canvas.on("mouse:dblclick", (e) => {
  console.log(e.target, "Target");
});
