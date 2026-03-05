//CREATE PROJECT

import { iPanel } from "./iPanel";
import FontFaceObserver from "../fontfaceobserver.js";
import psdToJson from "../psd.js";
import Psd from "@webtoon/psd";
import { alert, confirm, prompt, beep } from "./dialogs";
import { Dropdown } from "./dropdown.js";

var create_project_btn = document.querySelector("#create_project_btn");

create_project_btn.addEventListener("click", create_project);

var create_project_panel = new iPanel("create-project");
create_project_panel.template = `
            <div>
                <input type="file" name="" id="upload_input" hidden>
                <button class="upload-project btn">Open project</button>
                <div class="dropdown">
                    <button class="dropdown_button app-btn"> Import </button>
                    <div class="dropdown_content">
                      <span class="btn upload-psd-project premium-required" href="#">
                        Photoshop File (.psd)
                        <i class="fas fa-crown premium-badge"></i>
                      </span>

                      <span class="btn upload-svg-project premium-required" href="#">
                        Scalable Vector Graphics (.svg)
                        <i class="fas fa-crown premium-badge"></i>
                      </span>
                    </div>
                </div>
                <br>
                <label style="font-size: 0.8rem; padding: 0px; font-style: italic; margin: ;" for="">Open from your device storage!</label>
            </div>
            <hr style="background-color: gray; padding: 0; margin: 5px 0;">

            <div class="create_project_container">

                <div class="dimensions_presets">
                    <label>Presets</label>
                    <div class="presets">
                        <span class="preset portrait" data-width="832" data-height="1280">
                            <span>Portrait</span>
                        </span>
                        <span class="preset landscape" data-width="1280" data-height="832">
                            <span>Landscape</span>
                        </span>
                        <span class="preset square" data-width="832" data-height="832">
                            <span>Square</span>
                        </span>
                    </div>
                  </div>
                  
                  <hr style="background-color: gray; padding: 0; margin: 5px 0;">

                  <div class="create-dimension">
                    <label>Create Dimension</label>
                    <form class="create-project-form">
                        <div class="dimension">
                            <span class="dimension-container">
                                <label>Width in pixel</label>
                                <input required name="width" data-helpTip="Width Dimension" type="number">
                            </span>
                            <span class="dimension-container">
                                <label>Height in pixel</label>
                                <input required name="height" data-helpTip="Height Dimension" type="number">
                            </span>
                            <button type="submit" class="btn" data-helpTip="Create Project" id="createProjectBtn">Create</button>
                        </div
                    </form>
                    
                </div>

            </div>
            
            <hr style="background-color: gray; padding: 0; margin: 5px 0;">

            `;

var save_Load = 0;

var create_project_panel_container = create_project_panel.selector;

window.create_project_panel = {
  ...create_project_panel,
  createProject: create_project,
};

function create_project(event, showEditor) {
  if (save_Load == 0) {
    create_project_panel.init({
      tab_name: "Create Project",
      panel_icon: '<i  class="fas fa-file-image"></i>',
    });
    create_project_panel_container = create_project_panel.selector;
    create_project_panel.show();
    save_Load = 1;

    new Dropdown(create_project_panel_container.querySelectorAll(".dropdown"));

    openProjectFromClientStorage(create_project_panel_container, showEditor);
    createProject(create_project_panel_container, showEditor);
    createProjectPresets(create_project_panel_container, showEditor);
    importPSDFile(create_project_panel_container, showEditor);
    importSVGFile(create_project_panel_container, showEditor);
  } else {
    // let format = create_project_panel_container.querySelector('.new_container').textContent
    // console.log(format);
    create_project_panel.show();
  }
}

//_______________________________________END

