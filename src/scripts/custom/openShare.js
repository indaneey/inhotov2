var reducer = new window.ImageBlobReduce({
  pica: window.ImageBlobReduce.pica({ features: ["js", "wasm", "ww"] }),
});

var app = {
  initialize: function () {
    document.addEventListener(
      "deviceready",
      this.onDeviceReady.bind(this),
      false
    );
  },

  onDeviceReady: function () {
    console.log("Device ready");

    // ANDROID: Listen for new intents using napolitano/cordova-plugin-intent
    if (window.plugins && window.plugins.intent) {
      // Get launch intent
      window.plugins.intent.getCordovaIntent(
        function (intent) {
          app.handleAndroidIntent(intent);
        },
        function (err) {
          console.warn("No launch intent", err);
        }
      );

      // Listen for new intents while app is alive
      window.plugins.intent.setNewIntentHandler(app.handleAndroidIntent);
    }
  },

  // ANDROID: Handle shared/opened file
  handleAndroidIntent: function (intent) {
    console.log("Android intent received:", intent);

    if (!intent) {
      return;
    }

    // Try to extract URI from extras or data
    let uri = null;
    if (intent.extras && intent.extras["android.intent.extra.STREAM"]) {
      uri = intent.extras["android.intent.extra.STREAM"];
    } else if (intent.data) {
      uri = intent.data;
    }

    if (uri) {
      console.log("File URI:", uri);
      window.resolveLocalFileSystemURL(
        uri,
        function (fileEntry) {
          app.processFile(fileEntry);
        },
        function (err) {
          console.error("Failed to resolve file:", err);
        }
      );
    } else {
      console.warn("No file URI found in intent:", intent);
    }
  },
};

app.initialize();

// --------------------------------------------------
// iOS: Handle files shared/opened into the app
// --------------------------------------------------
window.handleOpenURL = function (url) {
  setTimeout(function () {
    console.log("iOS file received:", url);

    window.resolveLocalFileSystemURL(
      url,
      function (fileEntry) {
        app.processFile(fileEntry);
      },
      function (err) {
        console.error("Error resolving file:", err);
      }
    );
  }, 0);
};

// Convert base64 to Blob
function base64ToBlob(base64) {
  const parts = base64.split(",");
  const mime = parts[0].match(/:(.*?);/)[1];
  const binary = atob(parts[1]);
  const array = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }

  return new Blob([array], { type: mime });
}

