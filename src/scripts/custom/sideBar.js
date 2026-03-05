import { alert, confirm, prompt, beep } from "./dialogs";

export class SideBar {
  constructor(
    selector = String(),
    { sidebar_name = String(), containDefaults = Boolean() } = {}
  ) {
    let random_id = Math.floor(Math.random() * 1000000);
    this.sidebar_name = sidebar_name || "dialog" + +`${random_id}`;
    this.selector = selector;

    this.disableItem = (id) => {
      const items = this.template.querySelectorAll(`[data-id="${id}"]`);
      for (const item of items) {
        item.style.pointerEvents = "none";
        item.style.opacity = "0.5";
        item.setAttribute("aria-disabled", "true");
      }
    };

    this.enableItem = (id) => {
      const items = this.template.querySelectorAll(`[data-id="${id}"]`);
      for (const item of items) {
        item.style.pointerEvents = "";
        item.style.opacity = "";
        item.removeAttribute("aria-disabled");
      }
    };

    this.hide = () => {
      // document.querySelector(`${this.sidebar_name}-sidebar`).remove()
      document.querySelector(`${this.sidebar_name}-sidebar`).style.display =
        "none";
      this.active_sidebar = false;
    };

    //validated selector
    // if(this.selector === undefined || this.selector === null || this.selector === '' || this.selector === 'undefined'){
    //     this.selector = 'body'
    // }
    var container = document.querySelector(this.selector);
    if (container === null) {
      console.error("please provide a valid element selector");
      return;
    }

    var template = document.createElement("template");
    var script_tag = document.createElement("script");
    script_tag.innerHTML = this.script;

    template.innerHTML = `

            <style>
            *::-webkit-scrollbar{
                height: 3px;
                width: 3px;
                /* display: none; */
            }
            *::-webkit-scrollbar-thumb{
                background-color: var(--success-color);
            }
            *::-webkit-scrollbar {
                width: 0;  /* Remove scrollbar space */
                height: 0;
                background: transparent;  /* Optional: just make scrollbar invisible */
            }
            /* Optional: show position indicator in red */
            *::-webkit-scrollbar-thumb {
                background: #FF0000;
            }
            *{
                font-size: 12px;
            }
            label{
                margin-right: 5px;
            }
            input, select, textarea{
                background-color: var(--primary-color);
                color: var(--primary-text-color);
            }
            input[type="color"] {
                -webkit-appearance: none;
                -moz-appearance: none;
                appearance: none;
                display: inline-block;
                width: 32px;
                height: 22px;
                border: none;
                cursor: pointer;
                background-color: transparent;
                margin-top: 5px;
            }
            input[type="color"]::-webkit-color-swatch-wrapper {
                padding: 0;
                broder: none;
                background-color: transparent;
    
            }
            input[type="color"]::-webkit-color-swatch {
                broder: none;
                background-color: transparent;
                border-radius: 5px
            }
            input[type="color"]::-moz-color-swatch {
                broder: none;
                background-color: transparent;
                border-radius: 5px
            }
            input[type=range] {
                -webkit-appearance: none;
                margin: 10px 0;
                width: 100% !important;
              }
              input[type=range]::-webkit-slider-runnable-track {
                width: 100%;
                height: 3px;
                cursor: pointer;
                background: var(--success-color);
                border-radius: 25px;
                border: 0px solid #000101;
              }
              input[type=range]::-webkit-slider-thumb {
                height: 20px;
                width: 20px;
                border-radius: 4px;
                background: var(--primary-color);
                cursor: pointer;
                -webkit-appearance: none;
                margin-top: -7px;
              }
              input[type=range]:focus::-webkit-slider-runnable-track {
                background: var(--success-color);
              }
              input[type=range]::-moz-range-track {
                width: 100%;
                height: 5px;
                cursor: pointer;
                animate: 0.2s;
                background: var(--success-color);
                border-radius: 25px;
                border: 0px solid #000101;
              }
              input[type=range]::-moz-range-thumb {
                height: 20px;
                width: 20px;
                border-radius: 7px;
                background: var(--primary-color);
                cursor: pointer;
              }
              input[type=range]::-ms-track {
                width: 100%;
                height: 12.8px;
                cursor: pointer;
                animate: 0.2s;
                background: transparent;
                border-color: transparent;
                border-width: 39px 0;
                color: transparent;
              }
              input[type=range]::-ms-fill-lower {
                background: #ac51b5;
                border: 0px solid #000101;
                border-radius: 50px;
                box-shadow: 0px 0px 0px #000000, 0px 0px 0px #0d0d0d;
              }
              input[type=range]::-ms-fill-upper {
                background: #ac51b5;
                border: 0px solid #000101;
                border-radius: 50px;
                box-shadow: 0px 0px 0px #000000, 0px 0px 0px #0d0d0d;
              }
              input[type=range]::-ms-thumb {
                height: 20px;
                width: 39px;
                border-radius: 7px;
                background: rgb(175, 172, 184);
                cursor: pointer;
              }

            /* The Properties Panel */
            .ui-container{
                width: 100%;
                height: auto;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                user-select: none;
                font-size: 16px;
            }
            
            .ui-desktop{
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                background-color: var(--primary-color);
                color: var(--primary-text-color);
                position: relative;
            
            }
            .ui-desktop .all_elements{
                display: flex;
                align-items: center;
                justify-content: space-between;
                flex-direction: row;
                width: 100%;
                height: 70px;
                overflow-y: scroll;
                padding: 0px 0px;
                background-color: var(--secondary-color);
                color: var(--secondary-text-color);
                position: relative;
            }
            .ui-desktop .all_elements .default_elements, .ui-desktop .all_elements .elements{
                display: flex;
                align-items: center;
                justify-content: flex-start;
            }
            .ui-desktop .element-child{
                width: 50px;
                height: 50px;
                min-width: 50px;
                min-height: 50px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 16px;
                margin: 2px;
                padding: 5px;
                position: relative;
            }
            .ui-desktop .element-child:hover{
                background-color: var(--secondary-color);
            }
            .active-element{
                border-bottom: 2px solid var(--success-color);
            }
            .ui-desktop .element-child .element_title{
                display: flex;
                align-items: center;
                justify-content: space-between;
                flex-direction: column;
                height: 100%;
                font-size: 14px
            }
            .ui-desktop .element-child .element_title .element_name{
                align-self: flex-end;
                justify-self: flex-end;
            }
            .ui-desktop .element-child .element_title svg{
                width: 26px;
                max-height: 26px;
                fill: var(--secondary-text-color);
                stroke: var(--secondary-text-color)
            }
            .ui-desktop .default_elements .default_element_icon{
                width: auto;
                height: 35px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 2px;
                padding: 0px 5px;
                border-radius: 3px;
                position: relative;
                cursor: pointer;
            }
            .ui-desktop .default_elements .default_element_icon svg{
                width: 30px;
                max-height: 30px;
                fill: var(--secondary-text-color);
                color: var(--secondary-text-color);
                stroke: var(--secondary-text-color)
            }
            
            .ui-desktop .element_content{
                position: relative;
                /* opacity: 0.5; */
                /* height: 100%; */
                max-height: auto;
                /* padding: 10px; */
                color: var(--secondary-text-color);
                background-color: var(--secondary-color);
                z-index: 1
            }

            .ui-desktop .element_content_child{
                padding: 10px;
            }
            
            .ui-desktop .close_content_btn{
                position: absolute;
                top: -5px;
                right: 15px;
                width: 30px;
                height: 30px;
                display: none;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                cursor: pointer;
            }
            .ui-desktop .close_content_btn svg{
                width: 20px;
                max-height: 20px;
                fill: var(--secondary-text-color);
            }
            .ui-desktop .vertical_line{
                display: inline-flex;
                min-width: 1px;
                height: 90%;
                background-color: var(--secondary-text-color);
                opacity: 0.3;
            }
            .ui-desktop .element_content_inner{
                overflow-y: scroll;
                max-height: 500px;
            }
            
            /* for mobile devices */
            @media screen and (max-width: 950px){
                .ui-desktop .element_content{
                    z-index: 5;
                }
                .ui-desktop .close_content_btn{
                    display: flex;
                }

                .ui-desktop .element_content_inner{
                    overflow-y: scroll;
                    max-height: 150px;
                }
            }
            
            /* End Properties Panel */
            </style>

            <div class="ui-container">
            <div class="ui-desktop">
                <div class="element_content">
                    <div class="element_content_fake">

                    </div>
                </div>
                <div class="all_elements">
                    ${
                      containDefaults
                        ? `
                        <div class="default_elements section_one">
                            <div class="default_element default_element_icon btn delete">
                                <svg fill="#000000" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
                                    width="800px" height="800px" viewBox="0 0 482.428 482.429"
                                    xml:space="preserve">
                                    <g>
                                        <g>
                                            <path d="M381.163,57.799h-75.094C302.323,25.316,274.686,0,241.214,0c-33.471,0-61.104,25.315-64.85,57.799h-75.098
                                                c-30.39,0-55.111,24.728-55.111,55.117v2.828c0,23.223,14.46,43.1,34.83,51.199v260.369c0,30.39,24.724,55.117,55.112,55.117
                                                h210.236c30.389,0,55.111-24.729,55.111-55.117V166.944c20.369-8.1,34.83-27.977,34.83-51.199v-2.828
                                                C436.274,82.527,411.551,57.799,381.163,57.799z M241.214,26.139c19.037,0,34.927,13.645,38.443,31.66h-76.879
                                                C206.293,39.783,222.184,26.139,241.214,26.139z M375.305,427.312c0,15.978-13,28.979-28.973,28.979H136.096
                                                c-15.973,0-28.973-13.002-28.973-28.979V170.861h268.182V427.312z M410.135,115.744c0,15.978-13,28.979-28.973,28.979H101.266
                                                c-15.973,0-28.973-13.001-28.973-28.979v-2.828c0-15.978,13-28.979,28.973-28.979h279.897c15.973,0,28.973,13.001,28.973,28.979
                                                V115.744z"/>
                                            <path d="M171.144,422.863c7.218,0,13.069-5.853,13.069-13.068V262.641c0-7.216-5.852-13.07-13.069-13.07
                                                c-7.217,0-13.069,5.854-13.069,13.07v147.154C158.074,417.012,163.926,422.863,171.144,422.863z"/>
                                            <path d="M241.214,422.863c7.218,0,13.07-5.853,13.07-13.068V262.641c0-7.216-5.854-13.07-13.07-13.07
                                                c-7.217,0-13.069,5.854-13.069,13.07v147.154C228.145,417.012,233.996,422.863,241.214,422.863z"/>
                                            <path d="M311.284,422.863c7.217,0,13.068-5.853,13.068-13.068V262.641c0-7.216-5.852-13.07-13.068-13.07
                                                c-7.219,0-13.07,5.854-13.07,13.07v147.154C298.213,417.012,304.067,422.863,311.284,422.863z"/>
                                        </g>
                                    </g>
                                </svg>
                            </div>
                        </div>
                        <div class="vertical_line"></div>
                        `
                        : ""
                    }
                    <div class="elements">
                        
                    </div>
                    ${
                      containDefaults
                        ? `
                        <div class="vertical_line"></div>
                        <div class="default_elements section_two">
                            <div class="default_element default_element_icon btn duplicate">
                                <svg width="900px" height="900px" fill-rule="evenodd" stroke="#fff" viewBox="0 0 23 23" xmlns="http://www.w3.org/2000/svg">

                                    <g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(2 2)">

                                    <path d="m16.5 10.5v-8c0-1.1045695-.8954305-2-2-2h-8c-1.1045695 0-2 .8954305-2 2v8c0 1.1045695.8954305 2 2 2h8c1.1045695 0 2-.8954305 2-2z"/>

                                    <path d="m4.5 4.50345827h-2c-1.1045695 0-2 .8954305-2 2v7.99654173c0 1.1045695.8954305 2 2 2h.00345528l8.00000002-.0138241c1.1032187-.001906 1.9965447-.8967767 1.9965447-1.9999971v-1.9827205"/>

                                    <path d="m10.5 3.5v6"/>

                                    <path d="m10.5 3.5v6" transform="matrix(0 1 -1 0 17 -4)"/>

                                    </g>

                                </svg>
                            </div>
                            <div class="default_element default_element_icon btn flipX">
                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-width="0.00024000000000000003"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill-rule="evenodd" clip-rule="evenodd" d="M2.14935 19.5257C2.33156 19.8205 2.65342 20 3 20H10C10.5523 20 11 19.5523 11 19V4.99998C11 4.5362 10.6811 4.13328 10.2298 4.02673C9.77838 3.92017 9.31298 4.13795 9.10557 4.55276L2.10557 18.5528C1.95058 18.8628 1.96714 19.2309 2.14935 19.5257ZM4.61804 18L9 9.23604V18H4.61804ZM13 19C13 19.5523 13.4477 20 14 20H21C21.3466 20 21.6684 19.8205 21.8507 19.5257C22.0329 19.2309 22.0494 18.8628 21.8944 18.5528L14.8944 4.55276C14.687 4.13795 14.2216 3.92017 13.7702 4.02673C13.3189 4.13328 13 4.5362 13 4.99998V19Z" ></path> </g></svg>
                            </div>
                            <div class="default_element default_element_icon btn flipY">
                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill-rule="evenodd" clip-rule="evenodd" d="M6.44721 2.10557C6.13723 1.95058 5.76909 1.96714 5.47427 2.14935C5.17945 2.33156 5 2.65342 5 3V10C5 10.5523 5.44772 11 6 11H20C20.4638 11 20.8667 10.6811 20.9732 10.2298C21.0798 9.77838 20.862 9.31298 20.4472 9.10557L6.44721 2.10557ZM7 9V4.61804L15.7639 9H7ZM5 14C5 13.4477 5.44772 13 6 13H20C20.4638 13 20.8667 13.3189 20.9732 13.7702C21.0798 14.2216 20.862 14.687 20.4472 14.8944L6.44721 21.8944C6.13723 22.0494 5.76909 22.0329 5.47427 21.8507C5.17945 21.6684 5 21.3466 5 21V14Z" ></path> </g></svg>
                            </div>
                            <div class="default_element default_element_icon btn setting">
                                <?xml version="1.0" ?><svg id="Layer_1" style="enable-background:new 0 0 256 256;" version="1.1" viewBox="0 0 256 256" xml:space="preserve" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M237.8,98.2c-0.4-2.5-2.7-4.3-5.2-4.3h-4.3c-3.4,0-6.8,0-10.2,0c-2.2-9-5.8-17.6-10.7-25.6c3.4-3.5,6.8-6.9,10.3-10.4   c1.8-1.8,2.1-4.6,0.6-6.6c-7.1-9.9-15.8-18.5-25.7-25.6c-2-1.4-4.8-1.2-6.6,0.6c-1.7,1.7-3.4,3.4-5.1,5.1c-1.7,1.7-3.5,3.4-5.3,5.3   c-7-4.2-14.5-7.5-22.3-9.7c-1.2-1.6-2.3-2.9-3.5-4.5v-2c0-0.2,0-0.4,0-0.6v-2.9c0-1.8,0-3.6,0-5.7c0-2.5-1.8-4.6-4.3-5   c-12-1.8-23.5-1.8-35.4,0c-2.5,0.4-4.4,2.7-4.3,5.3c0,1.8,0,3.6,0,5.5v2.9c0,0.2,0,0.4,0,0.6v2c-1.2,1.6-2.3,2.9-3.5,4.5   c-5.6,1.6-10.9,3.7-16.1,6.3c-3.9-0.6-7.5-1.2-11.4-1.9c-1.7-1.7-3.4-3.4-5.1-5.1c-1.8-1.8-4.5-2-6.6-0.6   c-9.9,7.1-18.6,15.7-25.7,25.6c-1.5,2-1.2,4.8,0.6,6.6c3.5,3.4,6.9,6.9,10.3,10.4c-4.8,8-8.4,16.6-10.7,25.6   c-3.4-0.1-6.8-0.1-10.2,0h-4.5c-2.4,0-4.6,1.8-5,4.2c-1,6.1-1.5,12.2-1.5,18.3c0,6.2,0.5,12.3,1.5,18.1c0.4,2.3,2.5,4.1,4.9,4.2   c0.2,0,0.6,0,1.1,0c2.8,0,5.6,0,8.4,0h5.3c2.3,9.2,5.9,17.8,10.8,25.9c-2.2,2.1-4.3,4.3-6.4,6.4l-2.8,2.8c-0.5,0.5-1,1-1.4,1.4   c-1.5,1.8-1.7,4.4-0.3,6.4c7.1,9.8,15.7,18.3,25.5,25.3c0.9,0.6,2,0.9,3,0.9c1.3,0,2.6-0.5,3.6-1.5c0,0,0.4-0.3,0.4-0.4   c2-2.2,4.1-4.2,6.2-6.3c1.2-1.2,2.5-2.4,3.7-3.7c0.4,0.2,0.8,0.5,1.2,0.7c3.4,2,7.7-0.5,7.7-4.4c0-1.8-1-3.5-2.6-4.4   c-1.5-0.9-2.9-1.8-4.4-2.7c-1.7-1.1-3.9-1-5.6,0.2c-0.5,0.4-1,0.8-1.6,1.4c-1.9,2-3.7,3.8-5.7,5.7c-1.2,1.1-2.4,2.3-3.6,3.5   c-6.4-4.9-12.1-10.6-17.1-16.9l0.9-0.9c2.8-2.8,5.6-5.6,8.5-8.4c0.6-0.6,1-1.1,1.4-1.6c1.2-1.9,0.9-4.3-0.3-6.1   c-5.9-9-10-18.9-12.1-29.4c-0.5-2.4-2.6-4.1-5-4.1h-0.6c-2.9,0-5.8,0-8.8,0h-5c-0.4-3.9-0.7-8-0.7-12.1c0-4,0.2-8.1,0.7-12.3h0.1   c4.2,0,8.3,0,12.2,0.1c1.1,0.1,2.2,0,3.3-0.3c1.9-0.4,3.4-2,3.8-3.9c2.1-10.5,6.2-20.4,12.2-29.4c1.1-1.7,1.1-3.9,0-5.5   c-0.6-1-1.4-1.8-2.5-3c-2.7-2.7-5.5-5.5-8.2-8.2c5-6.4,10.8-12.2,17.3-17.2c0,0,0,0,0,0c2.9,2.9,5.9,5.8,8.8,8.9   c0.8,0.8,1.8,1.7,3.3,2.3c1.6,0.6,3.3,0.3,4.7-0.6c9-5.9,18.9-9.9,29.3-11.9c2-0.4,3.5-1.9,4-3.9c0.2-0.7,0.2-1.5,0.2-2.5   c-0.1-2.1-0.1-4.2,0-6.2v-2.6c0-0.2,0-0.4,0-0.6v-2.2c0-0.4,0-0.9,0-1.3c8-0.9,15.6-0.9,23.6,0c0,0.4,0,0.9,0,1.3v2.2   c0,0.2,0,0.4,0,0.6v2.6c0,2,0,4.1,0,6.4c0,0.8,0.1,1.6,0.2,2.3c0.4,2,2,3.5,4,3.9c10.5,2,20.3,6,29.3,11.9c1.4,0.9,3.2,1.2,4.8,0.6   c1.4-0.6,2.5-1.5,3.3-2.3c2.9-3,5.9-5.9,8.7-8.8c0,0,0,0,0,0c6.5,5,12.3,10.8,17.3,17.2c-2.7,2.7-5.5,5.5-8.1,8.2   c-1.2,1.1-2,2-2.6,3c-1.1,1.7-1.1,3.9,0,5.5c6,9,10.1,18.9,12.2,29.4c0.4,1.9,1.9,3.5,3.8,3.9c1.1,0.3,2.2,0.4,3.2,0.3   c4.1-0.1,8.2-0.1,12.3-0.1h0.2c0.4,4,0.7,8.1,0.7,12.3c0,4.1-0.2,8.2-0.7,12.1h-5c-2.9,0-5.8,0-8.8,0H214c-2.4,0-4.5,1.7-5,4.1   c-2.1,10.7-6.3,20.6-12.3,29.7c-1,1.6-1.1,4.1-0.1,5.7c0.3,0.5,0.7,1.1,1.4,1.7c2,1.9,5.2,4.9,7.1,6.9l2.3,2.4   c-5,6.3-10.8,12-17.1,17c-1.3-1.3-2.6-2.6-4-4l-5.4-5.4c-0.5-0.6-1-1-1.5-1.3c-1.7-1.3-4.1-1.3-5.8-0.1c-1.3,0.9-2.7,1.8-4.2,2.6   c-1.6,0.9-2.6,2.5-2.6,4.3v0.3c0,3.8,4.1,6.2,7.4,4.3c0.5-0.3,1-0.6,1.5-0.9c1.1,1.1,2.2,2.2,3.3,3.4c2.2,2.2,4.4,4.4,6.7,6.8   c0.4,0.4,0.7,0.7,1.1,0.9c1.8,1.2,4.1,1.1,5.8-0.1c9.8-7,18.3-15.5,25.5-25.3c1.4-2,1.3-4.6-0.3-6.4c-0.4-0.4-0.9-0.9-1.4-1.4   l-2.8-2.8c-2.1-2.1-4.2-4.2-6.4-6.4c4.9-8.1,8.5-16.8,10.8-25.9c1.8,0,3.5,0,5.3,0h8.4c0.5,0,0.9,0,1,0c2.5,0,4.6-1.8,5-4.2   c1-5.8,1.5-11.9,1.5-18.1C239.3,110.2,238.8,104.1,237.8,98.2z"/><path d="M172.7,110.6C172.7,110.6,172.7,110.5,172.7,110.6c0-14.7-7.2-28.3-19.1-36.6c-0.9-0.6-1.7-1.2-2.6-1.7   c-1.6-0.9-3.5-1-5.1-0.1c-1.6,0.9-2.6,2.6-2.6,4.4V106c0,2.4-2,4.4-4.4,4.4h-21.8c-2.4,0-4.4-2-4.4-4.4V76.6c0-1.8-1-3.5-2.6-4.4   c-1.6-0.9-3.6-0.9-5.2,0.1c-0.9,0.6-1.8,1.2-2.8,1.8c-11.8,8.4-18.8,22-18.8,36.4c0,0.6,0,1.2,0,1.4c0.4,14,7.5,27.2,19.1,35.2   c1,0.7,2,1.4,3,2v78.4c-0.2,12,9,22.2,21.1,23.2c0.4,0,0.9,0,1.3,0c0.1,0,0.1,0,0.1,0c6,0,11.7-2.3,15.9-6.5   c4.3-4.2,6.7-9.9,6.7-16v-79.2c0.9-0.5,1.8-1.1,2.7-1.7c11.9-8.2,19.2-21.6,19.4-35.7C172.7,111.3,172.7,111,172.7,110.6z    M162.5,111.2c-0.2,11.1-5.8,21.5-15,27.8c-1.4,1-2.8,1.8-4.3,2.5c-1.7,0.9-2.8,2.6-2.8,4.6v82.2c0,3.3-1.3,6.4-3.7,8.8   c-2.3,2.3-5.5,3.6-8.8,3.6c0,0,0,0-0.1,0c-0.3,0-0.5,0-0.6,0c-6.7-0.6-11.8-6.3-11.7-13v-81.6c0-2.1-1.2-3.8-3-4.6   c-1.5-0.7-2.9-1.6-4.4-2.6c-9-6.3-14.4-16.2-14.7-27.5c0-0.3,0-0.5,0-0.8c0-8.7,3.3-17,9.1-23.2V106c0,8,6.5,14.6,14.6,14.6h21.8   c8,0,14.6-6.5,14.6-14.6V87.3c5.8,6.3,9.1,14.6,9.1,23.3L162.5,111.2z"/></g></svg>
                        </div>
                        `
                        : ""
                    }
                </div>                
            </div>
        </div>
        `;
    var drawer;

    //create item
    SideBar.itemslist = [];

    class Side extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" });
        // drawer = document.createElement(`${this.sidebar_name}-panel`)
        this.shadowRoot.appendChild(template.content.cloneNode(true));
        // SideBar.appendChild(script_tag)
        // SideBar.template = this.shadowRoot
        SideBar.template = this.shadowRoot;

        //DEFAULT DELETE ELEMENT EVENT
        let delete_element = this.shadowRoot.querySelector(
          ".default_element.delete"
        );
        delete_element?.addEventListener("click", (e) => {
          //GET ACTIVE CANVAS ITEM AND DELETE IT
          if (typeof canvas !== "undefined") {
            let active_item = canvas.getActiveObject();
            if (active_item) {
              canvas.remove(active_item);
              canvas.renderAll();
            }
          }
        });
        //DEFAULT DUPLICATE ELEMENT EVENT
        let duplicate_element = this.shadowRoot.querySelector(
          ".default_element.duplicate"
        );
        duplicate_element?.addEventListener("click", (e) => {
          //GET ACTIVE CANVAS ITEM AND DELETE IT
          if (typeof canvas !== "undefined") {
            let target = canvas.getActiveObject();
            target.clone(
              function (cloned) {
                cloned.left += 10;
                cloned.top += 10;
                canvas.add(cloned);
              },
              [
                "perPixelTargetFind",
                "allowTouchScrolling",
                "clipData",
                "fromSVG",
                "maxTextChars",
                "isEditable",
              ]
            ); //clone data property to include in the cloned object
            canvas.renderAll();
          }
        });
        //DEFAULT FLIPX ELEMENT EVENT
        let flipX_element = this.shadowRoot.querySelector(
          ".default_element.flipX"
        );
        flipX_element?.addEventListener("click", (e) => {
          //GET ACTIVE CANVAS ITEM AND DELETE IT
          if (typeof canvas !== "undefined") {
            let active_item = canvas.getActiveObject();
            if (active_item && active_item.flipX == false) {
              active_item.flipX = true;
            } else if (active_item && active_item.flipX == true) {
              active_item.flipX = false;
            }

            canvas.renderAll();
          }
        });
        //DEFAULT FLIPY ELEMENT EVENT
        let flipY_element = this.shadowRoot.querySelector(
          ".default_element.flipY"
        );
        flipY_element?.addEventListener("click", (e) => {
          //GET ACTIVE CANVAS ITEM AND DELETE IT
          if (typeof canvas !== "undefined") {
            let active_item = canvas.getActiveObject();
            if (active_item && active_item.flipY == false) {
              active_item.flipY = true;
            } else if (active_item && active_item.flipY == true) {
              active_item.flipY = false;
            }

            canvas.renderAll();
          }
        });
        //DEFAULT SETTING ELEMENT EVENT
        let setting_element = this.shadowRoot.querySelector(
          ".default_element.setting"
        );
        setting_element?.addEventListener("click", (e) => {
          //GET ACTIVE CANVAS ITEM AND DELETE IT
          if (typeof canvas !== "undefined") {
            let target = canvas.getActiveObject();
            window.object_settings_func(); //call object settings function from objectsController.js
          }
        });
      }
    }
    window.customElements.define(`${this.sidebar_name}-sidebar`, Side);

    //create container for this sidebar
    let sideContainer = document.createElement("div");
    sideContainer.style.width = "100%";
    sideContainer.style.maxWidth = "100%";

    container.appendChild(sideContainer);

    sideContainer.innerHTML += `<${this.sidebar_name}-sidebar class='side-${random_id}'></${this.sidebar_name}-sidebar>`;
    Array.from(container.children).forEach((element) => {
      element.style.width = "100%";
      element.style.maxWidth = "100%";
    });

    this.template = SideBar.template;

    this.active_sidebar = false;
    this.index = 0;
    this.selector_div = `side-${random_id}`;

    this.show = async () => {
      this.active_sidebar = true;

      document.querySelector(`${this.sidebar_name}-sidebar`).style.display =
        "block";

      //HIDE ALL ITEMS IN THE SIDEBAR
      let all_items = document
        .querySelector(`${this.sidebar_name}-sidebar`)
        .shadowRoot.querySelectorAll(".element_content_child");
      // console.log(Array.from(all_items), 'all items')
      all_items.forEach((item) => {
        item.style.display = "none";
      });

      //remove active class from all tabs
      let all_tabs = document
        .querySelector(`${this.sidebar_name}-sidebar`)
        .shadowRoot.querySelectorAll(".element_child");
      all_tabs.forEach((tab) => {
        tab.classList.remove("active");
      });
    };

    //hide this sidebar for startup
    // this.show()
    this.hide();

    //HIDE SIDEBAR IF CLICKED OUTSIDE OR NOT IN THE CANVAS
    document.addEventListener("click", (e) => {
      if (this.active_sidebar) {
        e.target.tagName == "CANVAS" ||
        e.target.closest(`${this.sidebar_name}-sidebar`) ||
        e.target.closest(".pcr-app")
          ? null
          : this.hide();
      }
    });
  }

  item({
    tab_name = String(),
    tab_icon = String(),
    template = String(),
    id = String(),
    directAction = Boolean(),
    defaultSection = String(),
    showOnlyTabName = Boolean(),
  } = {}) {
    // console.log(SideBar.template.querySelector('style'))
    tab_name = tab_name || "NewTab";
    tab_icon =
      tab_icon ||
      `<svg width="512px" height="512px" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path d="M253.72,202.53a4,4,0,0,0,4.56,0,151.88,151.88,0,0,1,128.44-20.41,4,4,0,0,0,5.15-4C388.8,105.86,329,48,256,48S123.2,105.86,120.13,178.15a4,4,0,0,0,5.15,4,151.88,151.88,0,0,1,128.44,20.41Z"/><path d="M405.31,212.56a152.53,152.53,0,0,1-83.08,108.23,4,4,0,0,0-2.28,3.69c0,1.17.05,2.34.05,3.52a151.58,151.58,0,0,1-47.15,109.94,4,4,0,0,0,.64,6.31A135.24,135.24,0,0,0,344,464c72.07,0,134.1-60.28,136-132.34a136.07,136.07,0,0,0-68.76-121.87A4,4,0,0,0,405.31,212.56Z"/><path d="M390.57,203.67a4,4,0,0,0-2.69-4.4,135.84,135.84,0,0,0-114.4,12.49,4,4,0,0,0-.64,6.29,151.92,151.92,0,0,1,44.47,81.4,4,4,0,0,0,5.94,2.72A136.29,136.29,0,0,0,390.57,203.67Z"/><path d="M192,328c0-1.18,0-2.35.05-3.52a4,4,0,0,0-2.28-3.69,152.53,152.53,0,0,1-83.08-108.23,4,4,0,0,0-5.88-2.77A136.07,136.07,0,0,0,32.05,331.66C34,403.72,96,464,168.05,464a135.24,135.24,0,0,0,70.46-19.75,4,4,0,0,0,.64-6.31A151.58,151.58,0,0,1,192,328Z"/><path d="M168,192a135.34,135.34,0,0,0-43.88,7.27,4,4,0,0,0-2.69,4.4,136.29,136.29,0,0,0,67.32,98.5,4,4,0,0,0,5.94-2.72,151.92,151.92,0,0,1,44.47-81.4,4,4,0,0,0-.64-6.29A135.18,135.18,0,0,0,168,192Z"/><path d="M256,336a151.44,151.44,0,0,1-42.72-6.12,4,4,0,0,0-5.15,4,135.69,135.69,0,0,0,45.18,95.4,4,4,0,0,0,5.38,0,135.69,135.69,0,0,0,45.18-95.4,4,4,0,0,0-5.15-4A151.44,151.44,0,0,1,256,336Z"/><path d="M302.57,308.33a135.94,135.94,0,0,0-43.87-81.58,4.06,4.06,0,0,0-5.4,0,135.94,135.94,0,0,0-43.87,81.58,4,4,0,0,0,2.69,4.4,136.06,136.06,0,0,0,87.76,0A4,4,0,0,0,302.57,308.33Z"/></svg>`;
    template =
      template ||
      `<h3>${tab_name}</h3> <p>This tab does't have any content</p>`;

    try {
      const html = this.template;
      const elements = html.querySelector(".elements");
      const default_elements_section_one = html.querySelector(
        ".default_elements.section_one"
      );
      const default_elements_section_two = html.querySelector(
        ".default_elements.section_two"
      );
      const element_content = html.querySelector(".element_content_fake");
      id = id || Math.floor(Math.random() * 1000000);

      if (!directAction) {
        let html = `
                        <div class="element-child btn" data-id="${id}">
                            <span class="element_title">
                                <div class="element_icon">
                                    ${tab_icon}
                                </div>
                                <div class="element_name">
                                    <small>${
                                      tab_name.length > 10
                                        ? tab_name.substring(0, 8) + "..."
                                        : tab_name
                                    }</small>
                                </div>
                            </span>
                        </div>
                        `;

        elements.insertAdjacentHTML("beforeend", html);
        //Add container to element_content for this item
        element_content.outerHTML += `
                        <div style="display: none;" id="element_content_${id}" data-id="${id}" class="element_content_child">
                            <div class="element_content_inner">
                                ${template}
                            </div>
                            <div id="close_${id}" class="close_content_btn">
                                <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px"
                                    viewBox="0 0 512 512" style="enable-background:new 0 0 512 512;" xml:space="preserve">
                                    <g>
                                        <path d="M256,0C114.615,0,0,114.615,0,256s114.615,256,256,256s256-114.615,256-256S397.385,0,256,0z M327.115,365.904
                                            L256,294.789l-71.115,71.115l-38.789-38.789L217.211,256l-71.115-71.115l38.789-38.789L256,217.211l71.115-71.115l38.789,38.789
                                            L294.789,256l71.115,71.115L327.115,365.904z"/>
                                    </g>
                                </svg>
                            </div>
                        </div>
                        <script>
                            //hide container if close icon clicked
                            alert("color room")
                        </script>
                        `;
      } else {
        if (defaultSection === "section_one") {
          let html = `
                            <div class="default_element btn default_element_icon" data-id="${id}">
                                ${showOnlyTabName ? tab_name : tab_icon}
                            </div>
                            `;
          default_elements_section_one.insertAdjacentHTML("beforeend", html);
        } else if (defaultSection === "section_two") {
          let html = `
                            <div class="default_element btn default_element_icon" data-id="${id}">
                                ${showOnlyTabName ? tab_name : tab_icon}
                            </div>
                            `;
          default_elements_section_two.insertAdjacentHTML("afterbegin", html);
        } else {
          let html = `
                            <div class="element-child btn" data-id="${id}">
                                <span class="element_title">
                                    <div class="element_icon">
                                        ${tab_icon}
                                    </div>
                                    <div class="element_name">
                                        <small>${
                                          tab_name.length > 10
                                            ? tab_name.substring(0, 8) + "..."
                                            : tab_name
                                        }</small>
                                    </div>
                                </span>
                            </div>
                            `;

          elements.insertAdjacentHTML("beforeend", html);
        }
      }

      //Get content html
      let content =
        html.querySelector(`#element_content_${id}`) ||
        html.querySelector(`[data-id="${id}"]`);

      // Parse script to item
      // let item_script = `
      //     <script>
      //         //hide container if close icon clicked
      //         alert("color room")
      //     </script>
      //     `

      // content.innerHTML +=  item_script

      //hide container if close icon clicked
      let close_icon = html.querySelectorAll(`.close_content_btn`);
      close_icon.forEach((item) => {
        item.addEventListener("click", (e) => {
          e.currentTarget.parentElement.style.display = "none";
        });
      });

      //hide container if close icon clicked
      let all_elements = html.querySelectorAll(`.element-child`);
      all_elements.forEach((item) => {
        item.addEventListener("click", (e) => {
          //loop through all item to hide it
          let element_content_child = html.querySelectorAll(
            ".element_content_child"
          );
          element_content_child.forEach((child) => {
            child.style.display = "none";
          });

          //loop through all item to chnage color to selected item
          let element_content = html.querySelectorAll(".element-child");
          element_content.forEach((child) => {
            child.classList.remove("active-element");
          });
          item.classList.add("active-element");

          let content_data = html.querySelector(
            `#element_content_${item.dataset.id}`
          );
          if (content_data) content_data.style.display = "block";
          // console.log("hello")
        });
      });

      SideBar.itemslist.push({
        name: tab_name,
        template: template,
        icon: tab_icon,
        id: id,
      });

      //return instance template to be use for javascript
      // content.parentElement = element_content
      return content;
    } catch (error) {
      console.log(error);
    }

    // item_promise.push(init_item)

    // init_item()
  }
}