//OPEN PROJECT FROM USER STORAGE
function openProjectFromClientStorage(selector, showEditor) {
  var upload_input = selector.querySelector("#upload_input");
  var upload_project = selector.querySelector(".upload-project");

  upload_project.onclick = function () {
    //--------------->>>>>>>> Images Changer <<<<<--------------------

    upload_input.click();

    upload_input.oninput = function (i) {
      var blob_data = i.target.files[0];

      //get file type
      let file_format = blob_data.name
        .slice(blob_data.name.lastIndexOf("."))
        ?.toLowerCase();

      if (file_format != ".json") {
        alert(`File format is not supported`);
        return;
      }

      var reader = new FileReader();
      reader.readAsText(blob_data);
      reader.onload = (file) => {
        file = JSON.parse(file.target.result);
        let project = file;

        //POPULATE THE PROJECT FILE
        let projectData;
        if (project.project) {
          projectData = {
            dimension: project.project.dimension,
            ...project.project.data,
            title: project.project.name,
          };
        }

        project = projectData || project;

        //check if project dimension is available
        if (!project.dimension?.width && !project.dimension?.height) {
          alert(`File dimension is not supported`);
          return;
        }

        window.activeTemplate = null;
        //SET CURRENT TEMPLATE
        window.currentTemplate = {canvas: project, license: 'free'};

        createCanvasDimension(
          canvas,
          project.dimension?.width,
          project.dimension?.height,
          async (result) => {
            if (result.success) {
              try {
                if (showEditor) {
                  window.AppNavigation.hideAllPages();
                }

                // canvas.loadFromJSON(
                //     project,
                //     canvas.renderAll.bind(canvas),
                //     function (o, object) {
                //         console.log(object, 'object')
                //     //   object.set({
                //     //       // transparentCorners: false,
                //     //       // cornerColor: 'blue',
                //     //       // cornerStrokeColor: 'red',
                //     //       // borderColor: 'red',
                //     //       // cornerSize: 40,
                //     //       // padding: 5,
                //     //       // cornerStyle: 'circle',
                //     //     // perPixelTargetFind: true
                //     //   })
                //       if (
                //         object.isType("i-text") ||
                //         object.isType("text") ||
                //         object.isType("textbox")
                //       ) {
                //         //font.push(`${object.fontFamily}`);
                //         var font = object.fontFamily.slice(1, object.fontFamily.length - 1);
                //         // console.log(font);
                //         var myfont = new FontFaceObserver(font);
                //         myfont
                //           .load()
                //           .then(function () {
                //             // when font is loaded, use it.
                //             object.set("fontFamily", font);
                //             canvas.requestRenderAll();
                //           })
                //           .catch(function (e) {
                //             // console.log(e);
                //             // alert("font loading failed " + font);
                //             console.log("font loading failed " + font);
                //           });

                //         object.set("paintFirst", "stroke");
                //         object.set({
                //           perPixelTargetFind: false
                //         })
                //       }
                //       object.set("paintFirst", "stroke");
                //     }
                //   );

                enlivenObjectsToCanvas(canvas, project.objects, file);

                //SET CANVAS BACKGFOUND IMAGE IF ANY OR COLOR
                if (project?.backgroundImage) {
                  let bg = project.backgroundImage;
                  if (bg.type == "image") {
                    fabric.util.enlivenObjects([bg], function (objects) {
                      const img = objects[0];
                      img.set({
                        width: canvas.width,
                        height: canvas.height,
                        originX: "left",
                        originY: "top",
                        crossOrigin: "anonymous",
                      });
                      img.setCoords();
                      canvas.setBackgroundImage(
                        img,
                        canvas.renderAll.bind(canvas),
                        {
                          crossOrigin: "anonymous",
                        }
                      );
                      canvas.requestRenderAll();
                    });
                  } else {
                    canvas.setBackgroundColor(bg.src);
                  }
                }

                // canvas.requestRenderAll();
              } catch (error) {
                console.log(error, "error");
                alert(
                  `Something went wrong while creating dimensions. try again`
                );
                return;
              }
            } else {
              alert(result.message);
              return;
            }
          }
        );

        return;
      };
      reader.onerror = (err) => {
        console.log(`Upload project err: ${err}`);
        alert("Upload project something went wrong! Try again");
        return;
      };

      // console.log(file)
    };
  };
}

