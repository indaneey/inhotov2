import {iPanel} from './iPanel'
import {iMenu} from './iMenu'
import '../jscolor.min.js'
import { alert, confirm, prompt, beep } from './dialogs'

var property_panel = document.querySelector('.property-panel')
var modifyBar = document.querySelector('.modifyBar')
const addTextIcon = document.querySelector('#addTextIcon')
var panel = document.querySelector('.panel')
var cancel_panel_header_icon = document.querySelector('.cancel_panel_header_icon')

var text_panel = new iPanel('text');

text_panel.template = `
    <style>
        .plain_text_btn{
        margin-right: 10px;
        }
        .textbox_btn{
        margin-left: 10px;
        }
    </style>
<div class="add_text_panel">
    <div class="text_types">
        <button class="btn plain_text_btn">Plain Text</button>
        <button class="btn textbox_btn">Textbox</button>
    </div>
</div`;

var checkLoad = 0 

var text_panel_container = text_panel.selector

function addTextIconFn(event){

    if(checkLoad == 0){
        text_panel.init({
            tab_name: "Text",
            panel_icon: '<i  class="fas fa-text"></i>'
        })
        text_panel_container = text_panel.selector
        text_panel.show()
        checkLoad = 1

        var plain_text_btn = text_panel_container.querySelector('.plain_text_btn')
        plain_text_btn.addEventListener('click', addTextInCanvas.bind(null, 'plain'))
        var textbox_btn = text_panel_container.querySelector('.textbox_btn')
        textbox_btn.addEventListener('click', addTextInCanvas.bind(null, 'textbox'))

        function addTextInCanvas(type){
            const texts = type == 'plain' ? "Text" : "Lorem Ipsum dolor sit amet \nconsectetur adipiscing elit \nsed do eiusmod tempor incididunt"
            var user_text = new (type == 'plain' ? fabric.IText : fabric.Textbox)(texts, {
                fill: 'inherit',
                objectCaching: true,
                noScaleCache: true
            });
            user_text.set({
                fontSize: type == 'plain' ? 30 : 15,
                textAlign: 'left',
                lineHeight: type == 'plain' ? 1.5 : 0.8,
            })
            canvas.centerObject(user_text)
            canvas.add(user_text).setCoords
            canvas.requestRenderAll()

            text_panel.hide()
    }
    }
    else{
        text_panel.show()
    }
}

addTextIcon.addEventListener('click', addTextIconFn)