// --------------------------------------------------
// Shared file processor (both iOS & Android)
// --------------------------------------------------
app.processFile = function (fileEntry) {
  // Wrap in setTimeout to ensure main thread is not blocked immediately upon intent receiving
  setTimeout(() => {
    console.log("Processing file:", fileEntry.toURL());

    fileEntry.file(function (file) {

    var reader = new FileReader();

    if (
      file.type.startsWith("image/") &&
      !file.type.startsWith("image/svg+xml")
    ) {
      reader.onloadend = function (evt) {
        var base64Img = evt.target.result;
        console.log("Loaded image", file);
        const newFile = base64ToBlob(base64Img);
        console.log(newFile, "newFile");
        reducer
          .toBlob(newFile, {
            unsharpAmount: 50,
            unsharpRadius: 0.6,
            unsharpThreshold: 2,
            max: 1200,
            alpha: true,
          })
          .then((pic) => {
            // console.log(pic)
            // document.querySelector('.he').src = URL.createObjectURL(pic)
            // addImageInCanvas(URL.createObjectURL(pic))

            // console.log(pic, 'pic')
            //read image as base64URL
            let readImage = new FileReader();
            readImage.readAsDataURL(pic);
            readImage.onload = (img) => {
              // console.log(img, 'img')
              var fake_image = new Image();
              fake_image.onload = () => {
                var min_dimension = Math.min(
                  fake_image.width,
                  fake_image.height
                );
                var max_dimension = Math.max(
                  fake_image.width,
                  fake_image.height
                );
                var min_canvas_dimension = Math.min(
                  canvas.getWidth(),
                  canvas.getHeight()
                );
                var max_canvas_dimension = Math.max(
                  canvas.getWidth(),
                  canvas.getHeight()
                );
                var scale_factor = 200 / min_dimension;

                window.AppNavigation.hideAllPages();

                var image_add = new fabric.Image(fake_image);
                image_add.scale(scale_factor);
                canvas.centerObject(image_add);
                canvas.add(image_add).setCoords;
                canvas.requestRenderAll();
                canvas.renderAll.bind(canvas);
              };
              fake_image.onerror = (err) => {
                console.log(err);
              };
              fake_image.crossOrigin = "anonymous";
              fake_image.src = img.target.result;
            };
          })
          .catch((err) => {
            console.log(err);
          });
      };
      reader.readAsDataURL(file);
    } else if (file.type.startsWith("image/svg+xml")) {
      reader.onloadend = function (evt) {
        fabric.loadSVGFromString(
          evt.target.result,
          function (objects, options) {
            //RETURN IF OBJECT ARE GREATER THAN 350 OBJECTS
            if (objects.length > 350) {
              alert(
                `Your SVG file is too big. Please try to reduce the number of objects[${objects.length}].`
              );
              return;
            }
            var obj = fabric.util.groupSVGElements(objects, {
              ...options,
              noScaleCache: true,
              objectCaching: true,
            });
            //set prototype to group for svg shape
            if (obj.isType("group")) {
              // obj.fromSVG = true
              obj.isEditable = true;
            } else {
              obj.fromSVG = false;
            }
            obj
              .set({
                left: 0,
                top: 0,
                scaleX: 1,
                scaleY: 1,
              })
              .setCoords();

            //BASED ON THE CANVAS SIZE SET THE SCALE FACTOR
            var min_dimension = Math.min(obj.width, obj.height);
            var max_dimension = Math.max(obj.width, obj.height);
            var min_canvas_dimension = Math.min(
              canvas.getWidth(),
              canvas.getHeight()
            );
            var max_canvas_dimension = Math.max(
              canvas.getWidth(),
              canvas.getHeight()
            );
            var scale_factor = 200 / min_dimension;

            obj.scale(scale_factor);

            canvas.add(obj);
            canvas.centerObject(obj);
            canvas.requestRenderAll();
            canvas.renderAll.bind(canvas);
          }
        );
      };
      reader.readAsText(file);
    } else if (
      file.type === "application/json" ||
      file.name.endsWith(".json")
    ) {
      reader.onloadend = function (evt) {
        try {
          var jsonData = JSON.parse(evt.target.result);
          console.log("Loaded JSON:", jsonData);

          let projectData;
          if (jsonData.project) {
            projectData = {
              dimension: jsonData.project.dimension,
              ...jsonData.project.data,
              title: jsonData.project.name,
            };
          }

          let project = projectData || jsonData;

          if (!project.dimension?.width && !project.dimension?.height) {
            alert("Invalid project file. Missing dimensions.");
            return;
          }

          // CREATE CANVAS -- THIS FUNCTION IS IN THE CREATE_PROJECT.JS FILE
          window.toCreateCanvasDimension(
            canvas,
            project.dimension?.width,
            project.dimension?.height,
            (result) => {
              if (result.success) {
                window.AppNavigation.hideAllPages();

                // ADD OBJECTS TO CANVAS -- THIS FUNCTION IS IN THE CREATE_PROJECT.JS FILE
                window.enlivenObjectsToCanvas(canvas, project.objects, project);

                //SET ACTIVE TEMPLATE
                window.activeTemplate = project.title;
                window.activeUserModifiedTemplate = null;
              } else {
                console.log(result.message);
                throw {
                  message: result.message,
                };
              }
            }
          );
        } catch (err) {
          console.error("Invalid JSON", err);
        }
      };
      reader.readAsText(file);
    } else {
      console.warn("Unsupported file type:", file.type, file.name);
    }
  });
  }, 0);
};

// --------------------------------------------------
// Cleanup helper - delete the temp copy
// --------------------------------------------------
app.cleanupTempFile = function (fileEntry) {
  fileEntry.remove(
    function () {
      console.log("Temporary file removed:", fileEntry.fullPath);
    },
    function (err) {
      console.error("Failed to remove temp file:", err);
    }
  );
};