//Create canvas Dimension
async function createCanvasDimension(canvas, width, height, callback) {
  //RETURN IF HEIGHT OR WIDTH IS GREATER THAN 2000
  if (width > 7000 || height > 7000) {
    callback({
      success: false,
      message: "Width or height cannot be greater than 2000",
    });
    return;
  }

  //CHNAGE DIMENSION OF ENV OBJECT
  if (env) {
    env.dimension = {
      width,
      height,
    };
  }

  if (
    canvas.getObjects().length <= 3 ||
    (await confirm(
      "Are you sure you want to close working project?",
      null,
      "Close Project",
      ["Yes", "No"]
    ))
  ) {
    try {
      //set width and height of new canvas
      // canvas.setWidth(width);
      // canvas.setHeight(height);

      // canvas.renderAll();

      // //this function is from editor_app.ejs which is page of the application
      // resizeCanvas();

      await smallerDimension(width, height);

      callback({ success: true });

      //HIDE PANEL
      create_project_panel.hide();
    } catch (error) {
      console.log(error);
      callback({ success: false, message: error });
    }
  }
}
//SET THIS FUNCTION TO GLOBAL
window.toCreateCanvasDimension = createCanvasDimension;

//MAKE SMALLER DIMENSION FOR BETTER PERFORMANCE AND USER EXPERIENCE
async function smallerDimension(width, height, cleared = true) {
  if (!width || !height) return;

  //SAVE ACTUAL CANVAS DIMENSION TO FABRIC CANVAS OBJECT
  fabric.Canvas.prototype.originalWidth = width;
  fabric.Canvas.prototype.originalHeight = height;

  let newWidth = new Number(width);
  let newHeight = new Number(height);

  let divideCount = 0;
  let divideBy = 1.5;

  while (newWidth >= 500 || newHeight >= 500) {
    newWidth = newWidth / divideBy;
    newHeight = newHeight / divideBy;
    divideCount++;
  }

  fabric.Canvas.prototype.newWidth = newWidth;
  fabric.Canvas.prototype.newHeight = newHeight;
  fabric.Canvas.prototype.divideCount = divideCount;
  fabric.Canvas.prototype.divideBy = divideBy;

  canvas.setDimensions({
    width: newWidth,
    height: newHeight,
  });
  canvas.renderAll();

  //clear canvas elements
  if (cleared) {
    canvas.clear();
    window.HistoryManager?.clear();
  }

  resizeCanvas();
  return {
    newWidth,
    newHeight,
    divideCount,
    divideBy,
  };
}
window.smallerDimension = smallerDimension;

async function enlivenObjectsToCanvas(canvas, objects, file) {
  //GET ALL FONTS USED IN THE PROJECT
  var fonts = [];
  for (const object of objects) {
    if (object.fontFamily) {
      fonts.push(`${object.fontFamily.replace(/'/g, "")}`);
    }

    //IF OBJECT IS GROUP THEN LOOP THROUGH GROUP
    if (object.type == "group") {
      for (const item of object.objects) {
        if (item.fontFamily) {
          fonts.push(`${item.fontFamily.replace(/'/g, "")}`);
        }
      }
    }
  }
  // Remove duplicate fonts
  fonts = [...new Set(fonts)];

  //LOAD FONTS
  // NEW EVENT THAT WILL TRIGGER WHEN ALL FONTS BEING LOADED
  try {
    document.dispatchEvent(
      new CustomEvent("fontsLoading", {
        detail: {
          isComponent: !file?.dimension,
        },
      })
    );
    for (const font of fonts) {
      try {
        var myfont = new FontFaceObserver(font);
        await myfont.load();
      } catch (error) {
        console.log(error, `Error loading font: ${font}`);
      }
    }
  } catch (error) {
    console.log(error);
  } finally {
    document.dispatchEvent(new CustomEvent("fontsLoaded"));
  }

  fabric.util.enlivenObjects(objects, async (objs) => {
    adjustObjects(objs, file);
  });
}
window.enlivenObjectsToCanvas = enlivenObjectsToCanvas;
//_______________________________________END

