import { iPanel } from "./iPanel";
import FontFaceObserver from "../fontfaceobserver.js";
import { alert, confirm, prompt, beep } from "./dialogs";

//-----------Save Template as Images---------------------------

var quick_texts_btn = document.querySelector(".quick-texts-btn");

quick_texts_btn.addEventListener("click", quick_panel_func);

var quick_panel_panel = new iPanel("quick_panel");
quick_panel_panel.template = `
        <div class="quick-texts-edit">
            <p> Edit all the texts in the canvas at once.</p>

            <hr>
            <div class="textsContainer">
                    
            </div>
        </div>
        `;

var save_Load = 0;

var quick_panel_panel_container = quick_panel_panel.selector;

function quick_panel_func(focusIndex, group) {
  if (save_Load == 0) {
    quick_panel_panel.init({
      tab_name: "Quick Texts Edit",
      panel_icon: '<i  class="mdi mdi-text-recognition"></i>',
    });
    quick_panel_panel_container = quick_panel_panel.selector;
    quick_panel_panel.show();
    save_Load = 1;
    // openProjectFromClientStorage(quick_panel_panel_container);
    // createProject(quick_panel_panel_container);
  } else {
    // let format = quick_panel_panel_container.querySelector('.new_container').textContent
    // console.log(format);
    quick_panel_panel.show();
  }

  loadTexts(quick_panel_panel_container, focusIndex, group);
}
window.quick_panel_func = quick_panel_func;

//_______________________________________END

//LOAD TEXTS FROM CANVAS
function loadTexts(selector, focus, groupObject) {
  var texts = groupObject ? groupObject.getObjects() : canvas.getObjects();
  var textsContainer = selector.querySelector(".textsContainer");

  textsContainer.innerHTML = "";

  //FILTER TEXTS EVEN IF GROUPED
  let canvasTexts = texts
    .filter((text) => {
      return text instanceof fabric.Text;
    })
    .map((text) => {
      return {
        text: text,
        group: groupObject ? groupObject : null,
      };
    });
  let groupTexts = [];
  texts.forEach((item) => {
    if (item.type == "group") {
      groupTexts = groupTexts.concat(
        item._objects
          .filter((text) => {
            return text instanceof fabric.Text;
          })
          .map((text) => {
            return {
              text: text,
              group: item,
            };
          })
      );
    }
  });

  texts = canvasTexts.concat(groupTexts);

  //IF NO TEXTS
  if (texts.length == 0) {
    var noTexts = document.createElement("p");
    noTexts.textContent = "No texts in the canvas to edit.";
    textsContainer.appendChild(noTexts);
    return;
  }

  // texts = canvasTexts;
  texts.forEach((textObject, n) => {
    const text = textObject.text;
    const group = textObject?.group;
    if (!text || !(text instanceof fabric.Text)) {
      return;
    }
    var textContainer = document.createElement("div");
    textContainer.classList.add("textContainer");
    var textInput = document.createElement("textarea");
    textInput.classList.add("textArea");
    textInput.value = text.text;
    textInput.dataset.index = n;
    textInput.addEventListener("input", async (event) => {
      //CHECK IF TEXT HAS MAX CHARACTERS
      let target = text;

      if (target && target.maxTextChars) {
        let limit = +target.maxTextChars;
        let textLen = target.text.length;

        if (textLen > limit) {
          target.set("text", target.text.slice(0, limit)).setCoords();
          canvas.renderAll();

          textInput.value = target.text;
          textInput.blur();

          //SHOW ALERT
          alert(
            "You have reached the maximum limit of characters allowed for this text"
          );
          return;
        }
      }

      text.text = event.target.value;
      text.setCoords();
      if (group) {
        group.dirty = true;
        await group.reArrangeObjects();

        group.setCoords();
      }
      canvas.requestRenderAll();
    });
    //SET DELETE BUTTON
    var deleteButton = document.createElement("i");
    deleteButton.classList.add("mdi");
    deleteButton.classList.add("mdi-delete");
    deleteButton.classList.add("deleteButton");
    deleteButton.classList.add("btn");
    deleteButton.addEventListener("click", (event) => {
      if (group) group.removeWithUpdate(text);
      else canvas.remove(text);
      if (group) {
        group.dirty = true;
        group.setCoords();
      }
      canvas.requestRenderAll();
      loadTexts(selector, focus, groupObject);
    });
    textContainer.appendChild(deleteButton);
    textContainer.appendChild(textInput);
    textsContainer.appendChild(textContainer);

    //FOCUS ON TEXT
    if (focus == n) {
      textInput.focus();
    }
  });
}
