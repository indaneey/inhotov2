class iMenu {
  constructor(selector = String()) {
    this.selector = selector;
  }

  defaultSelected = null;

  async dropItem(
    {
      direction = String(),
      filter = Boolean(),
      favourite = Boolean(),
      new_item_container_class = String(),
      flex_direction = String(),
    } = {},
    callback = Function()
  ) {
    direction = direction.toLowerCase() || "bottom";

    if (direction != "top" && direction != "bottom") {
      console.error('direction property need to be "top" or "bottom" value!');
      direction = "bottom";
    }
    //console.log(direction)
    //Selector Authentication
    if (this.selector == undefined || this.selector == "") {
      return console.error("Specify container selector");
      return false;
    }
    // var container = document.querySelector(this.selector)
    var container = this.selector;
    container.style.position = "relative";
    // console.log(container.children)

    if (container == null) {
      return console.error(
        `HTML Element with "${this.selector}" selector is undefined`
      );
      return false;
    }

    //"UL" HTML Element Authentication
    if (container.firstElementChild.tagName !== "UL") {
      return console.error('Is not our scheme. "ul" tag is necessary');
      return false;
    }
    if (
      container.firstElementChild.getAttribute("name") === null ||
      container.firstElementChild.getAttribute("name") === ""
    ) {
      return console.error('Is not our scheme. "name" attribute is necessary');
      return false;
    }

    //Item list Variable
    var item_list = container.firstElementChild;
    var item_list_children = item_list.children;

    //New Container This container our Drop Menu
    var new_container = document.createElement("div");
    new_container.className = "new_container";
    // new_container.style.width = '100%'
    // new_container.style.height = '100%'
    container.appendChild(new_container);

    //This Variable is used to create our drop Item Name
    var user_selection_item = document.createElement("label");
    user_selection_item.innerHTML = `${item_list.getAttribute("name")}`;
    new_container.appendChild(user_selection_item);
    if (
      item_list.getAttribute("icon") !== null &&
      item_list.getAttribute("icon") !== ""
    ) {
      var icon_item = document.createElement("span");
      icon_item.innerHTML = `${item_list.getAttribute("icon")}`;
      new_container.appendChild(icon_item);
    }
    //This container uesd to hold our item
    var new_item_container = document.createElement("div");
    new_item_container.className = "new_item_container";
    new_item_container_class = new_item_container_class || "indaneey";
    new_item_container.classList.add(`${new_item_container_class}`);
    new_item_container.id = "new_item_container";
    container.appendChild(new_item_container);

    //Start Adding favourite items

    var filter_input = document.createElement("input");
    filter_input.type = "text";
    filter_input.className = "filter_input";
    filter_input.placeholder = "search here..";
    filter_input.style.width = "97%";
    filter_input.style.height = "30px";
    filter_input.style.border = "none";
    filter_input.style.padding = "5px";

    //STICK FILTER INPUT TO THE TOP IF SCROLLING DOWN OR UP

    function favouriteList() {
      var last_element = -1;
      Array.from(new_item_container.children).forEach((item) => {
        var label_data = item.querySelector("label");
        if (label_data == null) return false;
        var polygon_data = item.querySelector("polygon");
        if (
          label_data.innerHTML ==
          localStorage.getItem(
            label_data.innerHTML + " " + item_list.getAttribute("name")
          )
        ) {
          new_item_container.insertBefore(
            item,
            new_item_container.firstElementChild
          );
          //console.log(label_data)
          polygon_data.classList.add("favourite_star_active");
          last_element++;
        }
      });

      if (last_element != -1) {
        new_item_container.children[last_element].style.marginBottom = "20px";
      }
      if (filter == true) {
        new_item_container.insertBefore(
          filter_input,
          new_item_container.children[last_element + 1]
        );
      }
    }
    //Adding item to new_item_container
    let defaultItem = null;
    async function addItemToContainer() {
      if (favourite == true) {
        Array.from(item_list_children).forEach((item) => {
          const isDefault = item.hasAttribute("data-default");
          if (isDefault) defaultItem = item.className;
          new_item_container.innerHTML += `
                        <div for="${item.className}" class="${item.className}">
                            <label id="${item.className}" for="">${item.innerHTML}</label>
                            <svg class="favourite_container"  width="68.045px" height="75px" viewBox="0 0 68.045 75" style="enable-background:new 0 0 68.045 75;">
                                <style type="text/css">
                                    .favourite_star{
                                        padding: 10px
                                    }
                                </style>
                                <polygon class="favourite_star" points="42.407,28.314 66.897,29.515 47.155,44.058 53.58,67.719 33.65,53.438 13.132,66.861 20.555,43.493 
                                    1.449,28.126 25.967,27.965 34.678,5.045 "/>
                            </svg>
                        </div>
                    `;
        });
        favouriteList();
      } else {
        Array.from(item_list_children).forEach((item) => {
          const isDefault = item.hasAttribute("data-default");
          if (isDefault) defaultItem = item.className;
          new_item_container.innerHTML += `
                        <div for="${item.className}" class="${item.className}">
                            <label id="${item.className}" for="">${item.innerHTML}</label>
                        </div>
                    `;
        });
      }
    }
    await addItemToContainer();

    //FLex Direction
    if (flex_direction == "column") {
      new_item_container.style.flexDirection = "column";
    } else if (flex_direction == "row") {
      new_item_container.style.flexDirection = "row";
    } else {
      new_item_container.style.flexDirection = "column";
    }

    //Direction of the Container
    function getOffset(el) {
      var rect = el.getBoundingClientRect();
      return {
        left: rect.left + window.pageXOffset,
        top: rect.top + window.pageYOffset,
        width: rect.width || el.offsetWidth,
        height: rect.height || el.offsetHeight,
        bottom: rect.bottom + window.pageYOffset,
      };
    }

    if (direction == "bottom") {
      // new_item_container.style.top = '100%';
      new_item_container.style.bottom = "auto";

      function containerPosition() {
        var container_position = getOffset(new_container);
        //console.log(container_position)
        // new_item_container.style.left = (container_position.left - 8) + 'px'
        // new_item_container.style.top = (container_position.top ) + 'px'
        new_item_container.style.maxHeight = `${
          window.innerHeight - new_container.getBoundingClientRect().top - 20
        }px`;
      }

      window.addEventListener("load", containerPosition);
      window.addEventListener("resize", containerPosition);
      new_item_container.addEventListener("scroll", containerPosition);
      containerPosition();

      if (filter == true) {
        // Filter container

        var new_item_container_first_element =
          new_item_container.firstElementChild;
        //new_item_container.insertBefore(filter_input, new_item_container_first_element)
        //new_container.appendChild(filter_input)

        filter_input.addEventListener("keyup", filterNames);

        function filterNames() {
          // if(window){
          //     document.body.innerHTML += `<style>.new_item_container div:nth-child(even){background-color: rgb(44, 44, 44);</style>`
          //     //document.head.style.appendChild('.new_item_container div:nth-child(even){background-color: rgb(44, 44, 44);')
          // }else{}

          var filterValue = this.value.toUpperCase();
          //console.log(filterValue)

          let items = new_item_container.querySelectorAll(
            ".new_item_container div"
          );

          for (var i = 0; i < items.length; i++) {
            var getLabel = items[i].getElementsByTagName("label")[0];

            if (getLabel.innerHTML.toUpperCase().indexOf(filterValue) > -1) {
              items[i].style.display = "";
            } else {
              items[i].style.display = "none";
            }
          }
        }
      }
    } else {
      new_item_container.style.top = "auto";
      new_item_container.style.bottom = "100%";

      function containerPosition() {
        var container_position = getOffset(new_container);
        getOffset(new_container);
        // console.log(container_position)
        // new_item_container.style.left = (container_position.left - 8) + 'px'
        // new_item_container.style.top = (container_position.top ) + 'px'
        // new_item_container.style.maxHeight = `${(new_container.getBoundingClientRect().top) - 20}px`
      }
      //containerPosition()
      window.addEventListener("load", containerPosition);
      window.addEventListener("resize", containerPosition);
      new_item_container.addEventListener("scroll", containerPosition);
      containerPosition();

      if (filter == true) {
        // Filter container

        var new_item_container_first_element =
          new_item_container.firstElementChild;
        //new_container.appendChild(filter_input)

        filter_input.addEventListener("keyup", filterNames);

        function filterNames() {
          // if(window){
          //     document.body.innerHTML += `<style>.new_item_container div:nth-child(even){background-color: rgb(44, 44, 44);</style>`
          //     //document.head.style.appendChild('.new_item_container div:nth-child(even){background-color: rgb(44, 44, 44);')
          // }else{}

          var filterValue = this.value.toUpperCase();
          //console.log(filterValue)

          let items = new_item_container.querySelectorAll(
            ".new_item_container div"
          );

          for (var i = 0; i < items.length; i++) {
            var getLabel = items[i].getElementsByTagName("label")[0];

            if (getLabel.innerHTML.toUpperCase().indexOf(filterValue) > -1) {
              items[i].style.display = "";
            } else {
              items[i].style.display = "none";
            }
          }
        }
      }
    }

    //Showing item dialog when clicking new_container
    new_container.addEventListener("click", () => {
      //console.log(new_item_container.children);
      // favouriteList()
      new_item_container.classList.toggle("new_item_container_active");
    });
    item_list.style.display = "none";

    //Selected new item when click
    new_item_container.addEventListener("click", (event) => {
      Array.from(new_item_container.children).forEach((e) => {
        e.style.backgroundColor = "";
        e.style.color = "";
      });
      if (
        event.target.tagName != "LABEL" &&
        event.target.id != "new_item_container" &&
        event.target.tagName != "polygon" &&
        event.target.tagName != "svg" &&
        event.target.tagName != "INPUT"
      ) {
        //console.log(event.target.firstElementChild)
        user_selection_item.innerHTML =
          event.target.getElementsByTagName("label")[0]?.textContent;
        user_selection_item.style.fontFamily =
          event.target.getElementsByTagName("label")[0]?.textContent;
        new_item_container.classList.remove("new_item_container_active");
        // event.target.classList.add('active_item')
        event.target.style.backgroundColor = "rgba(209, 209, 209, 0.1)";
        event.target.style.color = "rgba(128, 128, 128, 0.926)";
      } else if (
        event.target.tagName != "polygon" &&
        event.target.tagName != "svg" &&
        event.target.tagName != "INPUT" &&
        event.target.id != "new_item_container"
      ) {
        new_item_container.classList.remove("new_item_container_active");
        user_selection_item.innerHTML = event.target.textContent;
        user_selection_item.style.fontFamily = event.target.textContent;
        //event.target.parentElement.classList.add('active_item')
        event.target.parentElement.style.backgroundColor =
          "rgba(209, 209, 209, 0.1)";
        event.target.parentElement.style.color = "rgba(128, 128, 128, 0.926)";
      }

      if (event.target.tagName == "polygon") {
        var link_data =
          event.target.parentElement.parentElement.querySelector("label");
        //console.log(item_list.getAttribute('name'))
        if (
          event.target.className.animVal.indexOf("favourite_star_active") > -1
        ) {
          event.target.classList.remove("favourite_star_active");
          localStorage.removeItem(
            `${link_data.textContent + " " + item_list.getAttribute("name")}`
          );
        } else {
          event.target.classList.add("favourite_star_active");
          localStorage.setItem(
            `${link_data.textContent + " " + item_list.getAttribute("name")}`,
            `${link_data.textContent}`
          );
        }
      }

      var selected = user_selection_item.textContent;
      // var error = new Error('not selected any item!')
      callback(selected);
    });

    //  FIRE DEFAULT ITEM
    if (defaultItem) {
      user_selection_item.innerHTML = defaultItem.toUpperCase();
    }
  }
}

export { iMenu };
// var list = new iMenu()
// list.selector = '.container'
// list.dropItem({
//     direction: 'bottom',
//     filter: true,
//     favourite: false,
//     new_item_container_class: 'sample'
// },
// (selected)=>{console.log(selected)}
// )
// var list2 = new iMenu()
// list2.selector = '.container1'
// list2.dropItem({
//     direction: 'top',
//     filter: true
// })