async function adjustObjects(objs, file) {
  try {
    // OPTIMIZATION: Disable render on add to prevent layout thrashing
    canvas.renderOnAddRemove = false;

    for (let item of objs) {
      if (
        item.isType("i-text") ||
        item.isType("text") ||
        item.isType("textbox")
      ) {
        item.set("paintFirst", "stroke").setCoords();
        item
          .set({
            perPixelTargetFind: false,
          })
          .setCoords();
      }

      // IF ITEM IS TEXT AND NOT  I-TEXT OR TEXTBOX THEN CONVERT TO I-TEXT
      let newItem = null;
      if (item.type == "text") {
        //convert to i-text
        const oldText = item.text;
        const oldTextObject = item.toObject();

        delete oldTextObject.text;
        delete oldTextObject.type;

        var clonedtextobj = JSON.parse(JSON.stringify(oldTextObject));

        newItem = new fabric.IText(oldText, clonedtextobj);

        item = newItem;
      }

      //IF ITEM IS GROUP
      if (item.type == "group") {
        for (const groupItem of item.getObjects()) {
          groupItem.set("paintFirst", "stroke").setCoords();
          groupItem
            .set({
              perPixelTargetFind: false,
            })
            .setCoords();
        }

        //IF GROUP ITEM IS TEXT AND NOT  I-TEXT OR TEXTBOX THEN CONVERT TO I-TEXT
        for (const groupItem of item.getObjects()) {
          if (groupItem.type == "text") {
            //convert to i-text
            const oldText = groupItem.text;
            const oldTextObject = groupItem.toObject();

            delete oldTextObject.text;
            delete oldTextObject.type;

            var clonedtextobj = JSON.parse(JSON.stringify(oldTextObject));

            newItem = new fabric.IText(oldText, clonedtextobj);

            groupItem.set(newItem);
          }
        }
      }

      item.set("paintFirst", "stroke");
      canvas.add(item);

      //IF GROUP OBJECT AND ISEDITABLE IS TRUE THEN CENTER OBJECT
      if (!file?.dimension && !file?.viewBoxWidth) {
        if (item.isType("group") && item.isEditable) {
          //IS EDITABLE IS A CUSTOM PROPERTY ADDED TO GROUP OBJECT FROM editableGroup.js
          canvas.centerObject(item);
        }
      }
    }

    if (file) {
      // let projectWidth = file.dimension?.width;
      // let projectHeight = file.dimension?.height;
      // let divideCount = 0;
      // let divideBy = 2;
      // while (projectWidth > 700 && projectHeight > 700) {
      //     projectWidth = projectWidth / divideBy;
      //     projectHeight = projectHeight / divideBy;
      //     divideCount++;
      // }

      // canvas.setDimensions({
      //     width: projectWidth,
      //     height: projectHeight,
      // });
      // canvas.renderAll();

      //cCREATE GROUP AND ADD ALL OBJECTS TO IT
      var group = new fabric.Group(canvas.getObjects());

      let divideCount = canvas.divideCount;
      let divideBy = canvas.divideBy;

      //CALCULATE THE SQUARE ROOT OF THE DIVIDE BY AND DIVIDE COUNT
      function getSquareRoot(value, squareRoot) {
        let result = value;
        for (let i = 1; i < squareRoot; i++) {
          result = result * value;
        }
        return result;
      }

      group.scaleToWidth(
        group.width / (getSquareRoot(divideBy, divideCount) || 1)
      );
      group.scaleToHeight(
        group.height / (getSquareRoot(divideBy, divideCount) || 1)
      );

      //ADD GROUP TO CANVAS
      canvas.add(group);
      // group.center();
      // canvas.centerObject(group);
      group.set({
        left: group.left / (getSquareRoot(divideBy, divideCount) || 1),
        top: group.top / (getSquareRoot(divideBy, divideCount) || 1),
      });
      const groupPos = {
        left: group.left,
        top: group.top,
      };
      group.setCoords();
      // canvas.renderAll();

      // UNGROUP OBJECTS
      group.ungroupOnCanvas();
      canvas.remove(group);

      // WHILE UPLOADING SVG PROJECT. IS ONLY FOR SVG FILE
      if (file.viewBoxWidth) {
        const svgGroup = canvas.getObjects()[0];
        const items = svgGroup._objects;

        // TEXTS
        const texts = items.filter((o) => o instanceof fabric.Text);
        const restObjects = items.filter((o) => !(o instanceof fabric.Text));

        // LOOP THROUGH ALL TEXTS, CLONE THEM, AND ADD TO CANVAS
        for (const text of texts) {
          const textContent = text.text;
          const textObj = text.toObject();
          delete textObj.text;
          delete textObj.type;
          const clonedTextObj = JSON.parse(JSON.stringify(textObj));

          // Determine whether to use Textbox or IText
          const useTextbox =
            textContent.length > 25 ||
            (textContent.match(/ /g) || []).length > 6;
          const textObject = useTextbox
            ? new fabric.Textbox(textContent, clonedTextObj)
            : new fabric.IText(textContent, clonedTextObj);

          const matrix = svgGroup.calcTransformMatrix();
          const point = new fabric.Point(text.left, text.top);
          const transformedPoint = fabric.util.transformPoint(point, matrix);

          textObject.set({
            left: transformedPoint.x,
            top: transformedPoint.y,
            scaleX: text.scaleX * svgGroup.scaleX,
            scaleY: text.scaleY * svgGroup.scaleY,
            fontFamily: "Arial Nova",
            ...(textObject.stroke?.colorStops ? { stroke: null } : {}),
          });
          textObject.dirty = true;
          textObject.setCoords();
          canvas.add(textObject);
          // canvas.renderAll();
        }

        // REMOVE TEXTS FROM GROUP
        for (const text of texts) {
          svgGroup.remove(text);
        }

        for (const item of items) {
          item.set({
            perPixelTargetFind: true,
            ...(item.stroke?.colorStops ? { stroke: null } : {}),
          });
        }

        //LOCK SVGGROUP MOVEMENT
        svgGroup.set({
          lockMovementX: true,
          lockMovementY: true,
          noScaleCache: true,
          objectCaching: true,
        });
        svgGroup.setCoords();

        canvas.renderOnAddRemove = true;
        canvas.requestRenderAll();
        return true;
      }
      // canvas.requestRenderAll();

      //SET CANVAS BACKGFOUND IMAGE IF ANY OR COLOR
      if (file?.backgroundImage) {
        const bg = file.backgroundImage;

        if (bg.type === "image") {
          document.dispatchEvent(
            new CustomEvent("backgroundImageLoading", {
              detail: { bg },
            })
          );

          fabric.util.enlivenObjects([bg], function (objects) {
            const img = objects[0];

            if (img && img.getElement()) {
              const el = img.getElement();

              // Check if the image has already finished loading
              if (!el.complete) {
                el.onload = function () {
                  applyBackground(img);
                  document.dispatchEvent(
                    new CustomEvent("backgroundImageLoaded", {
                      detail: { bg, success: true },
                    })
                  );
                };
                el.onerror = function () {
                  console.error("❌ Failed to load background image.");
                  document.dispatchEvent(
                    new CustomEvent("backgroundImageLoaded", {
                      detail: { bg, success: false },
                    })
                  );
                };
              } else {
                applyBackground(img);
                document.dispatchEvent(
                  new CustomEvent("backgroundImageLoaded", {
                    detail: { bg, success: true },
                  })
                );
              }
            } else {
              console.error("⚠️ Invalid background image object.");
              document.dispatchEvent(
                new CustomEvent("backgroundImageLoaded", {
                  detail: { bg, success: false },
                })
              );
            }
          });
        } else {
          canvas.setBackgroundColor(bg.src, () => canvas.renderAll());
        }
      } else if (file?.background) {
        canvas.setBackgroundColor(file.background, () => canvas.renderAll());
      }

      function applyBackground(img) {
        img.set({
          originX: "left",
          originY: "top",
          crossOrigin: "anonymous",
        });

        img.scaleToWidth(canvas.width + 3);
        img.scaleToHeight(canvas.height + 3);
        img.setCoords();

        canvas.setBackgroundImage(
          img,
          () => {
            canvas.requestRenderAll();
          },
          { crossOrigin: "anonymous" }
        );
      }
    }
    
    // RE-ENABLE RENDER ON ADD
    canvas.renderOnAddRemove = true;
    canvas.requestRenderAll();

  } catch (error) {
    console.log(error);
    canvas.renderOnAddRemove = true; // Ensure re-enabled on error
  }
}

