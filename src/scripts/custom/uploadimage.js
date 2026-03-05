import { iPanel } from "./iPanel";
import { alert, confirm, prompt, beep } from "./dialogs";

var modifyBar = document.querySelector(".modifyBar");
const uploadImageIcon = document.getElementById("uploadImageIcon");

var upload_image_panel = new iPanel("upload-image");

upload_image_panel.template = `<div>
                                <input type="file" name="" id="add_new_image_input" hidden>
                                <button class="upload-photo btn">Upload Image</button> <br>
                                <label style="font-size: .5rem; padding: 0px; font-style: italic; margin: ;" for="">Upload from your device storage!</label>
                                </div>
                                 <div class="search_unsplash">
                                <form>
                                <input type="search" name="searchunplash" class="search_unsplash_input" placeholder="search photos..">
                                <button class="search_unsplash_submit btn" type="submit"><i  class="fas fa-search"></i></button>
                                </form>
                                </div>
                                <div class="request-photo-api-container">
                                <small>Download online photos</small>
                                <div class="request-photo-api">

                                </div>
                                </div>`;

var uplaod_image_panel_container = upload_image_panel.selector;

var check_image_Load = 0;

function uploadImageIconFn(event) {
  if (check_image_Load == 0) {
    upload_image_panel.init({
      tab_name: "Upload Photo",
      panel_icon: '<i  class="fas fa-image"></i>',
    });
    uplaod_image_panel_container = upload_image_panel.selector;
    upload_image_panel.show();
    check_image_Load = 1;
    uploadImageContainer();
  } else {
    upload_image_panel.show();
  }
}

