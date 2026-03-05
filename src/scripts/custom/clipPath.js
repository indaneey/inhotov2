function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
    img.crossOrigin = "anonymous";
    console.log(img, "img");
  });
}
async function clipPathImage(
  canvas,
  clip_canvas,
  object,
  clipPath,
  first_init,
  callback
) {
  //AUTOMATICALLY OPEN IMAGEFINDER
  change_image();
  console.log(object, "object 1");
  console.log(clipPath, "clipPath 1");
  //IMAGE HOLDER BLOB URL
  if (!object || object?.src?.includes("/assets/imageholder")) {
    const imageHolder = await loadImage("../assets/imageholder.png");
    console.log(imageHolder, "imageHolder");
    const imageplaceholder = new fabric.Image(imageHolder);
    object = imageplaceholder;
  }

  const store_canvas_data = canvas.toJSON([
    "lockMovementX",
    "lockMovementY",
    "lockRotation",
    "lockScalingX",
    "lockScalingY",
    "lockUniScaling",
    "selectable",
    "perPixelTargetFind",
    "allowTouchScrolling",
    "clipData",
    "fromSVG",
    "maxTextChars",
    "isEditable",
  ]);
  // const store_canvas_size = canvas.getBoundingRect()

  let image_size = object;
  if (!first_init.active) {
  } else {
    image_size = object.getBoundingRect(true);
  }

  // console.log(clip_canvas, 'clip canvas')

  //SET CLIP CANVAS SIZE TO IMAGE SIZE BUT THE SIZE DOES NOT EXCEED USER DEVICE SIZE
  const maxCanvasWidth = 400;
  const maxCanvasHeight = 400;
  const minCanvasWidth = 300;
  const minCanvasHeight = 300;

  //
  function getCanvasSize(width, height) {
    if (width > maxCanvasWidth) {
      width = maxCanvasWidth;
    } else if (width < minCanvasWidth) {
      width = minCanvasWidth;
    }
    if (height > maxCanvasHeight) {
      height = maxCanvasHeight;
    } else if (height < minCanvasHeight) {
      height = minCanvasHeight;
    }
    return { width, height };
  }

  //SET IMAGE SIZE AND MAINTAIN ASPECT RATIO OF IMAGE SIZE TO FIT THE CANVAS SIZE
  function getImageSize(
    canvas_width,
    canvas_height,
    image_width,
    image_height
  ) {
    let width = 0;
    let height = 0;
    if (image_width > image_height) {
      width = canvas_width;
      height = image_height * (width / image_width);
    } else {
      height = canvas_height;
      width = image_width * (height / image_height);
    }
    return { width, height };
  }

  // console.log(image_size.width, 'image size width')
  // console.log(image_size.height, 'image size height')

  //reset
  // clip_canvas.setHeight(image_size.height)
  // clip_canvas.setWidth(image_size.width)

  //clear canvas
  clip_canvas.clear();

  clip_canvas.preserveObjectStacking = true;

  const scaleSlider = document.getElementById("clip_scale_range");

  //compose object to fabric object

  if (first_init.active) {
    //UPDATE CLIPPATH SIZE TO MATH IT'S CACHE SIZE IF EXIST
    // if(clipPath.cacheWidth && clipPath.cacheHeight){
    //     clipPath.set({
    //         width: clipPath.cacheWidth,
    //         height: clipPath.cacheHeight,
    //     })
    // }
    // canvas.renderAll()

    //SET CLIP CANVAS SIZE TO IMAGE SIZE BUT THE SIZE DOES NOT EXCEED USER DEVICE SIZE
    let canvas_size = getCanvasSize(object.width, object.height);

    //SET IMAGE SIZE AND MAINTAIN ASPECT RATIO OF IMAGE SIZE TO CANVAS SIZE
    let image_size = getImageSize(
      canvas_size.width,
      canvas_size.height,
      object.width,
      object.height
    );
    //SCALE OBJECT TO FIT CANVAS BUT MAINTAIN ASPECT RATIO
    let scale = 1;
    let clipPath_width = clipPath.cacheWidth || clipPath.width;
    let clipPath_height = clipPath.cacheHeight || clipPath.height;
    if (clipPath_width > clipPath_height) {
      // scale = image_size.width / object.width
      object.scaleToWidth(maxCanvasWidth - 20);
      clipPath.scaleToWidth(maxCanvasWidth - 20);
    } else {
      // scale = image_size.height / object.height
      object.scaleToHeight(maxCanvasHeight - 20);
      clipPath.scaleToHeight(maxCanvasHeight - 20);
    }
    // object.scale(scale)
    object.scaleToWidth(maxCanvasWidth - 20);

    let image_size_scale = object.getBoundingRect();

    // clip_canvas.setHeight(image_size_scale.height)
    // clip_canvas.setWidth(image_size_scale.width)
    clip_canvas.setHeight(maxCanvasHeight);
    clip_canvas.setWidth(maxCanvasWidth);

    //SCALE CLIPpATH TO FIT CANVAS BUT MAINTAIN ASPECT RATIO
    // if(image_size_scale.width > image_size_scale.height){
    //     clipPath.scaleToWidth(image_size_scale.width)
    //     clipPath.scaleToHeight(image_size_scale.height)
    // }
    // else{
    //     clipPath.scaleToWidth(image_size_scale.width -140)
    //     clipPath.scaleToHeight(image_size_scale.height -140)
    // }

    // clipPath.scaleToWidth(maxCanvasWidth - 20)

    object = object;
    object.selectable = false;
    clipPath = clipPath;

    clip_canvas.add(object);
    // clip_canvas.add(clipPath)
    clip_canvas.centerObject(object);
    clip_canvas.centerObject(clipPath);
    object.set({
      // lockMovementY: true,
      // lockMovementX: true,
      originX: "center",
      originY: "center",
    });
    clip_canvas.centerObject(object);

    let shellItem = null;
    var shell = object.clone((item) => {
      shellItem = item;
      item.on("moving", ({ e, transform, pointer }) => {
        //  only because they are absolutePositioned
        object.setPositionByOrigin(item.getCenterPoint(), "center", "center");
      });
      item.on("rotating", ({ e, transform, pointer }) => {
        // console.log(transform, "transform")
        // object.centerRotation = true
        object.set({ angle: item.angle });
      });
      item.on("scaling", ({ e, transform, pointer }) => {
        let { scaleX, scaleY } = item.getObjectScaling();
        object.set({ scaleY: scaleY, scaleX: scaleX });
        clip_canvas.renderAll();
      });

      object.on("selected", () => {});
      item.on("deselected", () => {});

      item.set({
        opacity: 0.2,
        // lockMovementX: true,
        originX: "center",
        originY: "center",
        isShell: true,
      });

      clip_canvas.add(item);
      clip_canvas.centerObject(item);

      clip_canvas.renderAll();
    }, []);
    const addSliderHandler = (e) => {
      const scale = parseFloat(e.target.value);
      object.scale(scale);
      shellItem.scale(scale);
      object.setCoords();
      clip_canvas.requestRenderAll();
    };

    scaleSlider.addEventListener("input", addSliderHandler);

    //clone image for background
    let bg_image = object.toDataURL();
    // clip_canvas.setBackgroundImage(bg_image, clip_canvas.renderAll.bind(clip_canvas), {
    //     opacity: 0.3
    // })

    clipPath
      .set({
        absolutePositioned: true,
        opacity: 1,
        fill: "",
        // originX: 'center',
        // originY: 'center',
        // dirty: true,
      })
      .setCoords();

    // clip_canvas.centerObject(clipPath)

    clipPath.statefullCache = true;

    object.clipPath = clipPath;

    // clipPath.excludeFromExport = true

    clip_canvas.renderAll();
  } else {
    //CONVERT OBJECT && CLIPPATH TO FABRIC OBJECT
    fabric.util.enlivenObjects([object, clipPath], (element) => {
      object = element[0];
      clipPath = element[1];

      console.log(object, "object");
      console.log(clipPath, "clipPath");

      //SET CLIP CANVAS SIZE TO IMAGE SIZE BUT THE SIZE DOES NOT EXCEED USER DEVICE SIZE
      let canvas_size = getCanvasSize(object.width, object.height);

      //SET IMAGE SIZE AND MAINTAIN ASPECT RATIO OF IMAGE SIZE TO CANVAS SIZE
      let image_size = getImageSize(
        canvas_size.width,
        canvas_size.height,
        object.width,
        object.height
      );
      //SCALE OBJECT TO FIT CANVAS BUT MAINTAIN ASPECT RATIO
      let scale = 1;
      let clipPath_width = clipPath?.cacheWidth || clipPath?.width;
      let clipPath_height = clipPath?.cacheHeight || clipPath?.height;
      if (clipPath_width > clipPath_height) {
        // scale = image_size.width / object.width
        object.scaleToWidth(maxCanvasWidth - 20);
        clipPath.scaleToWidth(maxCanvasWidth - 20);
      } else {
        // scale = image_size.height / object.height
        object.scaleToHeight(maxCanvasHeight - 20);
        clipPath.scaleToHeight(maxCanvasHeight - 20);
      }
      // object.scale(scale)
      object.scaleToWidth(maxCanvasWidth - 20);

      let image_size_scale = object.getBoundingRect();

      // clip_canvas.setHeight(image_size_scale.height)
      // clip_canvas.setWidth(image_size_scale.width)
      clip_canvas.setHeight(maxCanvasHeight);
      clip_canvas.setWidth(maxCanvasWidth);

      //SCALE CLIPpATH TO FIT CANVAS BUT MAINTAIN ASPECT RATIO
      // if(image_size_scale.width > image_size_scale.height){
      //     clipPath.scaleToWidth(image_size_scale.width)
      //     clipPath.scaleToHeight(image_size_scale.height)
      // }
      // else{
      //     clipPath.scaleToWidth(image_size_scale.width -140)
      //     clipPath.scaleToHeight(image_size_scale.height -140)
      // }

      // clipPath.scaleToWidth(maxCanvasWidth - 20)
      // clipPath.scaleToHeight(maxCanvasHeight - 20)

      clip_canvas.add(object);
      // clip_canvas.add(clipPath)
      clip_canvas.centerObject(object);
      clip_canvas.centerObject(clipPath);
      object.set({
        // lockMovementY: true,
        // lockMovementX: true,
        originX: "center",
        originY: "center",
      });
      clip_canvas.centerObject(object);

      let shellItem = null;
      var shell = object.clone((item) => {
        shellItem = item;
        item.set({
          opacity: 0.2,
          // lockMovementX: true,
          originX: "center",
          originY: "center",
          isShell: true,
        });

        clip_canvas.add(item);
        clip_canvas.centerObject(item);

        clip_canvas.renderAll();

        item.on("moving", ({ e, transform, pointer }) => {
          //  only because they are absolutePositioned
          object.setPositionByOrigin(item.getCenterPoint(), "center", "center");
          clip_canvas.renderAll();
        });
        item.on("rotating", ({ e, transform, pointer }) => {
          // console.log(transform, "transform")
          // object.centerRotation = true
          object.set({ angle: item.angle });
          clip_canvas.renderAll();
        });
        item.on("scaling", ({ e, transform, pointer }) => {
          let { scaleX, scaleY } = item.getObjectScaling();
          object.set({ scaleY: scaleY, scaleX: scaleX });
          clip_canvas.renderAll();
        });

        object.on("selected", () => {});
        item.on("deselected", () => {});
      });

      const addSliderHandler = (e) => {
        const scale = parseFloat(e.target.value);
        object.scale(scale);
        shellItem.scale(scale);
        object.setCoords();
        clip_canvas.requestRenderAll();
      };

      scaleSlider.addEventListener("input", addSliderHandler);

      //clone image for background
      // let bg_image = object.toDataURL()
      // clip_canvas.setBackgroundImage(bg_image, clip_canvas.renderAll.bind(clip_canvas), {
      //     opacity: 0.3
      // })

      clipPath
        .set({
          absolutePositioned: true,
          opacity: 1,
          fill: "",
          // originX: 'center',
          // originY: 'center',
        })
        .setCoords();

      clip_canvas.renderAll();

      // object.clipPath = clipPath
      object
        .set({
          clipPath: clipPath,
        })
        .setCoords();

      clipPath.excludeFromExport = true;

      clip_canvas.renderAll();
    });
  }

  //readd clip data

  // console.log(clip_canvas)

  //show the clip canvas
  const clip_canvas_container = document.querySelector(
    ".clip_canvas_container"
  );
  clip_canvas_container.style.display = "block";
  let clip_container = document.querySelector(".clip_container");
  let clip_save = document.getElementById("clip_save_btn");
  let clip_close = document.getElementById("clip_close_btn");
  let clip_change_image = document.getElementById("clip_change_image_btn");

  //SCALE SLIDER
  const resetSlider = (val = 1) => {
    scaleSlider.value = val;
  };
  resetSlider(object.scaleX);

  clip_save.addEventListener("click", saveClip);

  async function saveClip() {
    clip_canvas.toDataURL();

    let targetCord = first_init.target?.getBoundingRect();
    // console.log(object.getSrc(), 'object');

    const multiplier = 2; // Adjust this value as needed

    let new_image_url = new Image();
    // clipPath.absolutePositioned = false;

    //REMOVE ISHELL OBJECT
    clip_canvas.getObjects().forEach((item) => {
      if (item.isShell) {
        clip_canvas.remove(item);
      }
    });

    new_image_url.src = clip_canvas.toDataURL({
      // left: (clipPath.left > object.left ? clipPath.left - object.left : object.left - clipPath.left) * multiplier,
      // top: (clipPath.top > object.top ? clipPath.top - object.top : object.top - clipPath.top) * multiplier,
      // width: (clipPath.cacheWidth || clipPath.width) * multiplier,
      // height: (clipPath.cacheHeight || clipPath.height) * multiplier,
      left: clipPath.left,
      top: clipPath.top,
      width: clipPath.width * clipPath.scaleX,
      height: clipPath.height * clipPath.scaleY,
      // originX: 'center',
      // originY: 'center',
      multiplier: multiplier,
    });

    // SCALE IMAGE TO FIT CLIPPATH

    // Create a new fabric object
    let new_image = null;
    fabric.Image.fromURL(new_image_url.src, (image) => {
      new_image = image;

      // Append clipPath to new image
      new_image.clipData = {
        clipBody: object.toJSON(),
        clipChild: clipPath.toJSON(),
      };

      // new_image.perPixelTargetFind = true;

      if (first_init.active) {
        //UPDATE IMAGE TO USE CLIPATH PROPERTIES
        new_image.set({
          scaleX: 0.3,
          scaleY: 0.3,
        });

        canvas.add(new_image);
        canvas.centerObject(new_image);
        canvas.remove(object);
        canvas.remove(clipPath);
        clip_canvas.clear();
      } else {
        first_init.target.setSrc(new_image.getSrc(), (img) => {
          first_init.target.set({
            clipData: {
              clipBody: object.toJSON(),
              clipChild: clipPath.toJSON(),
            },
          });
          // first_init.target.perPixelTargetFind = true;
          first_init.target.setCoords();
          canvas.renderAll();
        });
        // first_init.target.scaleToWidth(first_init.target.width * 0.3);
        clip_canvas.clear();
      }

      clip_canvas_container.style.display = "none";
      clip_save.removeEventListener("click", saveClip);
    });

    callback?.(true);
  }

  //cancel clip
  clip_close.addEventListener("click", (e) => {
    //remove clipPath from object
    if (first_init.active) {
      object.clipPath = null;

      clipPath
        .set({
          absolutePositioned: false,
          opacity: 1,
          fill: "white",
        })
        .setCoords();

      clipPath.excludeFromExport = false;

      canvas.renderAll();
    }

    clip_canvas.clear();

    clip_canvas_container.style.display = "none";

    //remove listerner
    clip_close.removeEventListener("click", () => {});
    clip_change_image.removeEventListener("click", change_image);
    clip_save.removeEventListener("click", saveClip);

    callback?.(false);
  });

  //change image
  clip_change_image.addEventListener("click", change_image);
}
window.clipPathImage = clipPathImage;