//CREATE PROJECT
function createProject(selector, showEditor) {
  var create_project_btn = selector.querySelector("#createProjectBtn");
  var create_project_form = selector.querySelector(".create-project-form");

  create_project_form.onsubmit = function (e) {
    e.preventDefault();

    var width = this.width.value;
    var height = this.height.value;

    if (width == "" || height == "") {
      alert("All fields are required");
      return;
    }

    // //DONT EXIST 700PX
    // if(+width > 700 || +height > 700){
    //   alert("Width or height cannot be greater than 700px");
    //   return;
    // }

    var project = {
      dimension: {
        width,
        height,
      },
      objects: [],
    };

    createCanvasDimension(canvas, width, height, (result) => {
      if (result.success) {
        try {
          if (showEditor) {
            window.AppNavigation.hideAllPages();
          }
          window.activeTemplate = null;
          window.currentTemplate = { license: 'free'};
        } catch (error) {
          alert(`Something went wrong while creating dimensions. try again`);
          return;
        }
      } else {
        alert(result.message);
        return;
      }
    });
  };
}
//_______________________________________END

//CREATE PROJECT DIMENSIONS FROM PRESETS
function createProjectPresets(selector, showEditor) {
  var presets = selector.querySelectorAll(".preset");

  presets.forEach((preset) => {
    preset.onclick = function () {
      var width = this.dataset.width;
      var height = this.dataset.height;

      createCanvasDimension(canvas, width, height, (result) => {
        if (result.success) {
          try {
            if (showEditor) {
              window.AppNavigation.hideAllPages();
            }
            window.activeTemplate = null;
            window.currentTemplate = { license: 'free'};
          } catch (error) {
            alert(`Something went wrong while creating dimensions. try again`);
            return;
          }
        } else {
          alert(result.message);
          return;
        }
      });
    };
  });
}

