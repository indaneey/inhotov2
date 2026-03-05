import { functions } from "lodash-es";

(async ()=>{
    //SET ZOOM 
    // let zoomCanvasInput = document.getElementById("zoomCanvas");
    // zoomCanvasInput.oninput = function (e) {
    //   var zoomValue = e.target.value;
    //   //MIN -1 AND MAX 2
    //   //CALCUATE THE ZOOM VALUE TO BE BETWEEN -1 AND 2

    //   canvas.setZoom(zoomValue);
    //   console.log(canvas.getZoom());
    //   canvas.requestRenderAll();
    // };

    //CONTAINER CAN ALSO BE ZOOMED
    const canvas_container = document.querySelector('.canvas-container');

    canvas.on('mouse:wheel', zoomCanvas);

    let zoom = 1;
    function zoomCanvas(opt){
        var delta = opt.e.deltaY;
        // var zoom = canvas.getZoom();
        zoom *= 0.999 ** delta;
        if (zoom > 20) zoom = 20;
        if (zoom < 0.01) zoom = 0.01;
    
        //DONT ZOOM TO LESS THAN 1
        if (zoom < 1) {
            zoom = 1;   
        }
    
        // canvas.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom);
        //GET CANVAS CORORDINATES AND SET THE CANVAS CONTAINER TO THE SAME POSITION
        let canvasCoords = this.viewportTransform;
        // console.log(canvasCoords, 'canvasCoords');

        // canvas_container.style.transform = `scale(${zoom})`;

        canvas_container.style.transform = `scale(${zoom * (zoom * zoom)})`;
        //SET ZOOM VALUE TO THE CANVAS
        canvas.setZoom(zoom);

        // opt.e.preventDefault();
        // opt.e.stopPropagation();
        // var vpt = this.viewportTransform;
        // if (zoom < canvas.getWidth() / canvas.getWidth()) {
        //     vpt[4] = (canvas.getWidth() / 2) - canvas.getWidth() * zoom / 2;
        //     vpt[5] = (canvas.getHeight() / 2) - canvas.getHeight() * zoom / 2;
        // } else {
        //     if (vpt[4] >= 0) {
        //         vpt[4] = 0;
        //     } else if (vpt[4] < canvas.getWidth() - canvas.getWidth() * zoom) {
        //         vpt[4] = canvas.getWidth() - canvas.getWidth() * zoom;
        //     }
        //     if (vpt[5] >= 0) {
        //         vpt[5] = 0;
        //     } else if (vpt[5] < canvas.getHeight() - canvas.getHeight() * zoom) {
        //         vpt[5] = canvas.getHeight() - canvas.getHeight() * zoom;
        //     }
        // }

    }
        //     } else if (vpt[5] < canvas.getHeight() - canvas.getHeight() * zoom) {
            //         vpt[5] = canvas.getHeight() - canvas.getHeight() * zoom;
            //     }
            // }
    
        // }
    
    // FOR MOBILE
    // let lastX = 0;
    // let lastY = 0;
    // let currentX = 0;
    // let currentY = 0;
    // let xChange = 0;
    // let yChange = 0;
    // let pausePanning = false;
    // let zoomStartScale = 1;
    // canvas.on({
    //   // Add your canvas event handlers here
    // });
    
    // const GestureDetectorOptions = {
    //   onGestureStart: () => {
    //     console.log('Gesture started');
    //     const canvas = new fabric.Canvas('c'); // Initialize fabric.js canvas
    //     // Rotation or scale gestures
    //     const obj = canvas.getActiveObject();
    //     if (obj) {
    //       obj.set({ lockMovementX: true, lockMovementY: true }); // Disable translation during rotation/scale gestures
    //     } else {
    //       // Zoom or pan gestures
    //       canvas.getObjects().forEach(o => (o.objectCaching = false)); // Performance optimization
    //       cancelPreviousAction(canvas);
    //     }
    //   },
    //   onZoom: (scale, previousScale, center) => {
    //     console.log('Zooming', scale, previousScale);
    //     // Object scaling
    //     const obj = canvas.getActiveObject();
    //     if (obj) {
    //       if (isRotating) return; // In case we are rotating, we do not do anything
    //       if (Math.abs(scale - previousScale) < 0.005) return; // Ignore small scale changes, these are probably not intentional
    //       const scaleDiff = scale - previousScale;
    //       obj._setOriginToCenter();
    //       obj.scaleX *= 1 + scaleDiff;
    //       obj.scaleY *= 1 + scaleDiff;
    //       obj._resetOrigin();
    //       obj.setCoords();
    //       canvas.requestRenderAll();
    //     } else {
    //       // Canvas zooming
    //       if (Math.abs(scale - previousScale) < 0.005) return;
    //       handleZoom(scale, center.x, center.y, canvas, previousScale);
    //       canvas.requestRenderAll();
    //     }
    //   },
    //   onDrag: (dx, dy, previousDx, previousDy, center) => {
    //     console.log('Dragging', dx, dy);
    //     const obj = canvas.getActiveObject();
    //     if (!obj) {
    //       const delta = {
    //         x: 2 * (dx - previousDx),
    //         y: 2 * (dy - previousDy)
    //       };
    //       handlePan(delta, canvas);
    //       canvas.requestRenderAll();
    //     }
    //   },
    //   onRotate: (angleDifference, previousAngle) => {
    //     const obj = canvas.getActiveObject();
    //     if (obj) {
    //       const rotationThreshold = 0.45; // Adjust the threshold as needed
    //       isRotating = Math.abs(angleDifference) > rotationThreshold;
    //       if (!isRotating) return;
    //       obj.rotate((obj.angle + angleDifference) % 360);
    //       obj.setCoords(); // might not be necessary
    //       canvas.requestRenderAll();
    //     }
    //   },
    //   onGestureEnd: (fingers) => {
    //     const obj = canvas.getActiveObject();
    //     if (!obj && fingers == 1) {
    //       canvas.getObjects().forEach(o => (o.objectCaching = true));
    //     }
    //     if (obj && fingers == 0) {
    //       obj.set({ lockMovementX: false, lockMovementY: false });
    //     }
    //     canvas.requestRenderAll();
    //   }
    // };
    
    // function calculateAngle(x1, y1, x2, y2) {
    //   const dx = x2 - x1;
    //   const dy = y2 - y1;
    //   return (Math.atan2(dy, dx) * 180) / Math.PI;
    // }
    
    // function normalizeAngle(angle) {
    //   let newAngle = angle;
    //   while (newAngle <= -180) newAngle += 360;
    //   while (newAngle > 180) newAngle -= 360;
    //   return newAngle;
    // }
    
    // function gestureDetector(el, options) {
    //   let initialDistance = 0;
    //   let initialX = 0;
    //   let initialY = 0;
    
    //   let initialAngle = 0;
    //   let previousAngle = 0;
    
    //   let previousScale = 1;
    //   let previousDx = 0;
    //   let previousDy = 0;
    
    //   function onTouchStart(e) {
    //     console.log('Touch start', e);
    //     if (e.touches.length === 2) {
    //       const x1 = e.touches[0].clientX;
    //       const y1 = e.touches[0].clientY;
    //       const x2 = e.touches[1].clientX;
    //       const y2 = e.touches[1].clientY;
    
    //       initialX = (x1 + x2) / 2;
    //       initialY = (y1 + y2) / 2;
    
    //       previousScale = 1;
    //       previousDx = 0;
    //       previousDy = 0;
    
    //       initialAngle = calculateAngle(
    //         e.touches[0].clientX,
    //         e.touches[0].clientY,
    //         e.touches[1].clientX,
    //         e.touches[1].clientY
    //       );
    
    //       previousAngle = initialAngle;
    
    //       initialDistance = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    
    //       if (options.onGestureStart) {
    //         options.onGestureStart();
    //       }
    //     }
    //   }
    
    //   function onTouchMove(e) {
    //     if (e.touches.length === 2) {
    //       const x1 = e.touches[0].clientX;
    //       const y1 = e.touches[0].clientY;
    //       const x2 = e.touches[1].clientX;
    //       const y2 = e.touches[1].clientY;
    
    //       const currentX = (x1 + x2) / 2;
    //       const currentY = (y1 + y2) / 2;
    
    //       const center = {
    //         x: currentX,
    //         y: currentY
    //       };
    
    //       const dx = currentX - initialX;
    //       const dy = currentY - initialY;
    
    //       const currentDistance = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    //       const scale = currentDistance / initialDistance;
    
    //       const currentAngle = calculateAngle(
    //         e.touches[0].clientX,
    //         e.touches[0].clientY,
    //         e.touches[1].clientX,
    //         e.touches[1].clientY
    //       );
    //       const angleDifference = normalizeAngle(currentAngle - previousAngle);
    
    //       if (options.onRotate) {
    //         options.onRotate(angleDifference, previousAngle);
    //       }
    
    //       if (options.onZoom) {
    //         options.onZoom(scale, previousScale, center);
    //       }
    
    //       if (options.onDrag) {
    //         options.onDrag(dx, dy, previousDx, previousDy, center);
    //       }
    
    //       // Update previous values
    //       previousAngle = currentAngle;
    //       previousScale = scale;
    //       previousDx = dx;
    //       previousDy = dy;
    //     }
    //   }
    
    //   function onTouchEnd(e) {
    //     if (options.onGestureEnd) {
    //       options.onGestureEnd(e.touches.length);
    //     }
    //   }
    
    //   el.addEventListener('touchstart', onTouchStart, { passive: true });
    //   canvas.on('touch:gesture', onTouchStart);
    //   el.addEventListener('touchmove', onTouchMove, { passive: true });
    //   el.addEventListener('touchend', onTouchEnd, { passive: true });
    
    //   return {
    //     destroy() {
    //       el.removeEventListener('touchstart', onTouchStart);
    //       el.removeEventListener('touchmove', onTouchMove);
    //       el.removeEventListener('touchend', onTouchEnd);
    //     }
    //   };
    // }
    
    // // Handle zooming
    // const handleZoom = (scale, centerX, centerY, c, previousScale) => {
    //   let newZoom = c.getZoom() * Math.pow(scale / previousScale, 1);
    //   // Limit the zoom level to the maximum and minimum values
    //   newZoom = Math.min(newZoom, 10);
    //   newZoom = Math.max(newZoom, 1);
    //   // Get the center point of the gesture
    //   const gestureCenter = new fabric.Point(centerX, centerY);
    //   // Zoom the canvas to the new zoom level while maintaining the gesture center point
    //   c.zoomToPoint(gestureCenter, newZoom);
    //   checkCanvasBounds(c);
    // };
    
    // // Makes sure that we remain within the canvas area
    // const checkCanvasBounds = (c) => {
    //   const vpt = c.viewportTransform;
    //   if (vpt[4] >= 0) {
    //     vpt[4] = 0;
    //   } else if (vpt[4] < c.getWidth() - c.getWidth() * c.getZoom()) {
    //     vpt[4] = c.getWidth() - c.getWidth() * c.getZoom();
    //   }
    //   if (vpt[5] >= 0) {
    //     vpt[5] = 0;
    //   } else if (vpt[5] < c.getHeight() - c.getHeight() * c.getZoom()) {
    //     vpt[5] = c.getHeight() - c.getHeight() * c.getZoom();
    //   }
    //   c.setViewportTransform(vpt);
    // };
    
    // const handlePan = (delta, c) => {
    //   c.relativePan(delta);
    //   checkCanvasBounds(c);
    // };
    
    // function cancelPreviousAction(c) {
    //   setTimeout(() => {
    //     fabricateTouchUp(c);
    //     const lastObject = c.getObjects().pop();
    //     if (lastObject) c.remove(lastObject);
    //   }, 1);
    // }

    // function fabricateTouchUp(c) {
    //   c.__eventListeners['touch:up'].forEach(listener => {
    //     listener({ e: { touches: [] } });
    //   });
    // }

    // // Initialize the gesture detector
    // function enableMobileGestures(c, upperCanvasEl) {
    //   const gestureDetectorInstance = gestureDetector(upperCanvasEl, GestureDetectorOptions);
    //   return gestureDetectorInstance;
    // }

    // // Enable mobile gestures
    // const upperCanvasEl = document.querySelector('.canvas-container .upper-canvas');
    // enableMobileGestures(canvas, upperCanvasEl);


})();