function uploadImageContainer() {
  var request_photo_api =
    uplaod_image_panel_container.querySelector(".request-photo-api");

  var search_unsplash_submit = uplaod_image_panel_container.querySelector(
    ".search_unsplash_submit"
  );
  var search_unsplash_input = uplaod_image_panel_container.querySelector(
    ".search_unsplash_input"
  );
  console.log(search_unsplash_submit);

  search_unsplash_submit.addEventListener("click", searchUnplash);

  var pageNo = 1;
  var pagepre;
  var pagenext;

  function searchUnplash(e) {
    e.preventDefault();
    if (
      search_unsplash_input != undefined &&
      search_unsplash_input.value != ""
    ) {
      pageNo = 1;
      request_photo_api.innerHTML = "";
      if (request_photo_api.previousElementSibling)
        request_photo_api.previousElementSibling.remove();
      if (request_photo_api.nextElementSibling)
        request_photo_api.nextElementSibling.remove();
      var unsplashApiSearch = new XMLHttpRequest();
      unsplashApiSearch.open(
        "GET",
        `https://api.unsplash.com/search/photos?page=${pageNo}&per_page=20&client_id=d_caaxsmfTZS7-yyMeXNY9HaqVy4apMzhTa_wbzNLXw&query=${search_unsplash_input.value}`
      );
      unsplashApiSearch.setRequestHeader("Accept-Version", "v1");
      unsplashApiSearch.onerror = function (err) {
        //console.log(err)
        request_photo_api.innerHTML = "<small>something went wrong!</small>";
      };
      unsplashApiSearch.onload = function (result) {
        if (this.status == 200) {
          result = JSON.parse(result.target.response);
          if (result.total == 0) {
            request_photo_api.innerHTML = "<small>not found!</small>";
            return;
          }
          request_photo_api.insertAdjacentHTML(
            "beforebegin",
            `<small style="font-size: 70%">Total photos found ${result.total}</small>`
          );

          result.results.forEach((element) => {
            //console.log(element)
            //var unsplashfile = uplaod_image_panel_container.createTextNode()
            request_photo_api.innerHTML += `<div class="img-frame">
                                    <img class="image" data-urldownload="${element.urls.regular}&fit=clip&w=600&h=600&client_id=d_caaxsmfTZS7-yyMeXNY9HaqVy4apMzhTa_wbzNLXw" src="${element.urls.thumb}"></img>
                            </div>
                            `;
          });
        }

        unsplashApiSearch.onloadend = function () {
          request_photo_api.insertAdjacentHTML(
            "afterend",
            `  <div class="relpage">
                <span class="pagepre"><i  class="fas fa-arrow-alt-circle-left"></i></span>
                <span class="pagenext"><i  class="fas fa-arrow-alt-circle-right"></i></span>
            </div>`
          );

          pagepre = uplaod_image_panel_container.querySelector(".pagepre");
          pagenext = uplaod_image_panel_container.querySelector(".pagenext");

          pagenext.addEventListener("click", (event) => {
            console.log("Page Next");
            paginationSearchUnsplash(pageNo, event);
            console.log(pageNo);
          });

          if (pageNo <= 1) pagepre.classList.add("unable");
          else {
            pagepre.classList.remove("unable");
          }
          if (pageNo >= result.total_pages) pagenext.classList.add("unable");
          else {
            pagenext.classList.remove("unable");
          }

          pagepre.addEventListener("click", (event) => {
            console.log("Page Next");
            paginationSearchUnsplash(pageNo, event);
            console.log(pageNo);
          });
        };
      };
      unsplashApiSearch.send();
    } else {
      //request_photo_api.innerHTML = '<small>Not mention query</small>'
      unsplashApi();
      // if(request_photo_api.previousElementSibling) request_photo_api.previousElementSibling.remove()
      if (request_photo_api.nextElementSibling)
        request_photo_api.nextElementSibling.remove();
    }
  }

  function paginationSearchUnsplash(page, event) {
    if (event.target.parentElement.className == "pagenext") pageNo++;
    else if (event.target.parentElement.className == "pagepre") pageNo--;

    if (pageNo < 1) pageNo = 1;

    console.log("pagination", pageNo);
    request_photo_api.innerHTML = "";

    var checkParameter =
      search_unsplash_input.value == ""
        ? ""
        : "&query=" + search_unsplash_input.value;

    var unsplashApiSearch = new XMLHttpRequest();

    if (checkParameter != "")
      unsplashApiSearch.open(
        "GET",
        `https://api.unsplash.com/search/photos?page=${page}&per_page=20&client_id=d_caaxsmfTZS7-yyMeXNY9HaqVy4apMzhTa_wbzNLXw${checkParameter}`
      );
    else {
      unsplashApiSearch.open(
        "GET",
        `https://api.unsplash.com/photos?page=${page}&per_page=20&client_id=d_caaxsmfTZS7-yyMeXNY9HaqVy4apMzhTa_wbzNLXw${checkParameter}`
      );
    }

    unsplashApiSearch.setRequestHeader("Accept-Version", "v1");

    unsplashApiSearch.onerror = function (err) {
      //console.log(err)
      request_photo_api.innerHTML = "<small>something went wrong!</small>";
    };
    if (checkParameter != "") {
      unsplashApiSearch.onload = function (result) {
        if (this.status == 200) {
          result = JSON.parse(result.target.response);
          if (result.total == 0) {
            request_photo_api.innerHTML = "<small>not found!</small>";
            return;
          }

          if (pageNo <= 1) pagepre.classList.add("unable");
          else {
            pagepre.classList.remove("unable");
          }
          if (pageNo >= result.total_pages) pagenext.classList.add("unable");
          else {
            pagenext.classList.remove("unable");
          }

          result.results.forEach((element) => {
            //console.log(element)
            //var unsplashfile = uplaod_image_panel_container.createTextNode()
            request_photo_api.innerHTML += `<div class="img-frame">
                                    <img class="image" data-urldownload="${element.urls.regular}&fit=clip&w=600&h=600&client_id=d_caaxsmfTZS7-yyMeXNY9HaqVy4apMzhTa_wbzNLXw" src="${element.urls.thumb}"></img>
                                </div>
                            `;
          });
        }
      };
    } else {
      unsplashApiSearch.onload = function (result) {
        if (this.status == 200) {
          result = JSON.parse(result.target.response);
          if (result.total == 0) {
            request_photo_api.innerHTML = "<small>not found!</small>";
            return;
          }

          if (pageNo <= 1) pagepre.classList.add("unable");
          else {
            pagepre.classList.remove("unable");
          }
          if (pageNo >= result.total_pages) pagenext.classList.add("unable");
          else {
            pagenext.classList.remove("unable");
          }

          result.forEach((element) => {
            // console.log(element.urls.regular, 'element')
            // var unsplashfile = uplaod_image_panel_container.createTextNode()
            request_photo_api.innerHTML += `<div class="img-frame">
                                    <img class="image" data-urldownload="${element.urls.regular}&fit=clip&w=600&h=600&client_id=d_caaxsmfTZS7-yyMeXNY9HaqVy4apMzhTa_wbzNLXw" src="${element.urls.thumb}"></img>
                            </div>
                            `;
          });
        }
      };
    }
    unsplashApiSearch.send();
  }

  function unsplashApi() {
    var unsplashApi = new XMLHttpRequest();
    unsplashApi.open(
      "GET",
      `https://api.unsplash.com/photos?page=${pageNo}&per_page=20&client_id=d_caaxsmfTZS7-yyMeXNY9HaqVy4apMzhTa_wbzNLXw`
    );
    unsplashApi.setRequestHeader("Accept-Version", "v1");
    unsplashApi.onerror = function (err) {
      //console.log(err)
      request_photo_api.innerHTML = "<small>something went wrong!</small>";
    };
    unsplashApi.onload = function (result) {
      if (this.status == 200) {
        result = JSON.parse(result.target.response);
        result.forEach((element) => {
          //console.log(element)
          //var unsplashfile = uplaod_image_panel_container.createTextNode()
          // console.log(element)

          request_photo_api.innerHTML += `<div class="img-frame">
                                <img class="image" data-urldownload="${element.urls.regular}&fit=clip&w=600&h=600&client_id=d_caaxsmfTZS7-yyMeXNY9HaqVy4apMzhTa_wbzNLXw" src="${element.urls.thumb}"></img>
                        </div>
                        `;
        });
        if (typeof pagepre && typeof pagenext !== "undefined") {
          if (pageNo <= 1) pagepre.classList.add("unable");
          else {
            pagepre.classList.remove("unable");
          }
          if (pageNo >= result.total_pages) pagenext.classList.add("unable");
          else {
            pagenext.classList.remove("unable");
          }
        }
      }
    };
    unsplashApi.onloadend = function () {
      request_photo_api.insertAdjacentHTML(
        "afterend",
        `  <div class="relpage">
            <span class="pagepre"><i  class="fas fa-arrow-alt-circle-left"></i></span>
            <span class="pagenext"><i  class="fas fa-arrow-alt-circle-right"></i></span>
        </div>`
      );

      pagepre = uplaod_image_panel_container.querySelector(".pagepre");
      pagenext = uplaod_image_panel_container.querySelector(".pagenext");

      pagenext.addEventListener("click", (event) => {
        console.log("Page Next");
        paginationSearchUnsplash(pageNo, event);
        console.log(pageNo);
      });

      pagepre.addEventListener("click", (event) => {
        console.log("Page Next");
        paginationSearchUnsplash(pageNo, event);
        console.log(pageNo);
      });
    };
    unsplashApi.send();
  }
  unsplashApi();

  var add_new_image_input = uplaod_image_panel_container.querySelector(
    "#add_new_image_input"
  );
  var upload_photo =
    uplaod_image_panel_container.querySelector(".upload-photo");

  var reducer = new window.ImageBlobReduce({
    pica: window.ImageBlobReduce.pica({ features: ["js", "wasm", "ww"] }),
  });

  upload_photo.onclick = function () {
    //--------------->>>>>>>> Images Changer <<<<<--------------------

    add_new_image_input.click();

    add_new_image_input.oninput = function (i) {
      var file = i.target.files[0];
      if (!file) {
        return;
      }
      //IF FILE IS VECTOR IMAGE THEN ADD IT IN CANVAS AS IT IS CLASS
      if (file.type == "image/svg+xml") {
        var reader = new FileReader();
        reader.onload = function (e) {
          upload_image_panel.hide();

          fabric.loadSVGFromString(
            e.target.result,
            function (objects, options) {
              //RETURN IF OBJECT ARE GREATER THAN 250 OBJECTS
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
      } else {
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

                var image_add = new fabric.Image(fake_image);
                image_add.scale(scale_factor);
                canvas.centerObject(image_add);
                canvas.add(image_add).setCoords;
                canvas.requestRenderAll();
                canvas.renderAll.bind(canvas);

                upload_image_panel.hide();
                // Track image upload
                window.Analytics?.trackImageUpload();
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
    };
  };

  request_photo_api.addEventListener("click", (file) => {
    if (file.target.getAttribute("data-urldownload")) {
      // addImageInCanvas(file.target.getAttribute('data-urldownload'))
      var fake_image = new Image();
      fake_image.onload = () => {
        var min_dimension = Math.min(fake_image.width, fake_image.height);
        var max_dimension = Math.max(fake_image.width, fake_image.height);
        var min_canvas_dimension = Math.min(
          canvas.getWidth(),
          canvas.getHeight()
        );
        var max_canvas_dimension = Math.max(
          canvas.getWidth(),
          canvas.getHeight()
        );
        var scale_factor = 200 / min_dimension;
        //CREATE DATA URL OF IMAGE
        let dataURLSrc = fake_image.src;
        let dataURL = new fabric.Image(fake_image).toDataURL({
          // multiplier: scale_factor
        });
        // console.log(dataURL, 'dataURL')
        var image_add = new fabric.Image.fromURL(dataURL, (image, err) => {
          if (err) console.log(err);

          image.crossOrigin = "anonymous";
          image.noScaleCache = true;
          image.objectCaching = true;

          image.scale(scale_factor);
          canvas.centerObject(image);
          //console.log(image)
          canvas.add(image);
          canvas.requestRenderAll();
          canvas.renderAll.bind(canvas);
        });
        // image_add.scale(scale_factor);
        // canvas.centerObject(image_add);
        // canvas.add(image_add).setCoords;
        // canvas.requestRenderAll();
        // canvas.renderAll.bind(canvas);

        upload_image_panel.hide();
      };
      fake_image.onerror = (err) => {
        console.log(err);
      };
      fake_image.crossOrigin = "anonymous";
      fake_image.src = file.target.getAttribute("data-urldownload");
    }
  });

  function addImageInCanvas(image) {
    var image = fabric.Image.fromURL(image, (image, err) => {
      if (err) console.log(err);
      // image.scale(0.3)
      image.objectCaching = true;
      canvas.centerObject(image);
      //console.log(image)
      canvas.add(image).setCoords;
      canvas.requestRenderAll();
      canvas.renderAll.bind(canvas);
    });
  }
}

uploadImageIcon.addEventListener("click", uploadImageIconFn);