//IMPORT PSD FILE
function importPSDFile(selector, showEditor) {
  var upload_input = selector.querySelector("#upload_input");
  var upload_psd_project = selector.querySelector(".upload-psd-project");

  upload_psd_project.onclick = function () {
    // ✅ PREMIUM CHECK
    if (!window.Premium?.isUserPremium) {
      window.Premium?.showPremiumContainer?.();
      return;
    }

    upload_input.click();

    upload_input.oninput = function (i) {
      var blob_data = i.target.files[0];

      //get file type
      let file_format = blob_data.name
        .slice(blob_data.name.lastIndexOf("."))
        ?.toLowerCase();

      if (file_format != ".psd") {
        alert(`File format is not supported`);
        return;
      }

      var reader = new FileReader();
      reader.readAsArrayBuffer(blob_data);
      reader.onload = async (file) => {
        file = file.target.result;

        try {
          // let mypsd = await readPsd(file);
          // console.log(mypsd, "mypsd");
          // //convert unit8array to blob
          // let blob1 = new Blob([new Uint8Array(mypsd.linkedFiles[1].data)], {
          //   type: mypsd.linkedFiles[1].type == "SVG" ? "image/svg+xml" : "image/png",
          // });
          // if(mypsd.linkedFiles[1].type == "SVG"){
          //   let reader = new FileReader();
          //   reader.readAsText(blob1);
          //   reader.onload = function (e) {
          //     let svg = e.target.result;
          //     fabric.loadSVGFromString(svg, function (objects, options) {
          //       console.log(objects, "objects");
          //       var obj = fabric.util.groupSVGElements(objects, options);
          //       console.log(obj, "obj");
          //       canvas.add(obj);
          //       canvas.requestRenderAll();
          //     });
          //   };
          // }
          // return;

          let psd = await Psd.parse(file);
          let psd_json = await psdToJson(psd);
          // console.log(psd_json, "psd_json");

          //POPULATE THE PROJECT FILE
          let projectData;
          if (psd_json) {
            projectData = {
              dimension: psd_json.dimension || {
                width: psd.width,
                height: psd.height,
              },
              ...JSON.parse(psd_json),
              title: psd.name,
            };
          }

          //check if project dimension is available
          if (!projectData.dimension?.width && !projectData.dimension?.height) {
            alert(`File dimension is not supported`);
            return;
          }

          createCanvasDimension(
            canvas,
            projectData.dimension?.width,
            projectData.dimension?.height,
            async (result) => {
              if (result.success) {
                try {
                  if (showEditor) {
                    window.AppNavigation.hideAllPages();
                  }

                  window.activeTemplate = null;
                  window.currentTemplate = { license: 'free'};

                  enlivenObjectsToCanvas(
                    canvas,
                    projectData.objects,
                    projectData
                  );

                  //SET CANVAS BACKGFOUND IMAGE IF ANY OR COLOR
                  if (projectData?.backgroundImage) {
                    let bg = projectData.backgroundImage;
                    if (bg.type == "image") {
                      fabric.util.enlivenObjects([bg], function (objects) {
                        const img = objects[0];
                        img.set({
                          width: canvas.width,
                          height: canvas.height,
                          originX: "left",
                          originY: "top",
                        });
                        img.setCoords();
                        canvas.setBackgroundImage(
                          img,
                          canvas.renderAll.bind(canvas),
                          {
                            crossOrigin: "anonymous",
                          }
                        );
                        canvas.requestRenderAll();
                      });
                    } else {
                      canvas.setBackgroundColor(bg.src);
                    }
                  }

                  // canvas.requestRenderAll();
                } catch (error) {
                  console.log(error, "error");
                  alert(
                    `Something went wrong while creating dimensions. try again`
                  );
                  return;
                }
              } else {
                alert(result.message);
                return;
              }
            }
          );
        } catch (error) {
          console.log(error, "error");
          alert(`Something went wrong while importing PSD file. try again`);
          return;
        }
      };
      reader.onerror = (err) => {
        console.log(`Upload project err: ${err}`);
        alert("Upload project something went wrong! Try again");
        return;
      };
    };
  };
}

