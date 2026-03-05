(async ()=>{

    const canvasParent = document.querySelector('.canvas-container')

    //CREATE CANVAS WRAAPER ELEMENT
    const canvasWrapper = document.createElement('div')
    canvasWrapper.className = 'canvas-wrapper'
    canvasWrapper.style.position = 'absolute'
    canvasWrapper.style.top = '0'
    canvasWrapper.style.left = '0'
    canvasWrapper.style.width = '100%'
    canvasWrapper.style.height = '100%'
    canvasWrapper.style.zIndex = '10'
    canvasWrapper.style.display = 'none'
    canvasParent.appendChild(canvasWrapper)

    //VARIABLES TO TRACK DRAGGING
    let isDragging = false
    let startX, startY
    let startLeft, startTop

    // Show overlay on mouse down
    canvas.on('mouse:down:before', function(event) {
        //RETURN IF TARGET IS NULL
        const target = event.target
        // console.log(target, 'target')
        if(target && target.selectable) return;
        canvasWrapper.style.display = 'block'

        isDragging = true
        startX = event.e.clientX
        startY = event.e.clientY
        startLeft = canvasWrapper.scrollLeft
        startTop = canvasWrapper.scrollTop
    });

    canvasWrapper.addEventListener('touchend', stopDragging);
    canvasWrapper.addEventListener('mouseup', stopDragging);
    
    function stopDragging() {
        isDragging = false
        canvasWrapper.style.display = 'none'
    }


})();