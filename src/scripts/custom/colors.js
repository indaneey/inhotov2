import '../jscolor.min.js'
import Pickr from '../pickr.min.js'

class Colors {
    constructor(container) {
        this.container = container
        this.id = Math.round(Math.random() * 100000)
        this.colorState = '#000'
    }

    //HTML TEMPLATE
    htmlTemplate({presets = Boolean}={}) {
        return `
        <div class="colors" id="colors_${this.id}">
            <style>
                @import url("../css/custom_css/nano.min.css");
                .colors_script{
                    display:flex;
                    justify-content: flex-start;
                    align-items: center;
                    flex-direction: row;
                    margin: 3px
                }
                .colors_presets{
                    display: flex;
                    flex-direction: row;
                    justify-content: flex-start;
                    align-items: center;
                    overflow-x: auto;
                }
                .colors_presets span{
                    min-width: 25px;
                    min-height: 25px;
                    height: 25px;
                    width: 25px;
                    margin: 0px 6px;
                    border-radius: 50%;
                    cursor: pointer;
                    border: 1px solid var(--primary-color);
                }
                .color_picker, .pickr{
                    margin-right: 10px !important;
                }
                .pickr button{
                    width: 30px !important;
                    height: 30px !important;
                }
                .color_input{
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    border: 1px solid var(--primary-color);
                    cursor: pointer;
                }
            </style>
            <div class="colors_script">
                <div class="color_picker">
                    <input type="color" class="color_input" value="#3498db" />
                </div>
                ${presets ? `
                    <div class="colors_presets">
                        ${this.presetsColors().map(color => `<span class="color_preset" data-color="${color}" style="background-color: ${color}"></span>`).join('')}
                    </div>
                    ` : ''}
            </div>
        </div>
        `
    }

    presetsColors(){
        //RANDOM COLORS FOR PRESETS
        let colors = []
        for(let i = 0; i < 10; i++){
            let color = '#'+(Math.random()*0xFFFFFF<<0).toString(16)
            colors.push(color)
        }
        return colors
    }
    
    colorPickerElement = null

    //INITIALIZE COLOR PICKER
    init(type) {
    //    this.colorPicker(type) 
        //CALL HTML TEMPLATE
        let thisContainer = document.querySelector(`${this.container}`)
        let colorContainer = thisContainer.shadowRoot.querySelector(`#colors_${this.id}`)

        if (!colorContainer) return;

        //COLOR PICKER
        this.colorPickerElement = Pickr.create({
            el: colorContainer.querySelector('.color_picker'),
            theme: 'nano', // or 'monolith', or 'nano',
            comparison: false,
        
            swatches: [
                'rgba(244, 67, 54, 1)',
                'rgba(233, 30, 99, 0.95)',
                'rgba(156, 39, 176, 0.9)',
                'rgba(103, 58, 183, 0.85)',
                'rgba(63, 81, 181, 0.8)',
                'rgba(33, 150, 243, 0.75)',
                'rgba(3, 169, 244, 0.7)',
                'rgba(0, 188, 212, 0.7)',
                'rgba(0, 150, 136, 0.75)',
                'rgba(76, 175, 80, 0.8)',
                'rgba(139, 195, 74, 0.85)',
                'rgba(205, 220, 57, 0.9)',
                'rgba(255, 235, 59, 0.95)',
                'rgba(255, 193, 7, 1)'
            ],
        
            components: {
        
                // Main components
                preview: true,
                opacity: true,
                hue: true,
        
                // Input / output Options
                interaction: {
                    hex: true,
                    rgba: true,
                    input: true,
                    // clear: true,
                    // save: true
                }
            }
        })

        //COLOR PICKER CHANGE EVENT
        this.colorPickerElement.on('change', (color) => {
            // colorInput.value = color.toHEXA().toString()
            const element = canvas.getActiveObject()
            //FOR FABRIC ITEMS
            if (element && element.set) {

                if(type === 'outline'){
                    //GET THE STROKE WIDTH
                    let strokeWidth = element.strokeWidth || 1;
                    //SET THE STROKE COLOR
                    if(strokeWidth == 1){
                        element.set('stroke', null);
                        canvas.renderAll();
                        return;
                    }
                    //SAVE COLOR STATE
                    this.colorState = `${color.toHEXA()}`;
                    element.set('stroke', this.colorState);
                    canvas.renderAll();
                    return;
                    
                }
                //SHADOW COLOR
                if(type === 'shadow'){
                    if(element.shadow){
                        element.shadow.color = `${color.toHEXA()}`;
                    }
                    canvas.renderAll();
                    return;
                }

                element.set("fill", `${color.toHEXA()}`);
                canvas.renderAll();
                return;
            }

            //FOR NORMAL ELEMENTS
            element.style.backgroundColor = color.toHEXA().toString()

        })
        //COLOR PRESETS CLICK EVENT
        colorContainer.querySelectorAll('.color_preset').forEach((preset) => {
            preset.addEventListener('click', (e) => {
                const color = e.currentTarget.getAttribute('data-color')
                this.colorPickerElement.setColor(color)
            })
        });

        // this.init.setColor = (color) => {
        //     console.log('Color set', color)
        //     colorPickerElement.setColor(color)
        // }
    }

    setColor(color) {
        this.colorPickerElement.setColor(color || '#000')
    }
}

export default Colors