//IMPORT SVG FILE
function importSVGFile(selector, showEditor) {
  var upload_input = selector.querySelector("#upload_input");
  var upload_svg_project = selector.querySelector(".upload-svg-project");

  try {
    upload_svg_project.onclick = function () {
      // ✅ PREMIUM CHECK
      if (!window.Premium?.isUserPremium) {
        window.Premium?.showPremiumContainer?.();
        return;
      }

      upload_input.click();

      upload_input.oninput = function (i) {
        var blob_data = i.target.files[0];

        //get file type
        let file_format = blob_data.name
          .slice(blob_data.name.lastIndexOf("."))
          ?.toLowerCase();

        if (file_format != ".svg") {
          alert(`File format is not supported`);
          return;
        }

        var reader = new FileReader();
        reader.readAsText(blob_data);
        reader.onload = function (file) {
          file = file.target.result;

          fabric.loadSVGFromString(file, function (objects, options) {
            if (!options.width || !options.height)
              throw {
                message: `Your SVG file may either invalid or missed dimension`,
              };

            //RETURN IF OBJECT ARE GREATER THAN 350 OBJECTS
            if (
              (typeof cordova != "undefined" && objects.length > 350) ||
              objects.length > 5000
            ) {
              alert(
                `Your SVG file is too big. Please try to reduce the number of objects[${objects.length}].`
              );
              return;
            }

            createCanvasDimension(
              canvas,
              options.width,
              options.height,
              async (result) => {
                if (result.success) {
                  try {
                    if (showEditor) {
                      window.AppNavigation.hideAllPages();
                    }
                    window.activeTemplate = null;
                    window.currentTemplate = { license: 'free'};
                    //UPDATE THE CHILD CLIPAYH OBJECT TO BE FABRIC.JS OBJECT
                    // for(const obj of objects) {
                    //   console.log(222)
                    //   if (obj.clipPath) {
                    //       fabric.util.enlivenObjects([obj.clipPath], function(arg1) {
                    //           console.log(111)
                    //           obj.clipPath = arg1[0];
                    //       })
                    //   }
                    // }
                    // console.log(333)

                    var obj = fabric.util.groupSVGElements(objects, {
                      ...options,
                      type: "group",
                      isEditable: true,
                    });
                    await adjustObjects([obj], obj);
                  } catch (error) {
                    throw {
                      message: `Something went wrong while creating dimensions. try again`,
                    };
                    return;
                  }
                } else {
                  throw { message: result.message };
                  return;
                }
              }
            );
          });
        };
        reader.onerror = (err) => {
          console.log(`Upload project err: ${err}`);
          throw { message: "Upload project something went wrong! Try again" };
          return;
        };
      };
    };
  } catch (error) {
    console.log(error);
    if (error.message) alert(error.message);
  }
}