async function change_image(e) {
  //CREATE INPUT ELEMENT
  let input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";

  input.click();

  //LOAD IMAGE
  input.addEventListener("change", uploadImage);

  function uploadImage(e) {
    let file = e.target.files[0];
    reducer
      .toBlob(file, {
        unsharpAmount: 50,
        unsharpRadius: 0.6,
        unsharpThreshold: 2,
        max: 1000,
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
            //GET IMAGES IN THE CLIP CANVAS
            let clip_canvas_images = clip_canvas.getObjects();
            clip_canvas_images.forEach((image) => {
              if (image.type == "image") {
                //CHANGE IMAGE SRC
                image.setElement(fake_image);
                image.setCoords();
              }
            });

            clip_canvas.requestRenderAll();
            clip_canvas.renderAll.bind(clip_canvas);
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
  }

  //REMOVE INPUT ELEMENT
  input.remove();
}

canvas.on("mouse:dblclick", editClipPath);
//SET EDIT CLIP PATH TO GLOBAL FUNCTION
window.editClipPath = editClipPath;

async function editClipPath(e, callback) {
  let target = null;
  if (e instanceof fabric.Object) target = e;
  else target = e?.target || canvas.getActiveObject();
  // console.log(target)
  let clipData = target?.clipData;
  if (!clipData) return false;

  if (clipData.clipBody) {
    let clipBody = clipData.clipBody;
    let clipChild = clipData.clipChild;

    // canvas.add(fabric.Image.fromURL(clipBody.src))
    // canvas.renderAll()
    // console.log(clipBody.src, 'src')
    // console.log(fabric.util.object.clone(clipBody), 'serelized')

    //remove clippath from clipBody image
    clipBody.clipPath = null;

    await clipPathImage(
      canvas,
      clip_canvas,
      clipBody,
      clipChild,
      {
        active: false,
        target: target,
      },
      callback
    );
  }
}
var reducer = new window.ImageBlobReduce({
  pica: window.ImageBlobReduce.pica({ features: ["js", "wasm", "ww"] }),
});
